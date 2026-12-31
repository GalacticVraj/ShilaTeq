// VisionLighting — the room's light, carried onto the new stone. A pasted texture looks pasted
// because the room's light is missing: the sunny patch, the dim corner, the shadow under the sofa,
// the dark line where a cabinet stands on the floor.
//
//   original floor (linear light, clipped to its own 2–98.5 % range)
//     → thin marks of the OLD floor removed first (grout, cracks, terrazzo chips: grey closing
//       and opening, both polarities)
//     → broad light: smoothed in log space over a wide window measured ON THE FLOOR
//       (perspective-aware), so the old floor's tile tones and stains average away at every
//       distance while the room's light — a bright side, a dim corner — stays
//     → sharp light structure on top, from a narrow window, kept only where it is STRONG: a sun
//       patch's edge, a sofa's cast shadow, a chair leg's shadow; weak structure (the old floor's
//       own tones and blotches) is dropped (non-negative garrote in log units)
//     → next to furniture and walls much weaker darkening is kept too: the contact shadow that
//       keeps a cabinet standing on the floor instead of floating over it
//     → relative to the floor's typical light (1 = typical).
// A strongly patterned old floor (a checkerboard) can't be told apart from light at the pattern's
// scale: then only the broad light is used.
// The renderer multiplies the actual stone by it, by how bright the room is and a little of its light's colour
// (roomLight), and adds what a polished floor mirrors (floorMirror).

export const LIGHTING_DEFAULTS = Object.freeze({
  cleanRadius: 1, // px at the light size: thin dark AND bright marks of the old floor go first
  baseCm: 45, // broad light: Gaussian σ on the floor
  fineCm: 1.5, // sharp light structure: σ on the floor …
  detailThreshold: 0.25, // … kept where stronger than this (log units ≈ 22 %): light, not the old floor's tones and stains
  nearCm: 22, // within this distance of furniture and walls …
  nearThreshold: 0.03, // … darkening down to ~3 % is kept (contact shadows)
  castMin: 0.12, // a darkening of > ~11 % attached to an object (its cast shadow) …
  castThreshold: 0.08, // … is kept down to this, along its whole length …
  castMaxShare: 0.15, // … unless it spreads over more than this share of the floor (broad light)
  baseFrac: 0.05, // without floor geometry: σ as a share of the photo's long side
  fineFrac: 0.004,
  // Patterned old floor? Structure at a ~10 cm scale shows up next to EVERY tile edge of a
  // pattern, but only along the edge of a sun patch or a shadow: its median over the floor (log).
  patternCm: 10,
  patternFrac: 0.012,
  pattern: [0.035, 0.09],
  clipLo: 0.02,
  clipHi: 0.985,
  minShade: 0.12,
  maxShade: 2.2, // the light's cap; darkening applies below it (see floorLighting)
  maxSigmaPx: 96,
  sun: [1.15, 1.7], // × the room's light-coloured walls: floor brighter than that is in direct light, whatever its pattern
  sunMaxShare: 0.15, // … unless so much of it is that it is simply a bright floor
})

const SRGB_LIN = new Float32Array(256)
for (let i = 0; i < 256; i++) {
  const c = i / 255
  SRGB_LIN[i] = c <= 0.04045 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4
}

/**
 * One separable max/min filter over the floor pixels only (others neither vote nor change): along
 * the rows, then along the columns — both walked row by row (a max doesn't depend on the order it
 * is taken in; walking down the columns missed the cache on every pixel).
 */
function maskedRank(src, on, w, h, r, pickMax) {
  const tmp = new Float32Array(src.length), out = new Float32Array(src.length)
  const sign = pickMax ? 1 : -1 // max of sign·v: one comparison for both filters
  for (let y = 0; y < h; y++) {
    for (let x = 0; x < w; x++) {
      const i = y * w + x
      if (!on[i]) { tmp[i] = src[i]; continue }
      let v = src[i]
      for (let j = y * w + Math.max(0, x - r), end = y * w + Math.min(w - 1, x + r); j <= end; j++) if (on[j] && sign * src[j] > sign * v) v = src[j]
      tmp[i] = v
    }
  }
  for (let y = 0; y < h; y++) {
    const k0 = Math.max(0, y - r), k1 = Math.min(h - 1, y + r)
    for (let x = 0; x < w; x++) {
      const i = y * w + x
      if (!on[i]) { out[i] = tmp[i]; continue }
      let v = tmp[i]
      for (let j = k0 * w + x; j <= k1 * w + x; j += w) if (on[j] && sign * tmp[j] > sign * v) v = tmp[j]
      out[i] = v
    }
  }
  return out
}

