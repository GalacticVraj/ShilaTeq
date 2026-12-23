import { FilmLoop } from "./FilmLoop";
import "./how.css";

/**
 * A product page's band under its opening: its own drawn film (public/film, made in
 * stonex-demo-video, src/Pages.tsx) beside a line and three
 * points. On the bone ground; film first on phones.
 */
export function DrawnBand({
  id,
  film,
  title,
  points,
}: {
  id: string;
  film: string;
  title: string;
  points: string[];
}) {
  return (
    <section className="x-band" aria-labelledby={id}>
      <div className="x-how__film" style={{ backgroundImage: `url(/film/${film}.jpg)` }}>
        <FilmLoop src={`/film/${film}.mp4`} />
      </div>
      <div className="x-band__copy">
        <h2 id={id} className="x-how__title x-band__title">
          {title}
        </h2>
        <ul className="x-band__points">
          {points.map((p) => (
            <li key={p}>{p}</li>
          ))}
        </ul>
      </div>
    </section>
  );
}
