// How the floor is laid: whole slabs or tiles cut from them, the pattern, how the veins run, a border, the joints —
// and where the photo was taken from (a photo from a balcony or a stadium stand shows a floor much further down than a
// phone held in a room). Pure: the shader does the same arithmetic per pixel; cellAt() mirrors it for the tests.
//
// What is real and what is a design preview:
//  • whole slabs, veins 'natural' or 'same': the block's real slabs are laid first, the rest repeats them;
//  • tiles, and 'book' (every second slab mirrored, as an opened book): a DESIGN PREVIEW cut from the slabs' own
//    photos — the screen and the saved picture say so.
import { FT_TO_CM } from './layout.js'

export const TILES = Object.freeze([['1 × 1', 1, 1], ['2 × 2', 2, 2], ['2 × 4', 4, 2], ['4 × 4', 4, 4]]
  .map(([label, l, w]) => Object.freeze({ label, lengthFt: l, widthFt: w })))
export const PATTERNS = Object.freeze(['straight', 'brick', 'diagonal'])
export const VEINS = Object.freeze(['auto', 'natural', 'same', 'book'])
export const JOINTS = Object.freeze({ match: -1, light: 0.55, dark: 0.02 }) // the joint's own tone (linear); -1 = the stone, darkened
export const BORDERS = Object.freeze(['none', 'stone', 'dark'])
export const BORDER_CM = 20
export const DEFAULT_LAYING = Object.freeze({ tile: null, pattern: 'straight', veins: 'auto', joint: 'match', border: 'none' })

/** Where the photo was taken from: the camera's height above the floor (cm). The first is the estimate's own default. */
export const VIEWPOINTS = Object.freeze([['standing', 145], ['balcony', 450], ['stand', 1200], ['aerial', 4000]]
  .map(([id, cm]) => Object.freeze({ id, cm })))

/** Lengths people know without a tape, for "Set exact size" (feet): a door's width, a cricket pitch, a football goal. */
export const KNOWN_LENGTHS = Object.freeze([['door', 3], ['cricket', 66], ['goal', 24]].map(([id, ft]) => Object.freeze({ id, ft })))

const TILE_LIMIT_FT = Object.freeze({ min: 0.25, max: 12 })

/** A customer's own tile size (feet), long side first, or null when it is no tile. */
export function customTile(a, b) {
  const v = [Number(a), Number(b)]
  if (!v.every((x) => x >= TILE_LIMIT_FT.min && x <= TILE_LIMIT_FT.max)) return null
  const l = Math.max(...v), w = Math.min(...v)
  return { label: `${+l.toFixed(2)} × ${+w.toFixed(2)}`, lengthFt: l, widthFt: w }
}

/** How many whole tiles one slab (cm) gives along its length and width: [n, m]; 0 = the tile is bigger than the slab. */
export function tilesPerSlab(tile, size) {
  return [Math.floor((size[0] + 1) / (tile.lengthFt * FT_TO_CM)), Math.floor((size[1] + 1) / (tile.widthFt * FT_TO_CM))]
}

/**
 * 'auto' decided: what the yard recorded about the stone's veins first, else what its photo shows (`veined`,
 * lighting.js veinStrength). A veined stone runs one way across the floor; a plain or speckled one is mixed.
 */
export function veinsFor(choice, { veining = null, veined = false } = {}) {
  if (choice !== 'auto' && VEINS.includes(choice)) return choice
  const t = String(veining || '').trim()
  if (/heav|strong|bold|medium|moderate|dramatic/i.test(t)) return 'same'
  if (/none|no |plain|light|fine|subtle|minimal/i.test(`${t} `) && t) return 'natural'
  return veined ? 'same' : 'natural'
}

/** Mixed bits of a cell's whole-number place → [0, 1): the shader's hash, bit for bit. */
export function cellHash(x, y, salt = 0) {
  let h = Math.imul((x + 65536) >>> 0, 1597334677) ^ Math.imul((y + 65536) >>> 0, 3812015801) ^ Math.imul(salt, 2654435761)
  h = Math.imul(h ^ (h >>> 15), 2246822519) >>> 0
  h = (h ^ (h >>> 13)) >>> 0
  return (h >>> 8) / 16777216
}

const mod = (a, n) => ((a % n) + n) % n

/**
 * The fill for the renderer (setFill): the cells the floor repeats. `placements`: the slabs on screen (their table rows).
 *  only  nothing but cells: tiles and book-match are never mixed with whole real slabs
 *  tile  a tile's size (cm) and `fit`, how many of them a slab gives; null = whole slabs
 * null when nothing is placed.
 */