/** Grey closing (max, then min) restricted to the floor: removes thin dark lines and specks, keeps wide shadows. */
export function closeOnFloor(Y, on, w, h, r) {
  if (!(r > 0)) return Y
  return maskedRank(maskedRank(Y, on, w, h, r, true), on, w, h, r, false)
}

/** Grey opening (min, then max) restricted to the floor: the same for thin BRIGHT marks (chips, glints). */
function openOnFloor(Y, on, w, h, r) {
  if (!(r > 0)) return Y
  return maskedRank(maskedRank(Y, on, w, h, r, false), on, w, h, r, true)
}

/** Linear-light luminance plane of an RGBA image. */
export function linearLuma({ width, height, data }) {
  const Y = new Float32Array(width * height)
  for (let i = 0, j = 0; i < Y.length; i++, j += 4) Y[i] = 0.2126 * SRGB_LIN[data[j]] + 0.7152 * SRGB_LIN[data[j + 1]] + 0.0722 * SRGB_LIN[data[j + 2]]
  return Y
}

function quantiles(values, qs) {
  if (!values.length) return qs.map(() => 0)
  const s = Float32Array.from(values).sort()
  return qs.map((q) => s[Math.min(s.length - 1, Math.max(0, Math.round(q * (s.length - 1))))])
}

/** 5-tap binomial blur (σ ≈ 1 px), separable, clamped at the borders. */
function binomial(src, w, h) {
  const tmp = new Float32Array(src.length), out = new Float32Array(src.length)
  for (let y = 0; y < h; y++) {
    const r = y * w
    for (let x = 0; x < w; x++) {
      const a = src[r + Math.max(0, x - 2)], b = src[r + Math.max(0, x - 1)], c = src[r + x], d = src[r + Math.min(w - 1, x + 1)], e = src[r + Math.min(w - 1, x + 2)]
      tmp[r + x] = (a + 4 * b + 6 * c + 4 * d + e) / 16
    }
  }
  for (let y = 0; y < h; y++) {
    const r0 = Math.max(0, y - 2) * w, r1 = Math.max(0, y - 1) * w, r2 = y * w, r3 = Math.min(h - 1, y + 1) * w, r4 = Math.min(h - 1, y + 2) * w
    for (let x = 0; x < w; x++) out[r2 + x] = (tmp[r0 + x] + 4 * tmp[r1 + x] + 6 * tmp[r2 + x] + 4 * tmp[r3 + x] + tmp[r4 + x]) / 16
  }
  return out
}

/** Halve a plane (2×2 sums averaged). */
function halve(src, w, h) {
  const w2 = Math.max(1, Math.ceil(w / 2)), h2 = Math.max(1, Math.ceil(h / 2))
  const out = new Float32Array(w2 * h2)
  for (let y = 0; y < h2; y++) {
    for (let x = 0; x < w2; x++) {
      const x0 = 2 * x, y0 = 2 * y, x1 = Math.min(w - 1, x0 + 1), y1 = Math.min(h - 1, y0 + 1)
      out[y * w2 + x] = (src[y0 * w + x0] + src[y0 * w + x1] + src[y1 * w + x0] + src[y1 * w + x1]) / 4
    }
  }
  return { data: out, w: w2, h: h2 }
}

/**
 * Masked normalised convolution at many scales at once: level k ≈ a Gaussian of σ ≈ 2^k px
 * over the floor pixels only (sums and weights blurred and halved together).
 */
function ncPyramid(values, on, w, h, maxSigma) {
  let num = new Float32Array(w * h), den = new Float32Array(w * h)
  for (let i = 0; i < num.length; i++) if (on[i]) { num[i] = values[i]; den[i] = 1 }
  const levels = []
  let lw = w, lh = h, variance = 0
  for (let k = 0; ; k++) {
    num = binomial(num, lw, lh)
    den = binomial(den, lw, lh)
    // the blur so far, in input pixels: each binomial adds (2^k)², each halving 0.25·4^(k−1)
    variance += 4 ** k + (k > 0 ? 0.25 * 4 ** (k - 1) : 0)
    levels.push({ num, den, w: lw, h: lh, scale: 2 ** k, sigma: Math.sqrt(variance) })
    if (Math.sqrt(variance) >= maxSigma || (lw <= 2 && lh <= 2)) break
    const n2 = halve(num, lw, lh), d2 = halve(den, lw, lh)
    num = n2.data
    den = d2.data
    lw = n2.w
    lh = n2.h
  }
  return levels
}

