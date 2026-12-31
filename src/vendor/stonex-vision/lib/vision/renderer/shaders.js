// GLSL for the StoneX Vision compositor (WebGL2 / GLSL ES 3.00).
//
// Per pixel: inverse-project the photo pixel onto the floor plane (cm) → the layout frame → which
// REAL slab's rectangle holds it (one table row per slab: rectangle, twin mapping, texture layer) →
// sample THAT slab's own twin (texture-array layer, mip level from the true screen footprint) →
// thin joints at the slab's edges → the room's own light (linear) → blend over the untouched photo
// through the feathered mask, so anything not in the mask (furniture, people, walls) stays exactly
// as photographed. Floor that no photographed slab covers is, by default, the same real slabs repeated
// (u_fillCount > 0) in cells: whole slabs or tiles cut from them (u_tile), straight or staggered in every other
// course (u_fillShift), each showing one of the placed slabs' own twins at its own scale — cropped, never
// stretched. Every second slab is turned half round. Tiles (u_vein): 0 mixed, cut from anywhere on the slab, never the same
// piece side by side; 1 one way, in the order they were cut, so a vein runs on. 2 = book-match (every second slab
// mirrored: a design preview). u_fillOnly: cells everywhere, no whole real slabs. laying.js cellAt() mirrors this arithmetic.
// It is a preview of the stone, said so on screen; with the fill off that floor keeps the room's own
// floor (the developer layout view stripes it either way). Derivatives are taken at the top level.

export const MAX_SLABS = 32

// The slabs coming down (VisionRenderer.lay): from the nearest to the farthest over `spread` s, each `fall` s, from `lift` cm
const LAY = { spread: 1.7, jitter: 0.18, fall: 0.75, lift: 26 }
export const LAY_SECONDS = LAY.spread + LAY.jitter + LAY.fall
/** The compositor while the slabs come down: a program of its own, so the finished floor is drawn as fast as ever. */
export const laying = (fragment) => fragment.replace('#version 300 es\n', '#version 300 es\n#define LAY\n')

export const VERTEX = `#version 300 es
const vec2 P[3] = vec2[3](vec2(-1.0, -1.0), vec2(3.0, -1.0), vec2(-1.0, 3.0));
void main() { gl_Position = vec4(P[gl_VertexID], 0.0, 1.0); }
`