export function fillOf(placements, { tile = null, pattern = 'straight', veins = 'natural' } = {}) {
  const at = Math.max(0, placements.findIndex((p) => p.featured))
  const a = placements[at]
  if (!a) return null
  const depth = a.rect[3] - a.rect[1]
  const book = veins === 'book'
  // book-match opens ONE slab: the picked one and its mirror image, edge to edge
  const rows = book ? [at] : placements.flatMap((p, i) => (Math.abs(p.rect[3] - p.rect[1] - depth) <= 1e-3 ? [i] : []))
  const size = [Math.min(...rows.map((i) => placements[i].rect[2] - placements[i].rect[0])), depth]
  const fit = tile ? tilesPerSlab(tile, size) : null
  const cut = !!fit && fit[0] > 0 && fit[1] > 0 // a tile bigger than the slab can't be cut from it: whole slabs
  return {
    rows, origin: [a.rect[0], a.rect[1]], size, veins,
    shift: pattern === 'brick' && !book ? 0.5 : 0, // mirrored slabs meet edge to edge: never offset
    tile: cut ? [tile.lengthFt * FT_TO_CM, tile.widthFt * FT_TO_CM] : null, fit: cut ? fit : null,
    only: book || cut,
  }
}

/**
 * The cell under a point of the layout frame, as the shader finds it: its rectangle, which of `fill.rows` it shows, and
 * the point's place (cm) on that slab. The tests check joints and vein runs against it.
 */
export function cellAt(fill, gx, gy) {
  const C = fill.tile || fill.size
  const qx = gx - fill.origin[0], qy = gy - fill.origin[1]
  const cy = Math.floor(qy / C[1]), shift = mod(cy, 2) * fill.shift * C[0], cx = Math.floor((qx - shift) / C[0])
  const x0 = cx * C[0] + shift, y0 = cy * C[1]
  const fit = fill.fit || [1, 1], n = fill.rows.length
  let slab = [Math.floor(cx / fit[0]), Math.floor(cy / fit[1])]
  let part = [cx - slab[0] * fit[0], cy - slab[1] * fit[1]]
  let turned = false
  if (fill.veins === 'natural') {
    turned = fill.tile ? cellHash(cx, cy, 3) > 0.5 : mod(cx + cy, 2) > 0.5
    if (fill.tile) { part = [Math.floor(cellHash(cx, cy, 1) * fit[0]), Math.floor(cellHash(cx, cy, 2) * fit[1])]; slab = [cx, cy] }
  }
  const mirror = fill.veins === 'book' ? [mod(slab[0], 2), mod(slab[1], 2)] : [0, 0]
  const used = [fit[0] * C[0], fit[1] * C[1]]
  const p = [qx - x0, qy - y0].map((v, i) => {
    const t = part[i] * C[i] + (turned ? C[i] - v : v)
    return mirror[i] ? used[i] - t : t
  })
  return { cell: [cx, cy], rect: [fill.origin[0] + x0, fill.origin[1] + y0, fill.origin[0] + x0 + C[0], fill.origin[1] + y0 + C[1]], row: fill.rows[mod(slab[0] + 2 * slab[1], n)], turned, mirror, pos: p }
}

const FAR = 1e7 // a side with no wall in the photo: no border there

/**
 * Where a border runs: the floor's own edges in the room's frame [x0, y0, x1, y1] (cm). A side whose far samples lie on the
 * PHOTO's edge isn't a wall — the floor goes on out of the picture — and gets no border (±FAR). null = no side is a wall.
 * @param {{ hinv: number[], alpha, mw, mh, width, height, frame }} p
 */
export function borderRect({ hinv, alpha, mw, mh, width, height, frame, step = 4 }) {
  const pts = []
  for (let y = step >> 1; y < mh; y += step) {
    for (let x = step >> 1; x < mw; x += step) {
      if (alpha[y * mw + x] < 128) continue
      const X = ((x + 0.5) * width) / mw, Y = ((y + 0.5) * height) / mh
      const w = hinv[6] * X + hinv[7] * Y + hinv[8]
      if (!(w > 0)) continue
      const dx = (hinv[0] * X + hinv[1] * Y + hinv[2]) / w - frame.origin[0], dy = (hinv[3] * X + hinv[4] * Y + hinv[5]) / w - frame.origin[1]
      const rim = Math.min(x / mw, 1 - x / mw, y / mh, 1 - y / mh) < 0.025
      pts.push([frame.cos * dx + frame.sin * dy, -frame.sin * dx + frame.cos * dy, rim])
    }
  }
  if (pts.length < 50) return null
  const side = (axis, sign) => {
    const s = [...pts].sort((a, b) => sign * (b[axis] - a[axis])) // the outermost first
    const lead = s.slice(0, Math.max(8, Math.round(s.length * 0.02)))
    if (lead.filter((p) => p[2]).length > 0.3 * lead.length) return sign * FAR
    return lead[Math.round(lead.length * 0.3)][axis]
  }
  const r = [side(0, -1), side(1, -1), side(0, 1), side(1, 1)]
  return r.some((v) => Math.abs(v) < FAR) ? r : null
}