function levelValue(lv, x, y) {
  const fx = Math.min(lv.w - 1, Math.max(0, (x + 0.5) / lv.scale - 0.5)), fy = Math.min(lv.h - 1, Math.max(0, (y + 0.5) / lv.scale - 0.5))
  const x0 = Math.floor(fx), y0 = Math.floor(fy), x1 = Math.min(lv.w - 1, x0 + 1), y1 = Math.min(lv.h - 1, y0 + 1)
  const tx = fx - x0, ty = fy - y0
  const i00 = y0 * lv.w + x0, i01 = y0 * lv.w + x1, i10 = y1 * lv.w + x0, i11 = y1 * lv.w + x1
  const n = (lv.num[i00] * (1 - tx) + lv.num[i01] * tx) * (1 - ty) + (lv.num[i10] * (1 - tx) + lv.num[i11] * tx) * ty
  const d = (lv.den[i00] * (1 - tx) + lv.den[i01] * tx) * (1 - ty) + (lv.den[i10] * (1 - tx) + lv.den[i11] * tx) * ty
  return d > 0.02 ? n / d : NaN
}

/** The pyramid read at σ px (between levels, log-interpolated); coarser where a level has no floor nearby. */
function sampleAt(levels, x, y, sigma) {
  let k = 0
  while (k + 1 < levels.length && levels[k + 1].sigma <= sigma) k++
  const frac = k + 1 < levels.length && sigma > levels[k].sigma ? Math.log(sigma / levels[k].sigma) / Math.log(levels[k + 1].sigma / levels[k].sigma) : 0
  let a = levelValue(levels[k], x, y)
  while (Number.isNaN(a) && k < levels.length - 1) a = levelValue(levels[++k], x, y)
  if (Number.isNaN(a)) return NaN
  if (frac > 0 && k + 1 < levels.length) {
    const b = levelValue(levels[k + 1], x, y)
    if (!Number.isNaN(b)) return a + (b - a) * frac
  }
  return a
}

/** Distance (px, chessboard) from each pixel to the nearest NON-floor pixel inside the photo, capped. */
function distanceToObjects(on, w, h, cap) {
  const d = new Uint16Array(w * h).fill(cap)
  let frontier = []
  for (let i = 0; i < on.length; i++) if (!on[i]) { d[i] = 0; frontier.push(i) }
  for (let k = 1; k < cap && frontier.length; k++) {
    const next = []
    for (const i of frontier) {
      const x = i % w, y = (i / w) | 0
      for (let dy = -1; dy <= 1; dy++) {
        const yy = y + dy
        if (yy < 0 || yy >= h) continue
        for (let dx = -1; dx <= 1; dx++) {
          const xx = x + dx
          if (xx < 0 || xx >= w) continue
          const j = yy * w + xx
          if (d[j] > k) { d[j] = k; next.push(j) }
        }
      }
    }
    frontier = next
  }
  return d
}

/**
 * Darkening attached to an object: connected floor pixels darker than their broad light by more
 * than `castMin` (log), in a region that touches a non-floor pixel inside the photo and covers
 * at most `castMaxShare` of the floor (a whole dim side of the room is broad light, not a shadow).
 */
function attachedDarkening(detail, on, dist, w, h, o) {
  const n = w * h
  const dark = new Uint8Array(n)
  let floorPx = 0
  for (let i = 0; i < n; i++) if (on[i]) { floorPx++; if (detail[i] < -o.castMin) dark[i] = 1 }
  const out = new Uint8Array(n), queue = new Int32Array(n), seen = new Uint8Array(n)
  for (let s = 0; s < n; s++) {
    if (!dark[s] || seen[s]) continue
    let head = 0, tail = 0, touches = false
    queue[tail++] = s
    seen[s] = 1
    while (head < tail) {
      const i = queue[head++], x = i % w
      if (dist[i] <= 1) touches = true
      for (const j of [x > 0 ? i - 1 : -1, x < w - 1 ? i + 1 : -1, i - w, i + w]) {
        if (j < 0 || j >= n || seen[j] || !dark[j]) continue
        seen[j] = 1
        queue[tail++] = j
      }
    }
    if (touches && tail <= o.castMaxShare * floorPx) for (let k = 0; k < tail; k++) out[queue[k]] = 1
  }
  return out
}

