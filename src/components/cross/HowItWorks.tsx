import { Drawn, Fill, Line } from "./Drawn";
import { FilmLoop } from "./FilmLoop";
import { PALETTE as C } from "./palette";
import "./how.css";

/**
 * "How it works", right after the opening: the life of a block in three drawn steps, each a door to
 * the product that does it. Every claim is a StoneX feature (QR tags and costs on arrival, slabs
 * with their own tags and sizes, StoneVision, the showroom link, dispatch with a gate pass).
 */

function Arrive() {
  const bed = "M24 150 h120 v16 h-120 z";
  const cab = "M144 132 h34 l14 18 v16 h-48 z";
  const phone =
    "M214 92 h34 a8 8 0 0 1 8 8 v62 a8 8 0 0 1 -8 8 h-34 a8 8 0 0 1 -8 -8 v-62 a8 8 0 0 1 8 -8 z";
  return (
    <Drawn viewBox="0 40 280 150" light className="x-how__art">
      <Fill d={bed} color={C.sky} delay={0.1} />
      <Fill d={cab} color={C.saffron} delay={0.15} />
      <Fill d={phone} color={C.sky} delay={0.5} />
      <Fill d="M44 112 h70 v38 h-70 z" color={C.terra} delay={0.3} dx={0} dy={0} />
      <Fill d="M114 112 l12 -10 v38 l-12 10 z" color={C.terraDark} delay={0.3} dx={0} dy={0} />
      <Line d="M8 178 C70 174 140 180 272 176" />
      <Line d={`${bed} ${cab} M150 138 h22 l9 12 h-31 z`} delay={0.1} />
      <Line
        d="M42 170 a10 10 0 1 0 20 0 a10 10 0 1 0 -20 0 M156 170 a10 10 0 1 0 20 0 a10 10 0 1 0 -20 0"
        delay={0.2}
      />
      <Line
        d="M44 112 h70 v38 h-70 z M44 112 l12 -10 h70 l-12 10 M114 112 l12 -10 v38 l-12 10"
        delay={0.3}
      />
      <path
        d="M62 120 h16 v16 h-16 z"
        fill={C.ink}
        className="ya-fill"
        style={{ ["--d" as string]: "0.6s" }}
      />
      <Line d={phone} delay={0.5} />
      <path
        d="M220 110 h10 v10 h-10 z M236 110 h10 v10 h-10 z M220 126 h10 v10 h-10 z M240 130 h4 v4 h-4 z"
        fill={C.ink}
        className="ya-fill"
        style={{ ["--d" as string]: "0.8s" }}
      />
      <path d="M206 128 L84 128" className="ya-beam" />
      <g className="ya-bubble">
        <circle cx="244" cy="78" r="13" fill={C.sage} stroke={C.ink} strokeWidth="2.2" />
        <path
          d="M238 78 l4 4 l8 -9"
          fill="none"
          stroke={C.ink}
          strokeWidth="2.4"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
      </g>
    </Drawn>
  );
}

function Cut() {
  return (
    <Drawn viewBox="0 38 280 150" light className="x-how__art">
      <Fill d="M24 104 h70 v66 h-70 z" color={C.terra} delay={0.2} dx={0} dy={0} />
      <Fill d="M94 104 l12 -10 v66 l-12 10 z" color={C.terraDark} delay={0.2} dx={0} dy={0} />
      <Fill d="M176 176 L206 96 L222 100 L194 176 z" color={C.sage} delay={0.5} />
      <Fill d="M262 176 L236 96 L222 100 L246 176 z" color={C.blush} delay={0.55} />
      <Fill d="M184 52 h76 v26 h-76 z" color={C.saffron} delay={0.9} />
      <Line d="M8 178 C70 174 140 180 272 176" />
      <Line
        d="M24 104 h70 v66 h-70 z M24 104 l12 -10 h70 l-12 10 M94 104 l12 -10 v66 l-12 10"
        delay={0.2}
      />
      <path d="M41 104 v66 M59 104 v66 M77 104 v66" className="ya-cut" />
      <Line d="M118 136 h36 m-9 -7 l9 7 l-9 7" delay={0.45} />
      <Line
        d="M180 176 L214 92 L248 176 M192 146 h44 M176 176 L206 96 L222 100 L194 176 z M262 176 L236 96 L222 100 L246 176 z"
        delay={0.5}
      />
      <Line d="M184 52 h76 v26 h-76 z" delay={0.9} />
      <text x="222" y="70" textAnchor="middle" className="x-how__count">
        +6 slabs
      </text>
    </Drawn>
  );
}

