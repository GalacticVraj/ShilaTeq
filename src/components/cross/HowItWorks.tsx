import { FilmLoop } from "./FilmLoop";
import { PRODUCTS } from "./products";
import "./how.css";

const DOES = [
  "Stock, cutting, sales and payments in one place.",
  "Buyers see your real slab in a photo of their room.",
  "Buyers browse your stone and ask you for a quote.",
];

/**
 * Right after the opening: what ShilaTeq sells, each a door to its page, beside the life of a block
 * as one drawn shot (stonex-demo-video, src/Yard.tsx).
 */
export function HowItWorks() {
  return (
    <section id="products" className="x-how" aria-labelledby="x-how-title">
      <h2 id="x-how-title" className="x-how__title">
        Three products. One stone yard.
      </h2>
      <div className="x-how__film">
        <FilmLoop src="/film/yard-loop" />
      </div>
      <ul className="x-how__list">
        {PRODUCTS.map((p, i) => (
          <li key={p.href}>
            <a href={p.href} className="x-how__card">
              <span>
                <b className="x-how__step">{p.label}</b>
                <span className="x-how__text">{DOES[i]}</span>
              </span>
              <span className="x-how__go" aria-hidden="true">
                →
              </span>
            </a>
          </li>
        ))}
      </ul>
    </section>
  );
}