/**
 * How many light-image pixels one floor centimetre spans, per pixel (null without geometry).
 * hinv maps render pixels → floor cm; the light image is `k` times the render size.
 */
function pixelsPerCm(hinv, k, w, h) {
  if (!hinv) return null
  const det = Math.abs(
    hinv[0] * (hinv[4] * hinv[8] - hinv[5] * hinv[7]) - hinv[1] * (hinv[3] * hinv[8] - hinv[5] * hinv[6]) + hinv[2] * (hinv[3] * hinv[7] - hinv[4] * hinv[6]),
  )
  if (!(det > 0)) return null
  const out = new Float32Array(w * h)
  for (let y = 0; y < h; y++) {
    const Y = (y + 0.5) / k
    for (let x = 0; x < w; x++) {
      const X = (x + 0.5) / k
      const p2 = hinv[6] * X + hinv[7] * Y + hinv[8]
      // |J| of a homography = det / w³ (cm² per render px²) → render px per cm → light px per cm
      out[y * w + x] = p2 > 0 ? k * Math.sqrt((p2 * p2 * p2) / det) : 0
    }
  }
  return out
}

/**
 * @param {{ width, height, data }} img the room photo (any working size)
 * @param {Uint8Array|Uint8ClampedArray} mask floor mask at the same size (0/1 or 0–255)
 * @param {object} [opts] LIGHTING_DEFAULTS overrides, plus `hinv` (render px → floor cm) and
 *   `renderWidth` — the floor geometry, for sizes measured on the floor
 * @returns {{ field: Float32Array, fw, fh, meanLin, p10, p90, coverage, pattern }}
 *   field = light relative to the floor's typical light (1 = typical), fw×fh = the image size.
 */
