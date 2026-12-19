import type { ReactNode } from "react";
import "./how.css";

/**
 * A product page's band under its opening: its own drawing beside the page in a nutshell (a
 * line, a sentence, three points). On the bone ground; drawing first on phones.
 */
export function DrawnBand({
  id,
  art,
  kicker,
  title,
  text,
  points,
}: {
  id: string;
  art: ReactNode;
  kicker: string;
  title: string;
  text: string;
  points: string[];
}) {
  return (
    <section className="x-band" aria-labelledby={id}>
      <div className="x-band__art">{art}</div>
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
