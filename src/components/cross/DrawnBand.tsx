import { FilmLoop } from "./FilmLoop";
import "./how.css";

/**
 * A product page's band under its opening: its own drawn film (public/film, made in
 * stonex-demo-video, src/Pages.tsx) beside the page in a nutshell: a line, a sentence, three
 * points, which say what the film shows. On the bone ground; film first on phones.
 */
export function DrawnBand({
  id,
  film,
  kicker,
  title,
  text,
  points,
}: {
  id: string;
  film: string;
  kicker: string;
  title: string;
  text: string;
  points: string[];
}) {
  return (
    <section className="x-band" aria-labelledby={id}>
      <div className="x-how__film" style={{ backgroundImage: `url(/film/${film}.jpg)` }}>
        <FilmLoop src={`/film/${film}.mp4`} />
      </div>
      <div className="x-band__copy">
        <p className="x-label x-how__kicker">{kicker}</p>
        <h2 id={id} className="x-how__title x-band__title">
          {title}
        </h2>
        <p className="x-band__text">{text}</p>
        <ul className="x-band__points">
          {points.map((p) => (
            <li key={p}>{p}</li>
          ))}
        </ul>
      </div>
    </section>
  );
}
