import { veinStrength, VEINED_AT } from "@/vendor/stonex-vision/lib/vision/lighting.js";

/** The live demo's rooms: free Unsplash photos (Unsplash License), not anyone's real enquiry. */
export const DEMO_ROOMS = [
  {
    id: "living",
    src: "/vision-demo/room-living.jpg",
    result: "/vision-demo/result2-living-statuarietto.jpg", // shown before the demo starts
    floor: "/vision-demo/floor-living.png", // its floor, found beforehand by the model (genfloors)
    label: "Living room",
    credit: "Steven Ungermann / Unsplash",
  },
  {
    id: "hall",
    src: "/vision-demo/room-hall.jpg",
    result: "/vision-demo/result2-hall-statuarietto.jpg",
    floor: "/vision-demo/floor-hall.png",
    label: "Open hall",
    credit: "Salvo Media / Unsplash",
  },
] as const;

/**
 * The live demo's stones, as StoneX hands StoneVision a slab (a VisionStone): one demo slab each,
 * from the site's own slab photos. Sizes follow each photo's shape (the engine never stretches one).
 */
export const DEMO_STONES = [
  {
    slabId: "demo-statuarietto-s01",
    slabCode: "DEMO-B01-S01",
    slabNo: 1,
    blockId: "demo-b01",
    blockCode: "DEMO-B01",
    name: "Statuarietto",
    type: "Marble",
    colour: "White",
    lengthFt: 9.5,
    widthFt: 5.3,
    thicknessIn: 0.75,
    finish: "Polished",
    grade: null,
    availability: "available",
    twinUrl: "/stone/statuarietto-slab.jpg",
    thumbUrl: "/stone/statuarietto-slab.jpg",
    twinConfidence: null,
    twinId: null,
    twinSize: [1240, 2214],
    source: "demo",
    isLot: false,
  },
  {
    slabId: "demo-azul-s01",
    slabCode: "DEMO-B02-S01",
    slabNo: 1,
    blockId: "demo-b02",
    blockCode: "DEMO-B02",
    name: "Azul Macaubas",
    type: "Quartzite",
    colour: "Blue",
    lengthFt: 7.5,
    widthFt: 6,
    thicknessIn: 0.75,
    finish: "Polished",
    grade: null,
    availability: "available",
    twinUrl: "/stone/azul-macaubas.jpg",
    thumbUrl: "/stone/azul-macaubas.jpg",
    twinConfidence: null,
    twinId: null,
    twinSize: [2048, 1639],
    source: "demo",
    isLot: false,
  },
  {
    slabId: "demo-black-galaxy-s01",
    slabCode: "DEMO-B03-S01",
    slabNo: 1,
    blockId: "demo-b03",
    blockCode: "DEMO-B03",
    name: "Black Galaxy",
    type: "Granite",
    colour: "Black",
    lengthFt: 9,
    widthFt: 4.9,
    thicknessIn: 0.75,
    finish: "Polished",
    grade: null,
    availability: "available",
    twinUrl: "/stone/black-galaxy.jpg",
    thumbUrl: "/stone/black-galaxy.jpg",
    twinConfidence: null,
    twinId: null,
    twinSize: [2048, 1113],
    source: "demo",
    isLot: false,
  },
  {
    slabId: "demo-calacatta-gold-s01",
    slabCode: "DEMO-B04-S01",
    slabNo: 1,
    blockId: "demo-b04",
    blockCode: "DEMO-B04",
    name: "Calacatta Gold",
    type: "Marble",
    colour: "White",
    lengthFt: 10,
    widthFt: 3.75,
    thicknessIn: 0.75,
    finish: "Polished",
    grade: null,
    availability: "available",
    twinUrl: "/stone/calacatta-gold.jpg",
    thumbUrl: "/stone/calacatta-gold.jpg",
    twinConfidence: null,
    twinId: null,
    twinSize: [2048, 767],
    source: "demo",
    isLot: false,
  },
] as const;
export type DemoStone = (typeof DEMO_STONES)[number];

/**
 * StoneX's loadStoneImage (src/lib/vision/stones.js, c4daa14), verbatim but for types: decode a
 * slab photo for the GPU and see whether its veins run one way.
 */
export async function loadStoneImage(url: string, { maxSide = 4096 } = {}) {
  const img = new Image();
  img.crossOrigin = "anonymous";
  img.decoding = "async";
  img.src = url;
  await img.decode();
  const w = img.naturalWidth,
    h = img.naturalHeight;
  if (!(w > 0 && h > 0)) throw new Error("STONE_IMAGE_EMPTY");
  const k = Math.min(1, maxSide / Math.max(w, h)); // only to fit the GPU; the shape is kept
  const bitmap = await createImageBitmap(
    img,
    k < 1
      ? { resizeWidth: Math.round(w * k), resizeHeight: Math.round(h * k), resizeQuality: "high" }
      : undefined,
  );
  const probe = document.createElement("canvas");
  const ps = Math.min(1, 96 / Math.max(w, h));
  probe.width = Math.max(1, Math.round(w * ps));
  probe.height = Math.max(1, Math.round(h * ps));
  const ctx = probe.getContext("2d", { willReadFrequently: true })!;
  ctx.drawImage(img, 0, 0, probe.width, probe.height);
  const small = ctx.getImageData(0, 0, probe.width, probe.height);
  return {
    bitmap,
    width: bitmap.width,
    height: bitmap.height,
    naturalWidth: w,
    naturalHeight: h,
    resampled: k < 1,
    veined: veinStrength(small) >= VEINED_AT,
  };
}

/** A small copy of a public image, through Next's image optimiser (its default sizes; quality 75). */
export const thumb = (src: string, w: 128 | 256 | 384) =>
  `/_next/image?url=${encodeURIComponent(src)}&w=${w}&q=75`;
