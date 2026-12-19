"use client";

import { useEffect, useState } from "react";

/**
 * The homepage's chapter guide on wide screens: 01 StoneX ERP, 02 StoneVision, 03 Showroom at the
 * right edge, the one you're in lit. It shows only while a chapter fills the middle of the screen,
 * and a click jumps there. Styles: site-header.css (.x-rail).
 */
const CHAPTERS = [
  { id: "stonex", label: "StoneX ERP" },
  { id: "stonevision", label: "StoneVision" },
  { id: "showroom", label: "Showroom" },
];

export function ChapterRail() {
  const [active, setActive] = useState<string | null>(null);
  useEffect(() => {
    if (typeof IntersectionObserver === "undefined") return;
    const seen = new Map<string, boolean>();
    const io = new IntersectionObserver(
      (entries) => {
        entries.forEach((e) => seen.set(e.target.id, e.isIntersecting));
        setActive(CHAPTERS.find((c) => seen.get(c.id))?.id ?? null);
      },
      { rootMargin: "-45% 0px -45% 0px" },
    );
    CHAPTERS.forEach((c) => {
      const el = document.getElementById(c.id);
      if (el) io.observe(el);
    });
    return () => io.disconnect();
  }, []);

  return (
    <nav aria-label="Chapters" className={`x-rail ${active ? "is-on" : ""}`}>
      <ol>
        {CHAPTERS.map((c, i) => (
          <li key={c.id}>
            <a href={`#${c.id}`} aria-current={active === c.id ? "true" : undefined}>
              <span className="x-rail__n">0{i + 1}</span>
              <span className="x-rail__label">{c.label}</span>
            </a>
          </li>
        ))}
      </ol>
    </nav>
  );
}