export function floorLighting(img, mask, opts = {}) {
  const o = { ...LIGHTING_DEFAULTS, ...opts }
  const { width: w, height: h } = img
  if (!mask || mask.length !== w * h) throw new Error('BAD_MASK')
  const n = w * h
  const Y = linearLuma(img)
  const on = new Uint8Array(n)
  const samples = []
  const cut = mask instanceof Uint8ClampedArray ? 127 : 0 // a 0–255 alpha, or a 0/1 mask
  for (let i = 0; i < n; i++) {
    if (mask[i] > cut) {
      on[i] = 1
      if (i % 7 === 0) samples.push(Y[i])
    }
  }
  if (!samples.length) return { field: new Float32Array(n).fill(1), fw: w, fh: h, meanLin: 0, p10: 1, p90: 1, coverage: 0, pattern: 0 }
  const [lo, hi] = quantiles(samples, [o.clipLo, o.clipHi])
  const L = new Float32Array(n)
  for (let i = 0; i < n; i++) L[i] = Math.log(Math.max(1e-4, Y[i] < lo ? lo : Y[i] > hi ? hi : Y[i]))
  const clean = openOnFloor(closeOnFloor(L, on, w, h, o.cleanRadius), on, w, h, o.cleanRadius)

  // σ per pixel: a size on the floor (perspective-aware) or, without geometry, a share of the photo
  const ppc = o.hinv && o.renderWidth ? pixelsPerCm(o.hinv, w / o.renderWidth, w, h) : null
  const L0 = Math.max(w, h)
  const sigmaAt = (i, cm, frac) => {
    const s = ppc && ppc[i] > 0 ? cm * ppc[i] : frac * L0
    return Math.min(o.maxSigmaPx, Math.max(1, s))
  }
  const levels = ncPyramid(clean, on, w, h, o.maxSigmaPx)

  // two layers: broad light, and the sharp structure on top of it
  const base = new Float32Array(n), detail = new Float32Array(n)
  const strength = []
  for (let y = 0; y < h; y++) {
    for (let x = 0; x < w; x++) {
      const i = y * w + x
      let b = sampleAt(levels, x, y, sigmaAt(i, o.baseCm, o.baseFrac))
      if (Number.isNaN(b)) b = sampleAt(levels, x, y, o.maxSigmaPx)
      const f = sampleAt(levels, x, y, sigmaAt(i, o.fineCm, o.fineFrac))
      base[i] = b
      detail[i] = Number.isNaN(f) || Number.isNaN(b) ? 0 : f - b
      if (on[i] && i % 9 === 0 && !Number.isNaN(f)) {
        const m = sampleAt(levels, x, y, sigmaAt(i, o.patternCm, o.patternFrac))
        if (!Number.isNaN(m)) strength.push(Math.abs(f - m))
      }
    }
  }
  const [med] = quantiles(strength.length ? strength : [0], [0.5])
  const [m0, m1] = o.pattern
  const t = Math.min(1, Math.max(0, (med - m0) / (m1 - m0)))
  const pattern = t * t * (3 - 2 * t)

  // contact shadows: near objects (not the photo's own border) weaker darkening counts too
  const nearPx = (i) => (ppc && ppc[i] > 0 ? o.nearCm * ppc[i] : 0.04 * L0)
  let maxPpc = 0
  if (ppc) for (let i = 0; i < n; i++) if (ppc[i] > maxPpc) maxPpc = ppc[i]
  const cap = Math.min(200, Math.ceil(Math.max(8, maxPpc ? o.nearCm * maxPpc : 0.04 * L0))) + 1
  const dist = pattern < 0.99 ? distanceToObjects(on, w, h, cap) : null

  // cast shadows: a darkening ATTACHED to furniture (a chair's or a table's shadow running out from
  // its foot) is light all along its length, not only within nearCm of the foot. A darker patch of
  // the old floor that touches nothing stays out (real dining room: long chair shadows came out faint)
  const cast = dist ? attachedDarkening(detail, on, dist, w, h, o) : null

  const logField = new Float32Array(n), keptLog = new Float32Array(n)
  const floorLog = []
  for (let i = 0; i < n; i++) {
    const d = detail[i]
    let tau = o.detailThreshold
    if (d < 0 && dist && dist[i] < cap) tau += (o.nearThreshold - tau) * Math.max(0, 1 - dist[i] / nearPx(i)) ** 2
    if (d < 0 && cast && cast[i] && tau > o.castThreshold) tau = o.castThreshold
    // non-negative garrote: strong structure passes almost unchanged, weak structure is dropped
    const kept = Math.abs(d) > tau ? d * (1 - (tau * tau) / (d * d)) : 0
    keptLog[i] = kept * (1 - pattern)
    const v = base[i] + keptLog[i]
    logField[i] = v
    if (on[i] && i % 7 === 0 && !Number.isNaN(v)) floorLog.push(v)
  }
  const [ref] = quantiles(floorLog, [0.5])
  // the light is capped (a glossy floor's mirrored window stays a glow, not a blaze), but darkening
  // applies BELOW the cap: a chair's shadow inside a sunlit side brighter than the cap keeps its
  // contrast (real dining room by a window: capping the whole field flattened those shadows)
  const logCap = Math.log(o.maxShade)
  const field = new Float32Array(n)
  for (let i = 0; i < n; i++) {
    const k = keptLog[i]
    const v = Number.isNaN(logField[i]) ? 1 : Math.exp(Math.min(base[i] - ref + Math.max(k, 0), logCap) + Math.min(k, 0))
    field[i] = v < o.minShade ? o.minShade : v
  }
  // direct sun (or a lamp's pool): brighter than a white wall in the same room, so it can't be the old floor's own tone.
  // The steps above drop it on a patterned floor, and clip it where it is small: put back here, at the light's cap
  const wall = o.wall ?? 0.75 * roomLight(img, on).level
  const sun = new Float32Array(n)
  let sunny = 0, all = 0
  for (let i = 0; i < n; i++) {
    if (!on[i]) continue
    all++
    const u = Math.min(1, Math.max(0, (Y[i] / wall - o.sun[0]) / (o.sun[1] - o.sun[0])))
    sun[i] = u * u * (3 - 2 * u)
    sunny += sun[i]
  }
  if (sunny > 0 && sunny < o.sunMaxShare * all) {
    const soft = binomial(openOnFloor(sun, on, w, h, 1), w, h)
    for (let i = 0; i < n; i++) if (on[i] && field[i] < o.maxShade) field[i] += soft[i] * (o.maxShade - field[i])
  }
  const inMask = []
  let floorPx = 0
  for (let i = 0; i < n; i++) {
    if (!on[i]) continue
    floorPx++
    if (i % 7 === 0) inMask.push(field[i])
  }
  const [p10, p90] = quantiles(inMask, [0.1, 0.9])
  return { field, fw: w, fh: h, meanLin: Math.exp(ref), p10, p90, coverage: floorPx / n, pattern: Math.round(pattern * 100) / 100 }
}

