"use client";

import { useEffect, useRef, useState, type ReactNode } from "react";

/**
 * Flat line drawings that draw themselves in when they come into view (the style of StoneX's
 * sign-in): <Line> strokes draw in order of their delay, <Fill> colour follows a little offset.
 * The ink is --ya-ink (light on black by default; .ya--light for dark lines on a light ground).
 * Motion: contact.css (.ya-*); reduced motion shows the finished drawing. Colours: palette.ts.
 */

export function Line({
  d,
  delay = 0,
  width,
  className = "",
}: {
  d: string;
  delay?: number;
  width?: number;
  className?: string;
}) {
  return (
    <path
      d={d}
      pathLength={1}
      className={`ya-ink ya-draw ${className}`}
      style={{ ["--d" as string]: `${delay}s`, ...(width ? { strokeWidth: width } : {}) }}
    />
  );
}

export function Fill({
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

export function Drawn({
  viewBox,
  className = "",
  light = false,
  children,
}: {
  viewBox: string;
  className?: string;
  light?: boolean;
  children: ReactNode;
}) {
  const ref = useRef<SVGSVGElement>(null);
  const [inView, setInView] = useState(false);
  useEffect(() => {
    const el = ref.current;
    if (!el || typeof IntersectionObserver === "undefined") {
      setInView(true);
      return;
    }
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
      viewBox={viewBox}
      preserveAspectRatio="xMidYMax meet"
      className={`ya ${light ? "ya--light" : ""} ${inView ? "is-in" : ""} ${className}`}
      aria-hidden="true"
      focusable="false"
    >
      {children}
    </svg>
  );
}
