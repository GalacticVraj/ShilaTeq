"use client";

import { useEffect } from "react";

/**
 * The top bar's behaviour while scrolling (SiteHeader): clear over the opening, solid once the page
 * moves, out of the way while you read down through the scenes, back the moment you scroll up.
 * Never hidden near the top or while something in it has focus.
 */
export function HeaderScroll() {
  useEffect(() => {
    const bar = document.querySelector<HTMLElement>(".x-top");
    if (!bar) return;
    const up = document.querySelector<HTMLElement>(".x-up");
    let last = window.scrollY;
    let queued = false;
    const update = () => {
      queued = false;
      const y = window.scrollY;
      bar.toggleAttribute("data-solid", y > 24);
      up?.toggleAttribute("data-on", y > window.innerHeight);
      if (y < 160 || y < last - 4 || bar.matches(":focus-within"))
        bar.removeAttribute("data-hidden");
      else if (y > last + 4) bar.setAttribute("data-hidden", "");
      last = y;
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