/**
 * Do this stone's veins run one way? 0 (plain, speckled, or swirling every way) … 1 (one clear direction): how much the
 * photo's shading changes along one line more than any other (structure tensor), times how strong the pattern is.
 * Used only when the yard recorded nothing about the veins. `img`: a small copy (≈ 96 px).
 */
export function veinStrength({ width: w, height: h, data }) {
  if (w < 8 || h < 8) return 0
  const L = new Float32Array(w * h)
  for (let i = 0; i < w * h; i++) L[i] = (0.299 * data[i * 4] + 0.587 * data[i * 4 + 1] + 0.114 * data[i * 4 + 2]) / 255
  let xx = 0, yy = 0, xy = 0, n = 0
  for (let y = 2; y < h - 2; y++) {
    for (let x = 2; x < w - 2; x++) {
      const i = y * w + x
      const gx = L[i + 1] - L[i - 1] + 0.5 * (L[i + 1 + w] - L[i - 1 + w] + L[i + 1 - w] - L[i - 1 - w])
      const gy = L[i + w] - L[i - w] + 0.5 * (L[i + w + 1] - L[i - w + 1] + L[i + w - 1] - L[i - w - 1])
      xx += gx * gx; yy += gy * gy; xy += gx * gy; n++
    }
  }
  const total = xx + yy
  if (!(total > 0)) return 0
  const oneWay = Math.hypot(xx - yy, 2 * xy) / total
  return oneWay * Math.min(1, Math.sqrt(total / n) / 0.06)
}
export const VEINED_AT = 0.25

/**
 * The room's own light, from everything in the photo that is NOT the floor (walls, curtains, furniture): a dark old
 * floor says nothing about how bright the room is.
 *   level: 0–1.05, how bright a light-coloured surface looks here (≈ 0.75: a normally lit room; 0.2: a dim one)
 *   tint: the light's colour (luminance 1), from the brightest near-neutral surfaces — half of it, at most ±8 %: enough
 *     to sit in a warm or bluish photo, too little to change which stone it is.
 * Burnt-out windows and lamps are left out.
 */
export function roomLight({ width, height, data }, mask) {
  const px = []
  const step = Math.max(1, Math.floor((width * height) / 20000))
  for (let i = 0; i < Math.floor(width * height * 0.8); i += step) {
    if (mask[i]) continue
    const r = data[i * 4], g = data[i * 4 + 1], b = data[i * 4 + 2], hi = Math.max(r, g, b)
    if (hi > 246) continue
    const c = [SRGB_LIN[r], SRGB_LIN[g], SRGB_LIN[b]]
    px.push({ Y: 0.2126 * c[0] + 0.7152 * c[1] + 0.0722 * c[2], grey: hi - Math.min(r, g, b) < 0.25 * hi, c })
  }
  if (px.length < 200) return { level: 0.75, tint: [1, 1, 1] }
  px.sort((a, b) => a.Y - b.Y)
  const level = Math.min(1.05, px[Math.floor(px.length * 0.85)].Y / 0.75)
  const wall = px.slice(Math.floor(px.length * 0.75)).filter((p) => p.grey)
  if (wall.length < 0.03 * px.length) return { level, tint: [1, 1, 1] }
  const sum = [0, 1, 2].map((k) => wall.reduce((s, p) => s + p.c[k], 0))
  const Y = 0.2126 * sum[0] + 0.7152 * sum[1] + 0.0722 * sum[2]
  return { level, tint: Y > 0 ? sum.map((v) => Math.min(1.08, Math.max(0.92, 1 + 0.5 * (v / Y - 1)))) : [1, 1, 1] }
}

