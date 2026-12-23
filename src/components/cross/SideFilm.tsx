"use client";

import { useState } from "react";
import { FilmLoop } from "./FilmLoop";

// PREVIEW ONLY: three candidates and a switch, for the owner to choose one. Once chosen, keep that
// file, drop the switch. Made in stonex-demo-video (src/Side.tsx).
const FILMS = [
  ["side-drawn", "1 Drawn"],
  ["side-slab", "2 Slab"],
  ["side-rack", "3 Stack"],
] as const;

export function SideFilm() {
  const [film, setFilm] = useState<string>(FILMS[0][0]);
  return (
    <div className="x-how__film">
      <div className="x-how__frame" style={{ backgroundImage: `url(/film/${film}.jpg)` }}>
        <FilmLoop key={film} src={`/film/${film}.mp4`} />
      </div>
      <div className="x-how__pick" role="group" aria-label="Choose a video to compare">
        {FILMS.map(([id, name]) => (
          <button key={id} type="button" aria-pressed={film === id} onClick={() => setFilm(id)}>
            {name}
          </button>
        ))}
      </div>
    </div>
  );
}
