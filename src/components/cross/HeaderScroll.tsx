"use client";

import { useEffect } from "react";

/**
 * The top bar's behaviour while scrolling (SiteHeader): clear over the opening, solid once the page
 * moves. It stays in view, so the way to the other pages is always there.
 */
export function HeaderScroll() {
  useEffect(() => {
    const bar = document.querySelector<HTMLElement>(".x-top");
    if (!bar) return;
    const up = document.querySelector<HTMLElement>(".x-up");
    let queued = false;
    const update = () => {
      queued = false;
      const y = window.scrollY;
      bar.toggleAttribute("data-solid", y > 24);
      up?.toggleAttribute("data-on", y > window.innerHeight);
    };
    const onScroll = () => {
      if (!queued) {
        queued = true;
        requestAnimationFrame(update);
      }
    };
    update();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);
  return null;
}
