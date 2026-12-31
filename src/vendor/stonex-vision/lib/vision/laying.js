// How the floor is laid: one of the layouts yards and tilers really use. Whole slabs, or tiles cut from them. Everything
// else follows from the stone and the layout: which way the veins run, the stagger, the joints. Pure: the shader does the
// same arithmetic per pixel; cellAt() mirrors it for the tests.
//
// What is real and what is a design preview:
//  • whole slabs: the block's real slabs are laid first, the rest repeats them;
//  • tiles, and 'book' (every second slab mirrored, as an opened book): a DESIGN PREVIEW cut from the slabs' own
//    photos — the screen and the saved picture say so.
import { FT_TO_CM } from './layout.js'

const SQUARE = Object.freeze({ label: '2 × 2', lengthFt: 2, widthFt: 2 })
const LONG = Object.freeze({ label: '2 × 4', lengthFt: 4, widthFt: 2 })

/** The layouts offered, in the order shown. Long tiles are staggered by a third, as they are laid (at half, a long tile's middle meets its neighbours' ends and any bow shows). */
export const LAYOUTS = Object.freeze([
  { id: 'slab', tile: null }, { id: 'book', tile: null, book: true },
  { id: 'square', tile: SQUARE }, { id: 'diagonal', tile: SQUARE, diagonal: true },
  { id: 'long', tile: LONG }, { id: 'staggered', tile: LONG, shift: 1 / 3 },
].map(Object.freeze))
export const layoutOf = (id) => LAYOUTS.find((l) => l.id === id) || LAYOUTS[0]

/** How many whole tiles one slab (cm) gives along its length and width: [n, m]; 0 = the tile is bigger than the slab. */
export function tilesPerSlab(tile, size) {
  return [Math.floor((size[0] + 1) / (tile.lengthFt * FT_TO_CM)), Math.floor((size[1] + 1) / (tile.widthFt * FT_TO_CM))]
}

/**
 * Which way a stone's tiles are laid: what the yard recorded about its veins first, else what its photo shows (`veined`,
 * lighting.js veinStrength). A veined stone runs one way across the floor ('same'); a plain or speckled one is mixed.
 */
export function veinsFor({ veining = null, veined = false } = {}) {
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
export function fillOf(placements, { tile = null, shift = 0, veins = 'natural' } = {}) {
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
    shift: cut ? shift : 0,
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
  // every second slab (with the tiles cut from it, in order) is turned half round: the veins still run the same way, and
  // no slab lies beside its own copy
  const half = mod(slab[0] + slab[1], 2)
  let mirror = fill.veins === 'book' ? [mod(slab[0], 2), mod(slab[1], 2)] : [half, half]
  if (fill.tile && fill.veins === 'natural') {
    const parts = fit[0] * fit[1], set = mod(cx + 2 * cy, 4) // tiles that touch are always of different sets …
    let k = 0
    if (parts > 3) { k = set + 4 * Math.floor(cellHash(cx, cy, 1) * (Math.floor((parts - 1 - set) / 4) + 1)); turned = cellHash(cx, cy, 3) > 0.5 } // … so of different pieces
    else if (parts > 1) { k = set % parts; turned = set >= parts } // few pieces: a set is a piece and its turn
    else turned = mod(cx + cy, 2) > 0.5
    part = [k % fit[0], Math.floor(k / fit[0])]
    slab = [cx, cy]
    mirror = [0, 0]
  }
  const used = [fit[0] * C[0], fit[1] * C[1]]
  const p = [qx - x0, qy - y0].map((v, i) => {
    const t = part[i] * C[i] + (turned ? C[i] - v : v)
    return mirror[i] ? used[i] - t : t
  })
  return { cell: [cx, cy], rect: [fill.origin[0] + x0, fill.origin[1] + y0, fill.origin[0] + x0 + C[0], fill.origin[1] + y0 + C[1]], row: fill.rows[mod(slab[0] + 2 * slab[1], n)], turned, mirror, pos: p }
}
