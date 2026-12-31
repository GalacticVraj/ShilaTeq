// The CPU side of StoneX Vision — everything that must stay off the main thread: the segmenter
// (behind one adapter contract, so models can be swapped), the editable mask, the floor-geometry
// analysis and the lighting measurement. vision.worker.js hosts it in a Web Worker; tests (and
// browsers without module workers) run it in-process. Plain data in, plain data out.
//
// VisionSegmenter contract every adapter implements (segment/*.js):
//   setImage(ImageDataLike) → { preprocessMs, encodeMs }
//   decode(x, y)            → { candidates: [{ score, area, probAt(w, h) → Float32Array 0–1 }], extra }
//   dispose()
// plus `info` and `load`. The mask, geometry, layout and renderer never see which model ran.
import { SEGMENTERS, MODEL_VARIANTS, RUNTIME_FILES, VISION_ASSET_BASE, assertSegmenterAllowed, depthVariantFor } from './config.js'
import { floorSpot } from './floorDepth.js'
import { createRegionAdapter } from './segment/regionGrow.js'
import { downloadFailed } from './segment/assets.js'
import { MaskEditor, chooseCandidate, chooseFirstTap, chooseAddCandidate, addVerdict, MaskError, MASK_LIMITS } from './mask.js'
import { strokeRegion } from './stroke.js'
import { lumaPlane, resizeMask, resizeImage, fitLongEdge } from './image.js'
// the CPU runtime's Wasm, as the build emits it: ONE content-hashed copy beside the app (the same file
// ORT's own bundle points at), still checked against its pin before ORT sees it
// SHILATEQ EDIT: no Vite `?url` import here: the website serves the pinned copy beside the models
const ortWasmUrl = `${VISION_ASSET_BASE}ort/1.30.0/ort-wasm-simd-threaded.wasm`

const LIGHT_EDGE = 640 // light is low-frequency: measured on a small copy (fast on phones)
import { analysisGray, detectSegments } from './geometry/lines.js'
import { estimateFloorCamera } from './geometry/vanishing.js'
import { floorLighting, roomLight, floorMirror } from './lighting.js'

