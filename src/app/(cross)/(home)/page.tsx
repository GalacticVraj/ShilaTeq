import type { CSSProperties } from "react";
import type { Metadata } from "next";
import { getImageProps } from "next/image";
import { Contact, waLink } from "@/components/cross/Contact";
import { FilmLoop } from "@/components/cross/FilmLoop";
import { FilmScenes } from "@/components/cross/FilmScenes";
import { HowItWorks } from "@/components/cross/HowItWorks";
import { LegalLinks } from "@/components/cross/LegalLinks";
import { SiteHeader } from "@/components/cross/SiteHeader";
import "./chapters.css";
import "./intro.css";

/**
 * "Chapters": a cinematic, scroll-told homepage.
 *   Intro            first entry only (~2.8 s, intro.css), "the mark": the red dot
 *                    becomes a cut, a small slab of real Statuarietto opens from it
 *                    like a book and closes, and the dot is ShilaTeq's.
 *   Opening (marble) the promise and the call on the real stone, over the film,
 *                    shown whole at its own 2.78:1 and played whole, still
 *                    stretches tightened.
 *   Products (bone)  the three products, each a door to its page.
 *   StoneX (bone)    the real inventory screen, whole.
 *   StoneVision      (deep green) a real slab and its book-matched twin lie down
 *                    as a floor.
 *   Showroom         (signal) the yard's stone as a standing installation.
 *   End (black)      Book a demo.
 * Motion is CSS scroll-driven (never hijacked); without support or with reduced
 * motion every chapter is a calm, static composition. The film is a cut of the
 * original without its client-dashboard seconds (see FilmScenes).
 */

export const metadata: Metadata = {
  title: "ShilaTeq — ERP and StoneVision for stone and tile businesses",
  alternates: { canonical: "/" },
};

// Book a demo opens a WhatsApp chat (what yard owners use); the Contact card keeps email
const DEMO = waLink("Hi ShilaTeq, I'd like a demo of StoneX for my yard.");

// The real StoneX inventory screen (fictional "Demo Stone Yard").
const SHOT = { src: "/product/stonex/inventory-demo.png", w: 2880, h: 1716 };

/* First entry, once per tab session: decided before the first paint, so the
   intro never flashes in late. Skipped with reduced motion, Save-Data, a deep
   link or a repeat visit. Any key, tap, wheel or scroll ends it at once; it
   ends itself when its last animation does (timed from the first paint, not from
   this script), with a 6 s safety net, and then leaves the page entirely ("off":
   no layout, no 3D layers). The page under it is live throughout. */
const INTRO_SCRIPT = `(function(){var d=document.documentElement,n=navigator.connection;
if(location.hash||matchMedia("(prefers-reduced-motion: reduce)").matches||(n&&n.saveData))return;
try{if(sessionStorage.getItem("st-intro"))return;sessionStorage.setItem("st-intro","1")}catch(e){}
d.dataset.intro="play";var t=["keydown","pointerdown","wheel","touchstart","scroll"];
function end(){if(d.dataset.intro!=="play")return;d.dataset.intro="done";t.forEach(function(e){removeEventListener(e,end,true)});
setTimeout(function(){d.dataset.intro="off"},300)}
t.forEach(function(e){addEventListener(e,end,{capture:true,passive:true})});
addEventListener("animationend",function(e){if(e.animationName==="c-intro-out")end()});setTimeout(end,6000)})()`;

// The opening's stone: a real Statuarietto close-up (2400 × 2214).
const STONE = { w: 2400, h: 2214 };

const STONES = [
  ["calacatta-gold", "Calacatta Gold"],
  ["black-galaxy", "Black Galaxy"],
  ["azul-macaubas", "Azul Macaubas"],
  ["statuarietto", "Statuarietto"],
  ["rockville-white", "Rockville White"],
  ["tan-brown", "Tan Brown"],
] as const;

function Wordmark() {
  return (
    <span aria-hidden="true">
      Sh
      <span className="x-wordmark__i">
        ı<span className="x-wordmark__dot" />
      </span>
      laTeq
    </span>
  );
}