export const FRAGMENT = `#version 300 es
precision highp float;
precision highp int;
precision highp sampler2DArray;
#define MAX_SLABS ${MAX_SLABS}
uniform sampler2D u_room;        // the photo, SRGB8_ALPHA8 (sampled as linear)
uniform sampler2D u_mask;        // R8 feathered surface mask
uniform sampler2DArray u_slabs;  // one layer per real slab's twin, SRGB8_ALPHA8 + mipmaps
uniform sampler2D u_shade;       // R16F light relative to the floor's typical light
uniform vec2 u_size;             // render size (px)
uniform mat3 u_hinv;             // image px -> plane cm (w > 0 on the plane)
uniform vec2 u_origin;           // layout frame origin (floor cm)
uniform vec2 u_rot;              // layout frame direction (cos, sin)
uniform vec4 u_rect[MAX_SLABS];  // each slab's rectangle in the frame (x0, y0, x1, y1), cm
uniform vec4 u_uvA[MAX_SLABS];   // its twin uv at (x0, y0), and per unit of local x
uniform vec4 u_uvB[MAX_SLABS];   // its twin uv per unit of local y; texture layer; 1 = twin loaded
uniform int u_count;             // slabs in the table
uniform int u_fillCount;         // table rows the rest of the floor repeats (0 = real slabs only)
uniform int u_fillRow[MAX_SLABS];// those rows
uniform vec2 u_fillOrigin;       // a repeat cell's corner (the picked slab's), frame cm
uniform vec2 u_fillSize;         // a repeat cell (the picked slab's size), cm
uniform vec2 u_tile;             // a tile's size (cm); 0 = whole slabs
uniform vec2 u_fit;              // tiles one slab gives, along and across
uniform float u_fillShift;       // every other course moved by this share of a cell
uniform int u_vein;              // 0 mixed, 1 one way, 2 book-match
uniform int u_fillOnly;          // 1 = cells everywhere
uniform float u_joint;           // joint width (cm)
uniform float u_jointDark;       // how dark a joint reads (0–1)
uniform float u_inset;           // share of each slab edge hidden under the joint (twin edge artefacts)
uniform sampler2D u_mirror;      // what a polished floor mirrors, SRGB8; alpha = how strongly
uniform float u_gloss;           // 1 polished … 0 matt
uniform vec3 u_exposure;         // stone brightness in this photo, in the colour of the room's light
uniform float u_shadeMix;        // 0 = flat light … 1 = the room's light fully
uniform int u_mode;              // 0 visualisation, 1 original photo, 2 selection preview; dev: 3 light map, 4 layout
uniform vec3 u_tint;             // selection preview colour (linear)
#ifdef LAY
uniform float u_lay;             // seconds since the slabs began to come down (LAY_SECONDS: all lie)
uniform vec4 u_eye;              // the camera over the layout frame: its foot (x, y), its height, the nearest floor seen (cm)
#endif
out vec4 outColor;

vec3 encodeSRGB(vec3 c) {
  c = clamp(c, 0.0, 1.0);
  vec3 lo = c * 12.92;
  vec3 hi = 1.055 * pow(c, vec3(1.0 / 2.4)) - 0.055;
  return mix(lo, hi, step(vec3(0.0031308), c));
}

float cellHash(vec2 c, uint salt) {
  uint h = (uint(int(c.x) + 65536) * 1597334677u) ^ (uint(int(c.y) + 65536) * 3812015801u) ^ (salt * 2654435761u);
  h = (h ^ (h >> 15)) * 2246822519u;
  h = h ^ (h >> 13);
  return float(h >> 8) / 16777216.0;
}

// how much of this pixel is joint, \`de\` cm from the nearest edge. A real 2 mm joint is far thinner than a pixel a few
// steps away and would vanish, leaving one white sheet: it is drawn about a pixel wide — until the cells themselves are
// only a few pixels, where lines would turn into a grey grid.
float jointCover(float de, float fw, float cellPx) {
  float w = mix(u_joint, max(u_joint, 1.1 * fw), smoothstep(6.0, 20.0, cellPx));
  float lo = max(de - 0.5 * fw, -0.5 * w), hi = min(de + 0.5 * fw, 0.5 * w);
  return clamp((hi - lo) / fw, 0.0, 1.0);
}

#ifdef LAY
// The slabs come down one by one, nearest first (equal steps in the picture, not on the floor): how far slab or cell
// under g has come, 0 … 1 = lies
float landed(vec2 g) {
  vec2 c = vec2(0.0);
  bool found = false;
  for (int i = 0; i < MAX_SLABS; i++) {
    if (i >= u_count || u_fillOnly == 1) break;
    vec4 r = u_rect[i];
    if (g.x >= r.x && g.x < r.z && g.y >= r.y && g.y < r.w) { c = 0.5 * (r.xy + r.zw); found = true; break; }
  }
  if (!found && u_fillCount > 0) {
    vec2 C = u_tile.x > 0.0 ? u_tile : u_fillSize;
    vec2 q = g - u_fillOrigin;
    float cy = floor(q.y / C.y), shift = mod(cy, 2.0) * u_fillShift * C.x;
    c = u_fillOrigin + (vec2(floor((q.x - shift) / C.x), cy) + 0.5) * C + vec2(shift, 0.0);
  }
  float far = 1.0 - u_eye.w / max(length(c - u_eye.xy), u_eye.w);
  return clamp((u_lay - ${LAY.spread.toFixed(2)} * far - ${LAY.jitter.toFixed(2)} * cellHash(floor(c), 7u)) / ${LAY.fall.toFixed(2)}, 0.0, 1.0);
}
// lowered by hand: quick at first, gently set down
float liftOf(float t) { return ${LAY.lift.toFixed(1)} * pow(1.0 - t, 2.2); }
#endif

void main() {
  vec2 px = vec2(gl_FragCoord.x, u_size.y - gl_FragCoord.y);
  vec2 uv = px / u_size;
  vec3 room = texture(u_room, uv).rgb;
  float a = texture(u_mask, uv).r;
  float s = texture(u_shade, uv).r;

  vec3 p = u_hinv * vec3(px, 1.0);
  float onPlane = step(1e-6, p.z);
  vec2 f = p.xy / max(p.z, 1e-6);
  vec2 d = f - u_origin;
  vec2 g = vec2(u_rot.x * d.x + u_rot.y * d.y, -u_rot.y * d.x + u_rot.x * d.y);
  vec2 dgx = dFdx(g), dgy = dFdy(g); // the pixel's footprint on the floor (top level)

#ifdef LAY
  // coming down: the slab seen at this pixel hangs above the floor, so it is the one whose place is a little nearer
  float t = landed(g);
  float shadow = 0.6 * smoothstep(0.0, 1.0, t); // on the old floor below, deeper as the slab comes closer
  vec2 seen = g;
  for (int i = 0; i < 3; i++) { seen = mix(g, u_eye.xy, liftOf(t) / u_eye.z); t = landed(seen); }
  g = seen;
#endif

  // which real slab covers this floor point
  int hit = -1;
  vec4 R = vec4(0.0), A = vec4(0.0), B = vec4(0.0);
  for (int i = 0; i < MAX_SLABS; i++) {
    if (i >= u_count || u_fillOnly == 1) break;
    vec4 r = u_rect[i];
    if (g.x >= r.x && g.x < r.z && g.y >= r.y && g.y < r.w) { hit = i; R = r; A = u_uvA[i]; B = u_uvB[i]; break; }
  }

  // floor no real slab covers: a cell, showing one placed slab's own twin at that slab's scale
  bool filled = false;
  bool turned = false;
  vec2 own = vec2(1.0), pos = vec2(0.0), way = vec2(1.0);
  if (hit < 0 && u_fillCount > 0) {
    bool tiled = u_tile.x > 0.0;
    vec2 C = tiled ? u_tile : u_fillSize;
    vec2 fit = tiled ? u_fit : vec2(1.0);
    vec2 q = g - u_fillOrigin;
    float cy = floor(q.y / C.y);
    float shift = mod(cy, 2.0) * u_fillShift * C.x;
    float cx = floor((q.x - shift) / C.x);
    vec2 c0 = vec2(cx * C.x + shift, cy * C.y);
    vec2 cell = vec2(cx, cy);
    vec2 slab = floor(cell / fit);
    vec2 part = cell - slab * fit;
    // every second slab (with the tiles cut from it, in order) is turned half round: the veins still run the same way,
    // and no slab lies beside its own copy
    vec2 mirror = u_vein == 2 ? mod(slab, 2.0) : vec2(mod(slab.x + slab.y, 2.0));
    if (tiled && u_vein == 0) {
      float parts = fit.x * fit.y, pick = mod(cx + 2.0 * cy, 4.0); // tiles that touch are always of different sets …
      float k = 0.0;
      if (parts > 3.5) { // … so of different pieces
        k = pick + 4.0 * floor(cellHash(cell, 1u) * (floor((parts - 0.5 - pick) / 4.0) + 1.0));
        turned = cellHash(cell, 3u) > 0.5;
      } else if (parts > 1.5) { // few pieces: a set is a piece and its turn
        turned = pick > parts - 0.5;
        k = turned ? pick - parts : pick;
      } else turned = mod(cx + cy, 2.0) > 0.5;
      float py = floor((k + 0.5) / fit.x);
      part = vec2(k - py * fit.x, py);
      slab = cell;
      mirror = vec2(0.0);
    }
    // which slab: x + 2·y (mod n) — side by side always differ, and with three or more slabs a cell also differs
    // from those in the course before
    int row = u_fillRow[min(int(mod(slab.x + 2.0 * slab.y, float(u_fillCount))), u_fillCount - 1)];
    R = vec4(u_fillOrigin + c0, u_fillOrigin + c0 + C); A = u_uvA[row]; B = u_uvB[row];
    own = u_rect[row].zw - u_rect[row].xy;
    vec2 at = q - c0;
    pos = part * C + (turned ? C - at : at);
    pos = mix(pos, fit * C - pos, mirror);
    way = (turned ? -1.0 : 1.0) * (1.0 - 2.0 * mirror);
    filled = true;
  }

  vec3 stone = vec3(0.0);
  float joint = 0.0;
  if (hit >= 0 || filled) {
    vec2 sz = R.zw - R.xy;
    // distance to this cell's edges, and the pixel's footprint across the nearer one
    vec2 e = min(g - R.xy, R.zw - g);
    vec2 foot = max(abs(dgx) + abs(dgy), vec2(1e-4));
    float cellPx = min(sz.x / foot.x, sz.y / foot.y);
    joint = max(jointCover(e.x, foot.x, cellPx), jointCover(e.y, foot.y, cellPx));
    // the place on the slab: a cell crops the slab at its own scale, never stretches it
    vec2 l = filled ? pos / own : (g - R.xy) / sz;
    sz = filled ? own : sz;
    vec2 dx = dgx * way, dy = dgy * way;
    vec2 tuv = A.xy + l.x * A.zw + l.y * B.xy;
    vec2 gx = (dx.x / sz.x) * A.zw + (dx.y / sz.y) * B.xy;
    vec2 gy = (dy.x / sz.x) * A.zw + (dy.y / sz.y) * B.xy;
    // the floor's y runs away from the camera (up the photo), a picture's v runs down it: the twin's top row belongs
    // at the slab's far edge, or the stone shows mirrored. Once, here, where every slab and repeat cell samples.
    tuv.y = 1.0 - tuv.y; gx.y = -gx.y; gy.y = -gy.y;
    float k = 1.0 - 2.0 * u_inset;
    // that slab's own twin; a neutral grey for the moment its picture is still loading
    stone = B.w > 0.5 ? textureGrad(u_slabs, vec3(u_inset + tuv * k, B.z), gx * k, gy * k).rgb : vec3(0.42);
    stone *= 1.0 - u_jointDark * joint;
  }
  vec3 lit = stone * u_exposure * mix(1.0, s, u_shadeMix);
  // where the room's light is stronger than the picture can hold (sun on a polished floor), the stone brightens towards
  // white but keeps its veins, as a camera shows it — instead of a flat white patch. Colour is kept (all channels alike)
  float peak = max(lit.r, max(lit.g, lit.b));
  if (peak > 0.7) lit *= (1.0 - 0.3 * exp(-(peak - 0.7) / 0.3)) / peak;
  vec4 mirror = texture(u_mirror, uv);
  lit = mix(lit, mirror.rgb, mirror.a * u_gloss * (1.0 - joint));

  // dev layout view: floor no photographed slab covers, as light diagonal stripes over a faded photo
  float st = fract((g.x + g.y) / 18.0);
  float sw = max((abs(dgx.x + dgx.y) + abs(dgy.x + dgy.y)) / 18.0, 1e-3);
  float stripe = clamp((0.25 - abs(st - 0.5)) / sw + 0.5, 0.0, 1.0);
  float grey = dot(room, vec3(0.2126, 0.7152, 0.0722));
  vec3 bare = mix(vec3(grey * 0.6 + 0.25), vec3(0.93, 0.92, 0.9), 0.65 * stripe);

  vec3 result = room;
  if (u_mode == 2) {
    result = mix(room, u_tint, 0.45 * a);
  } else if (u_mode == 0 && u_count > 0 && (hit >= 0 || filled)) {
    // the real slabs, and (fill on) their repeats; with the fill off the rest stays the room's own floor
#ifdef LAY
    result = mix(room * (1.0 - shadow * a * onPlane), lit, a * onPlane * smoothstep(0.0, 0.22, t));
#else
    result = mix(room, lit, a * onPlane);
#endif
  } else if (u_mode == 3) {
    // the room's light as applied (0.5 = typical), over a dimmed photo
    result = mix(room * 0.25, vec3(clamp(0.5 * s, 0.0, 1.0)), a);
  } else if (u_mode == 4) {
    // the slabs as placed, each its own colour (by layer), joints red, uncovered floor striped
    float h = fract(B.z * 0.618034);
    vec3 tag = clamp(abs(fract(vec3(h) + vec3(0.0, 0.667, 0.333)) * 6.0 - 3.0) - 1.0, 0.0, 1.0);
    vec3 grid = hit >= 0 ? mix(tag * 0.8 + 0.1, vec3(1.0, 0.0, 0.0), clamp(joint * 4.0, 0.0, 1.0)) : bare;
    result = mix(room, grid, onPlane * (0.3 + 0.4 * a));
  }
  outColor = vec4(encodeSRGB(result), 1.0);
}
`
