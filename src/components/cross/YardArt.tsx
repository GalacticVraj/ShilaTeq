"use client";

import { useEffect, useRef, useState } from "react";

/**
 * A stone yard in flat line art (the same drawing as StoneX's sign-in page, here in light lines on
 * black): a crane carrying a block, a phone scanning a stone's tag, slabs on their rack, a truck.
 * It draws itself in when it comes into view, then a few things keep moving gently. Decorative.
 * Motion: contact.css (.ya-*); reduced motion shows it still.
 */
const C = {
  terra: "#E8704F",
  terraDark: "#C9583A",
  saffron: "#F4B740",
  sage: "#8CC0A1",
  sky: "#9CCBEB",
  blush: "#F6B9AE",
  ink: "#111715",
};

function Line({ d, delay = 0, width }: { d: string; delay?: number; width?: number }) {
  return (
    <path
      d={d}
      pathLength={1}
      className="ya-ink ya-draw"
      style={{ ["--d" as string]: `${delay}s`, ...(width ? { strokeWidth: width } : {}) }}
    />
  );
}
function Fill({
  d,
  color,
  delay = 0,
  dx = 5,
  dy = 4,
}: {
  d: string;
  color: string;
  delay?: number;
  dx?: number;
  dy?: number;
}) {
  return (
    <path
      d={d}
      fill={color}
      className="ya-fill"
      style={{ ["--d" as string]: `${delay}s` }}
      transform={`translate(${dx} ${dy})`}
    />
  );
}

const SUN = "M528 96 a32 32 0 1 0 64 0 a32 32 0 1 0 -64 0";
const BEAM = "M66 136 h270 v18 h-270 z";
const PHONE =
  "M106 318 h42 a10 10 0 0 1 10 10 v96 a10 10 0 0 1 -10 10 h-42 a10 10 0 0 1 -10 -10 v-96 a10 10 0 0 1 10 -10 z";
const SLAB_L = "M354 444 L390 302 L410 306 L376 444 z";
const SLAB_R = "M490 444 L454 302 L434 306 L468 444 z";
const CARGO = "M500 382 h84 v44 h-84 z";
const CAB = "M584 398 h34 l14 16 v12 h-48 z";

export function YardArt({ className = "" }: { className?: string }) {
  const ref = useRef<SVGSVGElement>(null);
  const [inView, setInView] = useState(false);
  useEffect(() => {
    const el = ref.current;
    if (!el || typeof IntersectionObserver === "undefined") return setInView(true);
    const io = new IntersectionObserver(
      ([e]) => {
        if (e.isIntersecting) {
          setInView(true);
          io.disconnect();
        }
      },
      { threshold: 0.3 },
    );
    io.observe(el);
    return () => io.disconnect();
  }, []);

  return (
    <svg
      ref={ref}
      viewBox="0 0 640 470"
      preserveAspectRatio="xMidYMax meet"
      className={`ya ${inView ? "is-in" : ""} ${className}`}
      aria-hidden="true"
      focusable="false"
    >
      <Fill d={SUN} color={C.saffron} delay={0.2} dx={6} dy={5} />
      <Fill d={BEAM} color={C.saffron} delay={0.25} />
      <Fill d={PHONE} color={C.sky} delay={0.6} />
      <Fill d={SLAB_L} color={C.sage} delay={0.45} />
      <Fill d={SLAB_R} color={C.blush} delay={0.5} />

      <Line d="M24 444 C120 438 220 448 320 442 S520 438 616 444" />
      <Line d="M36 444 l4 -8 M43 444 l-2 -7 M338 444 l3 -8 M345 444 l-3 -6" delay={0.9} />
      <Line d={SUN} delay={0.2} />
      <g className="ya-rays">
        <Line
          d="M604 96 h10 M591 65 l7 -7 M560 52 v-10 M529 65 l-7 -7 M516 96 h-10 M529 127 l-7 7 M560 140 v10 M591 127 l7 7"
          delay={0.4}
        />
      </g>
      <g className="ya-cloud">
        <Line
          d="M120 112 c-14 0 -20 -16 -6 -22 c2 -14 22 -16 28 -6 c8 -10 26 -4 24 10 c12 2 10 18 -2 18 z"
          delay={0.3}
        />
      </g>

      <Line d="M60 444 L80 150 M330 444 L310 150 M48 444 h24 M318 444 h24" delay={0.1} />
      <Line d={BEAM} delay={0.25} />
      <path
        d="M180 154 h34 v12 h-34 z"
        fill="#EDE6DA"
        className="ya-fill"
        style={{ ["--d" as string]: "0.3s" }}
      />
      <g className="ya-swing">
        <Line d="M197 166 V224 M197 224 L172 238 M197 224 L226 238" delay={0.5} />
        <Fill d="M166 240 h56 v42 h-56 z" color={C.terra} delay={0.55} dx={0} dy={0} />
        <Fill d="M222 240 l14 -12 v42 l-14 12 z" color={C.terraDark} delay={0.55} dx={0} dy={0} />
        <Line
          d="M166 240 h56 v42 h-56 z M166 240 l14 -12 h56 l-14 12 M222 240 l14 -12 v42 l-14 12"
          delay={0.55}
        />
        <Line d="M172 262 c10 -6 22 6 34 -2 s10 -4 14 -2" delay={1} width={1.6} />
      </g>

      <Line d={PHONE} delay={0.6} />
      <path
        d="M108 346 h14 v14 h-14 z M132 346 h14 v14 h-14 z M108 370 h14 v14 h-14 z M136 374 h5 v5 h-5 z M145 383 h5 v5 h-5 z M132 388 h5 v5 h-5 z"
        fill={C.ink}
        className="ya-fill"
        style={{ ["--d" as string]: "0.9s" }}
      />
      <g className="ya-bubble">
        <circle cx="166" cy="302" r="15" fill={C.sage} stroke="#EDE6DA" strokeWidth="2.4" />
        <path
          d="M159 302 l5 5 l9 -10"
          fill="none"
          stroke={C.ink}
          strokeWidth="2.6"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
      </g>

      <Line d="M372 444 L422 300 L472 444 M390 392 h64" delay={0.35} />
      <Line d={`${SLAB_L} ${SLAB_R}`} delay={0.45} />
      <Line
        d="M372 404 c6 -10 2 -20 10 -30 s6 -16 12 -24 M472 410 c-6 -10 -2 -22 -10 -30 s-4 -16 -10 -22"
        delay={1.05}
        width={1.6}
      />

      <g className="ya-truck">
        <Fill d={CARGO} color={C.blush} delay={0.7} />
        <Fill d={CAB} color={C.sky} delay={0.7} />
        <Line d={`${CARGO} ${CAB} M590 404 h22 l8 10 h-30 z M508 372 h70 v10 h-70 z`} delay={0.7} />
        <g className="ya-wheel">
          <Line d="M513 432 a11 11 0 1 0 22 0 a11 11 0 1 0 -22 0 M524 425 v14" delay={0.8} />
        </g>
        <g className="ya-wheel">
          <Line d="M599 432 a11 11 0 1 0 22 0 a11 11 0 1 0 -22 0 M610 425 v14" delay={0.8} />
        </g>
      </g>
    </svg>
  );
}