export default function ChaptersPrototype() {
  // The film's first frame, under it until it plays.
  const { props: poster } = getImageProps({
    src: "/film/stone-film-poster.jpg",
    width: 1920,
    height: 1080,
    alt: "",
    sizes: "100vw",
    fetchPriority: "high",
    loading: "eager",
  });
  // The intro's marble: the hero's own Statuarietto, as a CSS image-set from the
  // optimiser's 1x / 2x files (2x is the file the hero itself uses).
  const marble = `image-set(${getImageProps({
    src: "/stone/statuarietto.jpg",
    width: 960,
    height: 886,
    alt: "",
  })
    .props.srcSet!.split(", ")
    .map((s) => {
      const [url, density] = s.split(" ");
      return `url("${url}") ${density}`;
    })
    .join(", ")})`;
  // The opening's stone: the real Statuarietto close-up, the ground of the hero. A
  // 1 KB preview of the same photo shows until it arrives.
  const { props: stone } = getImageProps({
    src: "/stone/statuarietto.jpg",
    width: STONE.w,
    height: STONE.h,
    alt: "",
    sizes: "(min-width: 64rem) 100vw, 150vw",
    loading: "eager",
    fetchPriority: "high",
  });
  const { props: screen } = getImageProps({
    src: SHOT.src,
    width: SHOT.w,
    height: SHOT.h,
    alt: "",
    sizes: "(min-width: 80rem) 76rem, 95vw",
  });
  const { props: slab } = getImageProps({
    src: "/stone/statuarietto-slab.jpg",
    width: 1240,
    height: 2214,
    alt: "",
    sizes: "(min-width: 40rem) 55vw, 95vw",
  });

  return (
    <div className="c-page">
      {/* First entry (about 2.8 s), "the mark" (intro.css): the red dot becomes a
          cut; a small slab of real Statuarietto opens from it like a book and
          closes again; the dot is ShilaTeq's, and the wordmark glides to the top
          bar as the site fades in. Decorative and see-through to the pointer. */}
      <script dangerouslySetInnerHTML={{ __html: INTRO_SCRIPT }} />
      <div className="c-intro" aria-hidden="true" style={{ "--marble": marble } as CSSProperties}>
        <span className="ci-bg" />
        <div className="ci-book">
          <span className="ci-leaf ci-leaf--l">
            <span />
          </span>
          <span className="ci-leaf ci-leaf--r">
            <span />
          </span>
        </div>
        <span className="ci-dot" />
        <p className="c-intro__mark x-wordmark">
          <Wordmark />
        </p>
      </div>

      {/* The site's bar. Its Book a demo is the opening's own, one red button in view. */}
      <SiteHeader here="/" demo={DEMO} />

      <main id="main">
        {/* ---------- Opening: the promise, the call, the film ---------- */}
        <section className="c-open" aria-labelledby="c-title">
          <div className="c-open__stage">
            <FilmScenes className="c-hero on-light">
              {/* The hero stands on the real marble (the intro's stone, lightened). */}
              <div className="c-hero__ground" aria-hidden="true">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img {...stone} alt="" />
              </div>
              <h1 id="c-title" className="c-hero__title">
                <span className="x-line">
                  <span style={{ "--i": 2 } as CSSProperties}>
                    <span className="c-hero__stone">Stone,</span>{" "}
                    <span className="c-hero__smart">
                      <span>intelligently</span> <span>managed.</span>
                    </span>
                  </span>
                </span>
              </h1>

              <div className="c-hero__actions">
                <p className="c-hero__pitch">
                  <strong>ERP + visualisation,</strong> built for natural stone.
                </p>
                <div className="c-hero__ctas">
                  <a href={DEMO} className="x-btn x-btn--signal c-hero__cta">
                    Book a demo <span aria-hidden="true">→</span>
                  </a>
                  <a href="#products" className="x-link-cut">
                    See products <span aria-hidden="true">↓</span>
                  </a>
                </div>
              </div>

              <figure className="c-hero__film">
                <div className="c-film__open">
                  <div className="c-film">
                    {/* The hero's marble, continued under the film (placed by FilmScenes). */}
                    <span className="c-film__stone" aria-hidden="true">
                      {/* eslint-disable-next-line @next/next/no-img-element */}
                      <img {...stone} alt="" />
                    </span>
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img {...poster} alt="" className="f-film__media" />
                    {/* The film without the original's client-dashboard seconds (FilmScenes). */}
                    <FilmLoop src="/film/stone-film" />
                    <span className="c-film__cut" aria-hidden="true" />
                  </div>
                </div>
                <figcaption className="sr-only">
                  ShilaTeq’s film: every slab has a story. A marble block is cut into slabs, a slab
                  becomes its record, and the slabs come together as ShilaTeq.
                </figcaption>
              </figure>

              <ol className="c-scenes x-label" aria-label="In the film">
                <li data-for="block">
                  <span>01</span> Block
                </li>
                <li data-for="slabs">
                  <span>02</span> Slabs
                </li>
                <li data-for="record">
                  <span>03</span> Record
                </li>
              </ol>
            </FilmScenes>
          </div>
        </section>

        {/* ---------- The three products ---------- */}
        <HowItWorks />

        {/* ---------- StoneX: the real screen ---------- */}
        <section id="stonex" className="c-x on-light" aria-labelledby="c-x-title">
          <div className="c-x__open">
            <h2 id="c-x-title" className="c-x__title x-display">
              StoneX <span>ERP</span>
            </h2>
            <p className="c-x__sub">Your yard, on one screen.</p>
            <a href="/stonex-erp" className="x-btn c-more">
              Open StoneX ERP <span aria-hidden="true">→</span>
            </a>
          </div>

          <a href="/stonex-erp" className="c-x__shot" aria-label="StoneX ERP: the stock screen">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img {...screen} alt="StoneX inventory screen for a fictional demo yard." />
          </a>
        </section>

        {/* ---------- StoneVision: the slab and its twin lie down as a floor ---------- */}
        <section id="stonevision" className="c-v" aria-labelledby="c-v-title">
          <div className="c-v__stage">
            <div className="c-v__room" aria-hidden="true">
              <span className="c-v__window" />
              <span className="c-v__shadow" />
              <div className="c-v__floor">
                <div className="c-v__slab c-v__slab--a">
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img {...slab} alt="" />
                </div>
                <div className="c-v__slab c-v__slab--b">
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img {...slab} alt="" />
                </div>
                <span className="c-v__lightbox">
                  <span className="c-v__light" />
                </span>
              </div>
            </div>
            <h2 id="c-v-title" className="c-v__title x-display">
              StoneVision
            </h2>
            <div className="c-v__copy">
              <p className="c-v__line">Your real slab, on their floor.</p>
              <a href="/stonevision" className="x-btn c-more">
                Open StoneVision <span aria-hidden="true">→</span>
              </a>
            </div>
          </div>
        </section>

        {/* ---------- Showroom: the yard's stone, standing ---------- */}
        <section id="showroom" className="c-s on-light" aria-labelledby="c-s-title">
          <div className="c-s__head">
            <h2 id="c-s-title" className="c-s__title x-display">
              Showroom
            </h2>
            <p className="c-s__line">Your available stone, online.</p>
            <a href="/showroom" className="x-btn c-more">
              Open the Showroom <span aria-hidden="true">→</span>
            </a>
          </div>
          <div className="c-s__hall">
            <ul className="c-s__rack" aria-label="Stone in the showroom (sample photographs)">
              {STONES.map(([file, name], i) => {
                // The slab's own tall crop (9:17): a wide photo sized by the slab's width came out blurry.
                const { props: img } = getImageProps({
                  src: `/stone/rack/${file}.jpg`,
                  width: 640,
                  height: 1210,
                  alt: "",
                  sizes: "(min-width: 40rem) 18vw, 40vw",
                });
                return (
                  <li key={file} className="c-slab" style={{ "--n": i } as CSSProperties}>
                    <span className="c-slab__name x-label">{name}</span>
                    <span className="c-slab__face">
                      {/* eslint-disable-next-line @next/next/no-img-element */}
                      <img {...img} alt="" className="c-slab__img" />
                      <span className="c-slab__edge" aria-hidden="true" />
                      <span className="c-slab__shadow" aria-hidden="true" />
                    </span>
                  </li>
                );
              })}
            </ul>
          </div>
        </section>

        {/* ---------- End ---------- */}
        <section className="c-end" aria-labelledby="c-end-title">
          <h2 id="c-end-title" className="c-end__title x-display">
            <a href={DEMO}>
              Book a demo <span aria-hidden="true">→</span>
            </a>
          </h2>
          <Contact here="/" />
          <footer className="c-foot x-label">
            <span className="x-wordmark c-foot__mark">
              <Wordmark />
              <span className="sr-only">ShilaTeq</span>
            </span>
            <span>Screens: fictional demo yard</span>
            <LegalLinks />
            <span>© 2026 ShilaTeq</span>
          </footer>
        </section>
      </main>
    </div>
  );
}
