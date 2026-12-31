// The scan shown while a photo is read: the room's own outlines (its walls, furniture, floor lines), traced as fine
// points of light the way a depth scanner draws them. Drawn once onto a small canvas; the page then only moves it.

const EDGE = 600 // px, long side

/** @param {CanvasImageSource & { width: number, height: number }} photo @param {HTMLCanvasElement} out @param {[number, number, number]} [rgb] */
export function traceRoom(photo, out, rgb = [255, 255, 255]) {
  const k = Math.min(1, EDGE / Math.max(photo.width, photo.height))
  const w = (out.width = Math.max(1, Math.round(photo.width * k))), h = (out.height = Math.max(1, Math.round(photo.height * k)))
  const ctx = out.getContext('2d', { willReadFrequently: true })
  ctx.drawImage(photo, 0, 0, w, h)
  const img = ctx.getImageData(0, 0, w, h)
  img.data.set(outline(img, rgb))
  ctx.putImageData(img, 0, 0)
}

/** RGBA: `rgb` where the picture has an outline (alpha = how strong), dotted, plus a sparse grid of points on flat surfaces. */
export function outline({ width: w, height: h, data }, rgb = [255, 255, 255]) {
  const raw = new Float32Array(w * h), Y = new Float32Array(w * h), mag = new Float32Array(w * h), dir = new Uint8Array(w * h)
  for (let i = 0; i < w * h; i++) raw[i] = 0.299 * data[i * 4] + 0.587 * data[i * 4 + 1] + 0.114 * data[i * 4 + 2]
  // a small blur first, so wood grain and cloth don't light up
  for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) {
    let s = 0, n = 0
    for (let b = Math.max(0, y - 1); b <= Math.min(h - 1, y + 1); b++) for (let a = Math.max(0, x - 1); a <= Math.min(w - 1, x + 1); a++) { s += raw[b * w + a]; n++ }
    Y[y * w + x] = s / n
  }
  for (let y = 1; y < h - 1; y++) for (let x = 1; x < w - 1; x++) {
    const i = y * w + x
    const gx = Y[i + 1 - w] + 2 * Y[i + 1] + Y[i + 1 + w] - Y[i - 1 - w] - 2 * Y[i - 1] - Y[i - 1 + w]
    const gy = Y[i + w - 1] + 2 * Y[i + w] + Y[i + w + 1] - Y[i - w - 1] - 2 * Y[i - w] - Y[i - w + 1]
    // relative to how bright it is here: a dim corner's lines count as much as a sunny wall's
    mag[i] = Math.hypot(gx, gy) / (30 + Y[i])
    dir[i] = Math.abs(gx) > Math.abs(gy) ? 1 : 0
  }
  const out = new Uint8ClampedArray(w * h * 4)
  for (let y = 1; y < h - 1; y++) for (let x = 1; x < w - 1; x++) {
    const i = y * w + x, step = dir[i] ? 1 : w
    const ridge = mag[i] >= mag[i - step] && mag[i] >= mag[i + step] // one pixel wide
    let a = ridge ? Math.min(1, Math.max(0, (mag[i] - 0.22) / 0.6)) : 0
    if (a > 0) a = 0.55 + 0.45 * a
    if (x % 9 === (y % 18 ? 0 : 4) && y % 9 === 0) a = Math.max(a, 0.3)
    if (a > 0) { out[i * 4] = rgb[0]; out[i * 4 + 1] = rgb[1]; out[i * 4 + 2] = rgb[2]; out[i * 4 + 3] = 255 * a }
  }
  return out
}