/** How bright the stone is shown: it follows the room, part-way — a dim room dims it, but the stone stays easy to see. */
export function exposureFor(level) {
  return Math.round(Math.min(1.05, Math.max(0.4, level ** 0.7)) * 1000) / 1000
}

/** Does this finish shine? Honed, leathered, flamed… don't; nothing recorded: polished, as most slabs are. */
export const glossOf = (finish) => (/hon|leath|matt|flam|brush|river|rough|antiq|sand|natural|unpol/i.test(finish || '') ? 0 : 1)

const SHINE = 0.7 // share of a perfect polish kept, so a dark stone still reads dark (by eye, real rooms)

/** Box blur of an RGBA float plane, premultiplied by alpha, along one axis. */
function blurAxis(src, w, h, r, across) {
  const out = new Float32Array(src.length), step = across ? 4 : 4 * w, len = across ? w : h, lines = across ? h : w
  for (let l = 0; l < lines; l++) {
    const at = across ? l * w * 4 : l * 4
    for (let c = 0; c < 4; c++) {
      let s = 0
      for (let k = -r; k < len; k++) {
        if (k + r < len) s += src[at + (k + r) * step + c]
        if (k - r - 1 >= 0) s -= src[at + (k - r - 1) * step + c]
        if (k >= 0) out[at + k * step + c] = s
      }
    }
  }
  return out
}

/**
 * What a polished floor mirrors, as an sRGB picture (same size) whose alpha is how strongly it does.
 * For a level camera an upright thing standing on the floor is mirrored exactly about the line where it meets the floor:
 * the floor pixel at y shows the photo at 2·c − y, c the foot of whatever stands above it in its column. Blurred, as no
 * floor is a perfect mirror. The strength is Fresnel's for polished stone (n ≈ 1.5): ~4 % straight down, far more at a
 * shallow angle, so the far floor shines and the floor at your feet hardly does.
 * ponytail: mirrored along the photo's columns — a camera rolled by more than a few degrees leans the reflection slightly
 */
export function floorMirror(img, mask, { hinv, focal }) {
  const { width: w, height: h, data } = img
  const raw = new Float32Array(w * h * 4)
  for (let x = 0; x < w; x++) {
    const feet = [] // the rows where something above meets the floor, top to bottom
    for (let y = 1; y < h; y++) {
      const i = y * w + x
      if (!mask[i]) continue
      if (!mask[i - w]) feet.push(y)
      let k = feet.length - 1
      let from = k >= 0 ? 2 * feet[k] - 1 - y : -1
      while (k > 0 && from >= 0 && mask[from * w + x]) from = 2 * feet[--k] - 1 - y // past the top of a low thing: what stands behind it
      if (k < 0 || (from >= 0 && mask[from * w + x])) continue
      const j = Math.max(0, from) * w + x
      for (let c = 0; c < 3; c++) raw[i * 4 + c] = SRGB_LIN[data[j * 4 + c]]
      raw[i * 4 + 3] = 1
    }
  }
  const r = Math.max(1, Math.round(w / 200))
  const soft = blurAxis(blurAxis(raw, w, h, r, true), w, h, 2 * r, false)
  // the floor's normal in camera coordinates: the plane's own w row, back through the lens
  const n = [focal * hinv[6], focal * hinv[7], 0.5 * w * hinv[6] + 0.5 * h * hinv[7] + hinv[8]]
  const len = Math.hypot(...n)
  const out = new Uint8Array(w * h * 4)
  for (let y = 0; y < h; y++) {
    for (let x = 0; x < w; x++) {
      const i = (y * w + x) * 4, a = soft[i + 3]
      if (!(a > 0)) continue
      const u = (x + 0.5 - 0.5 * w) / focal, v = (y + 0.5 - 0.5 * h) / focal
      const cos = Math.min(1, Math.max(0, (n[0] * u + n[1] * v + n[2]) / (len * Math.hypot(u, v, 1))))
      for (let c = 0; c < 3; c++) { const t = soft[i + c] / a; out[i + c] = 255 * (t <= 0.0031308 ? t * 12.92 : 1.055 * t ** (1 / 2.4) - 0.055) }
      out[i + 3] = mask[y * w + x] ? 255 * SHINE * (0.04 + 0.96 * (1 - cos) ** 5) : 0
    }
  }
  return out
}