/** Classify a failure so the caller can drop a tier (out of memory, GPU lost) or just retry. */
export function failureKind(err) {
  if (err?.kind) return err.kind
  const msg = String(err?.message || err)
  if (/out of memory|oom|allocation failed|Array buffer allocation|could not allocate|memory access out of bounds|failed to grow|Aborted\(OOM/i.test(msg)) return 'oom'
  if (/device (was |is )?lost|DeviceLost|GPUDevice.*(destroyed|lost)/i.test(msg)) return 'device-lost'
  if (/webgpu adapter unavailable|no-webgpu/i.test(msg)) return 'no-webgpu'
  return 'error'
}

/**
 * `verify`: every file must match its pinned size and SHA-256 (models.json) before it is used — a
 * missing file, an HTML page in its place or a damaged one is an `asset` error, never a model.
 * `reload`: fetch past the browser's HTTP cache (after such an error, so a bad copy isn't reused).
 */
async function openSegmenter(id, { assetBase, onDeviceLost, onProgress = () => {}, verify = false, reload = false }) {
  const spec = SEGMENTERS[id]
  if (!spec) throw Object.assign(new Error(`unknown segmenter ${id}`), { kind: 'error' })
  if (spec.kind === 'region') return createRegionAdapter()
  const variantId = spec.variant.any
  const variant = { id: variantId, ...MODEL_VARIANTS[variantId] }
  const runtimeFile = RUNTIME_FILES[spec.backend === 'webgpu' ? 'ort-wasm-simd-threaded.asyncify.wasm' : 'ort-wasm-simd-threaded.wasm']
  const depthVariant = depthVariantFor(id) // the floor-level helper, if this segmenter has a licensed one
  // the download's real progress against the pinned files' known sizes, told every 2 % or so — and at
  // least every 10 s while bytes still arrive: the client's init timeout counts silence (client.js), so
  // a very slow link that is still downloading is never taken for a stalled one
  const total = (runtimeFile?.bytes || 0) + Object.values(variant.files).reduce((t, f) => t + (f.bytes || 0), 0) // (the depth helper downloads later, if ever)
  let loaded = 0, told = 0, toldAt = performance.now()
  const onBytes = (n) => {
    loaded += n
    const t = performance.now()
    if (loaded - told >= total / 50 || loaded >= total || t - toldAt >= 10000) { told = loaded; toldAt = t; onProgress(Math.min(loaded, total), total) }
  }
  // the adapter's code is a chunk of its own, fetched now: offline, that is a download that didn't arrive
  const { createAdapter } = await import('./segment/samOrt.js').catch((err) => { throw downloadFailed('segment/samOrt.js', err) })
  const adapter = await createAdapter({ base: assetBase, candidate: spec.family, variant, cold: false, reload, backend: spec.backend, onDeviceLost, onBytes: total > 0 ? onBytes : null, runtimeFile, runtimeUrl: spec.backend === 'wasm' ? ortWasmUrl : null, requireHash: verify, depthVariant })
  return Object.assign(adapter, { variantId })
}

/**
 * A tap that ADDS a left-out spot (under a table, a corner) may come with a proposal that also
 * takes in the bottom of a table leg. Keep only what has the tapped floor's colour (normalised
 * r,g on a 3×3 average — brightness is free, so shadowed floor still passes). In place.
 */
export function gateToTappedColour(region, rgb, W, H, x, y, tol = 0.03) {
  const at = (cx, cy) => {
    let r = 0, g = 0, b = 0
    for (let dy = -1; dy <= 1; dy++) {
      for (let dx = -1; dx <= 1; dx++) {
        const i = (Math.min(H - 1, Math.max(0, cy + dy)) * W + Math.min(W - 1, Math.max(0, cx + dx))) * 4
        r += rgb[i]; g += rgb[i + 1]; b += rgb[i + 2]
      }
    }
    const s = r + g + b + 27
    return [(r + 9) / s, (g + 9) / s]
  }
  let r0 = 0, g0 = 0, k = 0
  for (let dy = -4; dy <= 4; dy += 2) for (let dx = -4; dx <= 4; dx += 2) { const c = at(Math.round(x) + dx, Math.round(y) + dy); r0 += c[0]; g0 += c[1]; k++ }
  r0 /= k; g0 /= k
  for (let i = 0; i < region.length; i++) {
    if (region[i] <= 0.05) continue
    const c = at(i % W, (i / W) | 0)
    const d = Math.abs(c[0] - r0) + Math.abs(c[1] - g0)
    if (d > tol) region[i] *= Math.max(0, 2 - d / tol)
  }
  return region
}

/** Nearest-neighbour shrink of a 0/1 (or 0–255) mask. */
function shrinkMask(mask, w, h, dw, dh) {
  if (w === dw && h === dh) return mask
  const out = new Uint8Array(dw * dh)
  for (let y = 0; y < dh; y++) {
    const sy = Math.min(h - 1, Math.floor(((y + 0.5) * h) / dh))
    for (let x = 0; x < dw; x++) out[y * dw + x] = mask[sy * w + Math.min(w - 1, Math.floor(((x + 0.5) * w) / dw))] ? 1 : 0
  }
  return out
}

/**
 * `open` (tests only) stands in for the segmenter loader: (id, opts) → adapter. `production` (a
 * production build: always): an unlicensed segmenter is refused before anything is fetched, and
 * every model file must pass its SHA-256 check (a browser that can't hash it can't use it).
 */
export function createVisionCore({ emit = () => {}, open = openSegmenter, production = !import.meta.env?.DEV } = {}) {
  let segmenter = null, segmenterId = null
  let analysis = null // { img (≤1024 RGBA), w, h }
  let maskSize = null // { width, height } — the render resolution
  let editor = null
  let segments = [] // photo-pixel line segments at the render resolution
  let last = null // last mask result
  let lightImg = null // ≤640 px copy for the lighting measurement
  let photoRgb = null // the photo's RGBA at the render size (edge snapping, colour checks)
  let encoded = null // the model's timings once it has read the prepared photo (taps need that)

  const requireImage = () => { if (!editor) throw Object.assign(new MaskError('NO_IMAGE'), { kind: 'error' }) }
  // a tap (and the depth helper) needs the model's reading of THIS photo, not only its prepared mask
  const requireRead = () => { requireImage(); if (!encoded) throw Object.assign(new MaskError('NO_IMAGE'), { kind: 'error' }) }
  const checkImage = (img, guide) => {
    if (!segmenter) throw Object.assign(new Error('init first'), { kind: 'error' })
    if (!img?.data || !guide?.data) throw Object.assign(new Error('BAD_IMAGE'), { kind: 'error' })
  }
  /** A photo's everything-but-the-model: its mask at the render size, edge guide and lines. Not read yet (encoded). */
  const build = (img, guide) => {
    encoded = null
    analysis = { img, w: img.width, h: img.height }
    lightImg = null
    maskSize = { width: guide.width, height: guide.height }
    photoRgb = guide.data
    editor = new MaskEditor(guide.width, guide.height, { guide: lumaPlane(guide), rgb: photoRgb })
    last = null
    const t1 = performance.now()
    const g = analysisGray(img)
    const k = guide.width / g.w
    segments = detectSegments(g.gray, g.w, g.h).map((s) => ({ ...s, x1: s.x1 * k, y1: s.y1 * k, x2: s.x2 * k, y2: s.y2 * k, len: s.len * k }))
    return { linesMs: performance.now() - t1, lineCount: segments.length }
  }
  const summary = (r, extra = {}) => ({
    alpha: r.alpha, coverage: r.coverage, bbox: r.bbox, taps: r.taps.length, width: maskSize.width, height: maskSize.height, ...extra,
  })

  return {
    async init({ segmenter: id, assetBase = VISION_ASSET_BASE, reload = false }) {
      assertSegmenterAllowed(id, { production }) // the licence boundary: nothing is fetched for a refused model
      if (segmenter) { segmenter.dispose(); segmenter = null }
      const t0 = performance.now()
      segmenter = await open(id, {
        assetBase, reload, verify: production,
        onDeviceLost: (info) => emit({ event: 'device-lost', info }),
        onProgress: (loaded, total) => emit({ event: 'load', loaded, total }),
      })
      segmenterId = id
      return { segmenter: id, variant: segmenter.variantId || null, info: segmenter.info, load: { ...segmenter.load, totalMs: performance.now() - t0 } }
    },

    /**
     * analysis: the ≤1024 px copy for the model + lines; guide: the photo at the render size (its
     * pixels only steer the mask edges, they are not kept). One op: the model's reading, then prepare's part.
     */
    async setImage({ analysis: img, guide }) {
      checkImage(img, guide)
      // the previous photo goes first: if this one can't be read, a tap must find no photo — never the
      // previous one's (its floor was laid on the new photo)
      analysis = null
      editor = null
      last = null
      lightImg = null
      photoRgb = null
      encoded = null
      const t0 = performance.now()
      const timings = await segmenter.setImage(img)
      const { linesMs, lineCount } = build(img, guide)
      encoded = timings || {}
      return { ...timings, totalMs: performance.now() - t0, linesMs, lineCount }
    },

    /**
     * setImage in two ops, for a ready-made floor (session.loadPhoto's `floor`): prepare is the cheap part — the
     * mask, its edge guide, the photo's lines — after which a stroke, undo, geometry and lighting work; encode is
     * the model's reading, which a tap (and the depth helper) waits for.
     */
    prepare({ analysis: img, guide }) {
      checkImage(img, guide)
      return build(img, guide)
    },

    /** The model reads the prepared photo (the long step) — once: asked again, it answers at once. */
    async encode() {
      requireImage()
      if (encoded) return encoded
      const img = analysis.img
      const timings = await segmenter.setImage(img)
      if (analysis?.img === img) encoded = timings || {} // (prepared again meanwhile: that photo is still unread)
      return timings
    },

    /** A tap in render-resolution pixels. label 'pos' adds, 'neg' removes. `pick`: a first tap's proposal chosen by "Try another". */
    async tap({ label, x, y, pick = null }) {
      requireRead()
      const { width: W, height: H } = maskSize
      if (!Number.isFinite(x) || !Number.isFinite(y)) throw Object.assign(new MaskError('BAD_TAP'), { kind: 'error' })
      if (x < 0 || y < 0 || x >= W || y >= H) throw Object.assign(new MaskError('TAP_OUTSIDE'), { kind: 'error' })
      const t0 = performance.now()
      const { candidates, extra } = await segmenter.decode((x * analysis.w) / W, (y * analysis.h) / H)
      const decodeMs = performance.now() - t0
      // until the selection is floor-sized (nothing yet, or a tile or two), an "add" is judged like
      // the first tap: the whole floor, and nothing that isn't floor — never one more tile
      const firstLike = label === 'pos' && !(last?.coverage >= MASK_LIMITS.floorSized)
      // a tap on a spot the selection left out: which proposals contain that spot (checked small)
      const tapInside = firstLike || !last?.coverage || !!last.mask[Math.min(H - 1, Math.round(y)) * W + Math.min(W - 1, Math.round(x))]
      let covers = null
      if (label === 'pos' && !tapInside && candidates.length > 1) {
        const cw = 96, ch = Math.max(1, Math.round((96 * H) / W))
        const k = Math.min(ch - 1, Math.floor((y * ch) / H)) * cw + Math.min(cw - 1, Math.floor((x * cw) / W))
        covers = candidates.map((c) => c.probAt(cw, ch)[k] >= 0.5)
      }
      // the first tap must find FLOOR — not a thin thing on it, something standing on it or a wall
      // (chooseFirstTap): else nothing is laid and the customer is asked to tap the open floor; a flat
      // surface that may not be the floor (a bed, a table top) comes back with `ask`. A later add never
      // climbs the wall with the floor (chooseAddCandidate).
      const oh = Math.max(1, Math.round((640 * H) / W))
      const { choice, ask, options = null, depthFloor = false } = firstLike
        ? chooseFirstTap(candidates, 640, oh, pick, segmenter.floor?.() || null)
        : label === 'pos'
          // (its top-edge check at 320 px: an Add shouldn't wait for the first tap's 640 px shape tests)
          ? { choice: chooseAddCandidate(candidates, { currentArea: last.coverage, tapInside, covers, floorTop: last.bbox[1] < Math.max(1, Math.round(0.02 * H)), ow: 320, oh: Math.max(1, Math.round((320 * H) / W)) }), ask: null }
          : { choice: chooseCandidate(candidates, { label, currentArea: last?.coverage || 0, tapInside, covers }), ask: null }
      const t1 = performance.now()
      const region = candidates[choice].probAt(W, H)
      if (label === 'pos' && !tapInside) gateToTappedColour(region, photoRgb, W, H, x, y)
      editor.apply(label, region, [x, y], { choice, score: candidates[choice].score, area: candidates[choice].area })
      const regionMs = performance.now() - t1
      const t2 = performance.now()
      const before = last
      last = editor.result()
      return summary(last, {
        timing: { decodeMs, regionMs, cleanupMs: performance.now() - t2, totalMs: performance.now() - t0 },
        choice: { index: choice, count: candidates.length, scores: candidates.map((c) => c.score), areas: candidates.map((c) => c.area), options },
        depthFloor,
        // an add that isn't more of the same floor (a spot apart from it, a bed, a wall) is shown and
        // asked about like a first tap's doubtful surface (addVerdict)
        ask: ask || (label === 'pos' && !firstLike ? addVerdict(before.mask, last.mask, W, H) : null),
        extra: extra || null,
      })
    },

    /**
     * Where the depth floor is surest, as shares of the photo's width and height — or null (no depth helper, no
     * floor found). Runs the depth helper for this photo if it hasn't run; later first taps use its map too.
     */
    async floorSpot() {
      requireRead()
      return floorSpot(segmenter.floorMap ? await segmenter.floorMap() : null)
    },

    /**
     * A brush stroke in render px: 'pos' paints floor in, 'neg' takes an area out. Edge-aware (stroke.js). One undoable step.
     * `region` in place of a brush: a ready-made floor ({ width, height, data: 0/1 per pixel }, any size) — a demo room's
     * floor found beforehand (session.loadPhoto's `floor`). Needs no model: it can run before the photo is read.
     */
    stroke({ label, points, radius, region = null }) {
      requireImage()
      const { width: W, height: H } = maskSize
      if (label !== 'pos' && label !== 'neg') throw Object.assign(new MaskError('BAD_LABEL', label), { kind: 'error' })
      if (region) {
        if (!(region.width > 0 && region.height > 0) || region.data?.length !== region.width * region.height) throw Object.assign(new MaskError('BAD_STROKE'), { kind: 'error' })
        const t0 = performance.now()
        const m = resizeMask(region.data, region.width, region.height, W, H)
        for (let i = 0; i < m.length; i++) m[i] *= 255
        const k = m.lastIndexOf(255) // its tap point: the floor's lowest pixel
        if (k < 0) throw Object.assign(new MaskError('TAP_OUTSIDE'), { kind: 'error' })
        editor.apply(label, m, [k % W, Math.floor(k / W)], { stroke: true })
        last = editor.result()
        return summary(last, { timing: { totalMs: performance.now() - t0 } })
      }
      if (!Array.isArray(points) || !points.length || points.some((p) => !Number.isFinite(p?.[0]) || !Number.isFinite(p?.[1])) || !(radius > 0)) throw Object.assign(new MaskError('BAD_STROKE'), { kind: 'error' })
      const t0 = performance.now()
      const inside = points.filter(([x, y]) => x >= 0 && y >= 0 && x < W && y < H)
      if (!inside.length) throw Object.assign(new MaskError('TAP_OUTSIDE'), { kind: 'error' })
      editor.apply(label, strokeRegion(points, radius, photoRgb, W, H), inside[0], { stroke: true })
      last = editor.result()
      return summary(last, { timing: { totalMs: performance.now() - t0 } })
    },

    undo() {
      requireImage()
      editor.undo()
      last = editor.result()
      return summary(last)
    },

    reset() {
      requireImage()
      editor.reset()
      last = editor.result()
      return summary(last)
    },

    /** Floor camera from the photo's lines + the current mask (lens from EXIF when known). */
    geometry({ focalPx = null, focalSource = 'exif' } = {}) {
      requireImage()
      const { width: W, height: H } = maskSize
      const mw = Math.min(W, 320), mh = Math.max(1, Math.round((mw * H) / W))
      const small = last ? shrinkMask(last.mask, W, H, mw, mh) : new Uint8Array(mw * mh)
      return { ...estimateFloorCamera({ segments, mask: small, maskW: mw, maskH: mh, width: W, height: H, focalPx, focalSource }), lineCount: segments.length }
    },

    /**
     * The original floor's light, relative to its typical level (measured on a ≤640 px copy).
     * `hinv` (render px → floor cm) lets the smoothing work in sizes on the floor.
     */
    lighting({ hinv = null, focalPx = null, ...opts } = {}) {
      requireImage()
      const { width: W, height: H } = maskSize
      if (!lightImg) {
        const { width: lw, height: lh } = fitLongEdge(analysis.w, analysis.h, LIGHT_EDGE)
        lightImg = resizeImage(analysis.img, lw, lh)
      }
      const mask = last ? resizeMask(last.mask, W, H, lightImg.width, lightImg.height) : new Uint8Array(lightImg.width * lightImg.height)
      const { width: w } = lightImg, k = W / w // render px per light px
      return {
        ...floorLighting(lightImg, mask, { ...opts, hinv, renderWidth: W }),
        room: roomLight(lightImg, mask),
        mirror: hinv && focalPx ? floorMirror(lightImg, mask, { hinv: hinv.map((v, i) => (i % 3 === 2 ? v : v * k)), focal: focalPx / k }) : null,
      }
    },

    status() {
      return { segmenter: segmenterId, info: segmenter?.info || null, hasImage: !!editor, taps: editor?.count || 0, coverage: last?.coverage || 0 }
    },

    /** Line segments (render px) for the debug overlay. */
    lines() { return segments.map(({ x1, y1, x2, y2 }) => [x1, y1, x2, y2]) },

    dispose() {
      segmenter?.dispose()
      segmenter = null
      editor = null
      analysis = null
      last = null
      photoRgb = null
      encoded = null
      return { ok: true }
    },
  }
}