function Sell() {
  const phone =
    "M98 30 h84 a10 10 0 0 1 10 10 v128 a10 10 0 0 1 -10 10 h-84 a10 10 0 0 1 -10 -10 v-128 a10 10 0 0 1 10 -10 z";
  const floor = "M100 150 L140 104 L180 150 z";
  return (
    <Drawn viewBox="0 28 280 150" light className="x-how__art">
      <Fill d={phone} color="#FFFFFF" delay={0.1} dx={0} dy={0} />
      <Fill d={floor} color={C.blush} delay={0.45} dx={0} dy={0} />
      <Fill d="M36 96 a20 20 0 1 0 40 0 a20 20 0 1 0 -40 0" color={C.saffron} delay={0.6} />
      <Fill d="M210 136 h40 v26 h-40 z" color={C.sky} delay={0.75} />
      <Line d="M8 178 C70 174 140 180 272 176" />
      <Line d={phone} delay={0.1} />
      <Line
        d="M100 150 L140 104 L180 150 M120 127 L160 127 M110 139 L170 139 M140 104 L140 150"
        delay={0.45}
        width={1.8}
      />
      <Line d="M126 58 h28 M118 70 h44" delay={0.35} width={1.8} />
      <Line d="M36 96 a20 20 0 1 0 40 0 a20 20 0 1 0 -40 0" delay={0.6} />
      <text x="56" y="103" textAnchor="middle" className="x-how__rupee">
        ₹
      </text>
      <Line d="M210 136 h40 v26 h-40 z M250 144 h16 l8 9 v9 h-24 z" delay={0.75} />
      <Line
        d="M218 168 a7 7 0 1 0 14 0 a7 7 0 1 0 -14 0 M252 168 a7 7 0 1 0 14 0 a7 7 0 1 0 -14 0"
        delay={0.85}
      />
      <Line d="M202 144 h-12 M204 154 h-18" delay={1} className="ya-soft" />
    </Drawn>
  );
}

const STEPS = [
  {
    n: "01",
    art: <Arrive />,
    title: "A block arrives",
    text: "Scan it in and it gets a QR tag. It is in your stock, with its cost, the moment it lands.",
    href: "/stonex-erp",
    cta: "StoneX ERP",
  },
  {
    n: "02",
    art: <Cut />,
    title: "It is cut into slabs",
    text: "Every slab gets its own tag and size. Your stock and its value update on their own.",
    href: "/stonex-erp",
    cta: "StoneX ERP",
  },
  {
    n: "03",
    art: <Sell />,
    title: "Shown, sold, delivered",
    text: "Buyers see the slab on their own floor and order from your showroom link. The truck leaves with a gate pass.",
    href: "/stonevision",
    cta: "StoneVision",
  },
];

export function HowItWorks() {
  return (
    <section className="x-how" aria-labelledby="x-how-title">
      <div className="x-how__head">
        <p className="x-label x-how__kicker">How it works</p>
        <h2 id="x-how-title" className="x-how__title">
          From block to buyer&apos;s floor, in three steps.
        </h2>
      </div>
      {/* The three steps as one drawn shot (stonex-demo-video, src/Yard.tsx); the steps below say it. */}
      <div className="x-how__film">
        <FilmLoop src="/film/yard-loop.mp4" />
      </div>
      <ol className="x-how__list">
        {STEPS.map((s) => (
          <li key={s.n} className="x-how__card">
            {s.art}
            <p className="x-how__n">{s.n}</p>
            <h3 className="x-how__step">{s.title}</h3>
            <p className="x-how__text">{s.text}</p>
            <a href={s.href} className="x-how__link">
              {s.cta} <span aria-hidden="true">→</span>
            </a>
          </li>
        ))}
      </ol>
    </section>
  );
}
