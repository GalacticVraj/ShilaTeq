"use client";

import { useEffect, useRef } from "react";
import { FilmLoop } from "./FilmLoop";
import "./launch.css";

/**
 * The launch film, straight after the opening. The opening ends with the wordmark's
 * red dot grown over the whole screen, and the film's first and last frames are that
 * same red, so the dot turns into the film and the loop has no seam. Laptops get the
 * wide cut, upright screens the tall one. Whatever the film leaves of the screen takes
 * the colour the film has at that moment. Both are made in stonex-demo-video
 * (src/Loud.tsx, 120 bpm: two beats a second).
 */
// [until this second, the ground on screen]
const GROUNDS = [
  [0.5, "#ff5238"],
  [1, "#e6f078"],
  [1.5, "#3a3cff"],
  [2.43, "#ff9fd6"],
  [2.87, "#3a3cff"],
  [3.3, "#ff7a66"],
  [3.9, "#ff9fd6"],
  [5, "#e6f078"],
  [7.2, "#3a3cff"],
  [8.53, "#e6f078"],
  [10.2, "#ff9fd6"],
  [13.2, "linear-gradient(var(--split), #ff5238 50%, #ff9fd6 50%)"],
  [13.5, "#f3f6f2"],
  [14.25, "#ff9fd6"],
  [15, "#e6f078"],
  [16, "#3a3cff"],
  [Infinity, "#ff5238"],
] as const;

export function LaunchFilm() {
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const stage = ref.current;
    const v = stage?.querySelector("video");
    if (!stage || !v || !("requestVideoFrameCallback" in v)) return;
    let id = 0;
    const each = () => {
      stage.style.background = GROUNDS.find(([end]) => v.currentTime < end)![1];
      id = v.requestVideoFrameCallback(each);
    };
    id = v.requestVideoFrameCallback(each);
    return () => v.cancelVideoFrameCallback(id);
  }, []);

  return (
    <section className="l-film" aria-label="The ShilaTeq launch film">
      <div className="l-film__stage" ref={ref}>
        <div className="l-film__frame">
          <picture>
            <source media="(orientation: portrait)" srcSet="/film/launch-tall.jpg" />
            <img src="/film/launch-wide.jpg" alt="" loading="lazy" className="l-film__poster" />
          </picture>
          <FilmLoop src="/film/launch-wide.mp4" tall="/film/launch-tall.mp4" from={0.5} />
        </div>
      </div>
      <p className="sr-only">
        Stone. No two alike. Stone is heavy, your software isn’t. One block, six slabs. Tag it,
        price it, sell it, send it. Show it on their floor. One system, whole yard.
      </p>
    </section>
  );
}
