import { Drawn, Fill, Line } from "./Drawn";
import { PALETTE as C } from "./palette";

/**
 * One drawing for each product page (DrawnBand under its opening), in the line style of the
 * homepage's "How it works": the StoneX office, StoneVision's floor from a photo, the Showroom.
 */

const ground = "M10 214 C90 210 190 217 350 212";

export function ErpArt() {
  const screen = "M40 64 h170 v112 h-170 z";
  const base = "M24 176 h202 l-12 16 h-178 z";
  const bill = "M236 52 h76 l16 16 v124 h-92 z";
  return (
    <Drawn viewBox="4 22 352 198" light className="x-band__svg">
      <Fill d={screen} color="#FFFFFF" delay={0.1} dx={0} dy={0} />
      <Fill d={base} color={C.sky} delay={0.15} />
      <Fill d={bill} color="#FFFFFF" delay={0.45} dx={0} dy={0} />
      <Fill d="M236 52 h76 l16 16 v124 h-92 z" color={C.blush} delay={0.45} dx={6} dy={5} />
      <Line d={ground} />
      <Line d={`${screen} ${base}`} delay={0.1} />
      <Line d="M54 80 h56 M54 92 h34" delay={0.4} width={1.8} />
      <path d="M62 160 v-26 M86 160 v-44 M110 160 v-32 M134 160 v-56" className="x-band__bars" />
      <path d="M150 148 l14 -18 l14 8 l18 -28" className="x-band__trend" />
      <Line d={`${bill} M312 52 v16 h16`} delay={0.45} />
      <Line d="M250 90 h50 M250 104 h62 M250 118 h40 M250 150 h62" delay={0.7} width={1.8} />
      <text x="250" y="80" className="x-band__tag">
        GST
      </text>
      <path
        d="M252 162 h14 v14 h-14 z M270 162 h4 v4 h-4 z M276 170 h4 v4 h-4 z"
        fill={C.ink}
        className="ya-fill"
        style={{ ["--d" as string]: "0.9s" }}
      />
      <g className="ya-bob">
        <Fill
          d="M296 202 a20 6 0 1 0 40 0 a20 6 0 1 0 -40 0 z"
          color={C.saffron}
          delay={0.8}
          dx={0}
          dy={0}
        />
        <Fill
          d="M296 194 a20 6 0 1 0 40 0 a20 6 0 1 0 -40 0 z"
          color={C.saffron}
          delay={0.85}
          dx={0}
          dy={0}
        />
        <Line
          d="M296 202 a20 6 0 1 0 40 0 a20 6 0 1 0 -40 0 M296 194 a20 6 0 1 0 40 0 a20 6 0 1 0 -40 0"
          delay={0.8}
          width={2}
        />
      </g>
      <g className="ya-twinkle" style={{ ["--d" as string]: "0.6s" }}>
        <path d="M222 30 v12 M216 36 h12" className="ya-ink" stroke={C.terra} />
      </g>
    </Drawn>
  );
}

export function VisionArt() {
  const wall = "M96 44 h176 v92 h-176 z";
  const floor = "M96 136 h176 l64 66 h-304 z";
  return (
    <Drawn viewBox="4 6 352 214" light className="x-band__svg">
      <Fill d={wall} color="#FFFFFF" delay={0.1} dx={0} dy={0} />
      <Fill d={floor} color={C.blush} delay={0.6} dx={0} dy={0} />
      <Fill d="M120 60 h44 v40 h-44 z" color={C.sky} delay={0.3} />
      <Fill d="M206 104 h52 v32 h-52 z" color={C.sage} delay={0.35} />
      <Fill d="M14 140 h40 v52 h-40 z" color="#FFFFFF" delay={0.2} dx={0} dy={0} />
      <Line d={ground} />
      <Line d={`${wall} M96 136 L32 202 M272 136 L336 202`} delay={0.1} />
      <Line d="M120 60 h44 v40 h-44 z M142 60 v40 M120 80 h44" delay={0.3} />
      <Line d="M206 104 h52 v32 h-52 z M202 110 v26 M262 110 v26" delay={0.35} />
      {/* the slab laid as a book-matched pair: the veins mirror at the seam */}
      <Line
        d="M184 136 V202 M184 146 c-18 8 -34 26 -58 50 M184 146 c18 8 34 26 58 50 M184 170 c-10 4 -22 14 -34 26 M184 170 c10 4 22 14 34 26"
        delay={0.9}
        width={1.6}
      />
      <Line
        d="M14 140 h40 v52 h-40 z M20 152 c8 6 16 2 26 12 M22 176 c6 -2 14 4 24 0"
        delay={0.2}
      />
      <Line d="M60 166 h22 m-7 -6 l7 6 l-7 6" delay={0.5} />
      <g className="ya-bob">
        <Fill d="M286 20 h22 l6 -7 h14 l6 7 h10 v26 h-58 z" color={C.saffron} delay={0.4} />
        <Line
          d="M286 20 h22 l6 -7 h14 l6 7 h10 v26 h-58 z M308 33 a8 8 0 1 0 16 0 a8 8 0 1 0 -16 0"
          delay={0.4}
        />
      </g>
      <g className="ya-twinkle" style={{ ["--d" as string]: "1s" }}>
        <path d="M76 26 v12 M70 32 h12" className="ya-ink" stroke={C.sage} />
      </g>
    </Drawn>
  );
}

export function ShowroomArt() {
  const phone =
    "M128 14 h104 a12 12 0 0 1 12 12 v180 a12 12 0 0 1 -12 12 h-104 a12 12 0 0 1 -12 -12 v-180 a12 12 0 0 1 12 -12 z";
  const tiles: [number, number, string][] = [
    [134, 52, C.sage],
    [182, 52, C.blush],
    [134, 100, C.sky],
    [182, 100, C.saffron],
    [134, 148, C.terra],
    [182, 148, "#FFFFFF"],
  ];
  const bubble =
    "M262 66 h76 a10 10 0 0 1 10 10 v30 a10 10 0 0 1 -10 10 h-52 l-12 12 v-12 h-12 a10 10 0 0 1 -10 -10 v-30 a10 10 0 0 1 10 -10 z";
  return (
    <Drawn viewBox="4 8 352 214" light className="x-band__svg">
      <Fill d={phone} color="#FFFFFF" delay={0.1} dx={0} dy={0} />
      {tiles.map(([x, y, c], i) => (
        <Fill
          key={i}
          d={`M${x} ${y} h44 v42 h-44 z`}
          color={c}
          delay={0.35 + i * 0.06}
          dx={0}
          dy={0}
        />
      ))}
      <Fill d={bubble} color={C.sage} delay={0.8} />
      <Fill d="M60 56 a24 24 0 1 0 26 30 a18 18 0 1 1 -26 -30 z" color={C.saffron} delay={0.3} />
      <Fill
        d="M58 150 c-14 0 -24 10 -24 24 c0 18 24 36 24 36 s24 -18 24 -36 c0 -14 -10 -24 -24 -24 z"
        color={C.terra}
        delay={0.5}
      />
      <Line d={ground} />
      <Line d={phone} delay={0.1} />
      <Line d="M156 32 h48" delay={0.3} width={2} />
      <Line
        d={tiles.map(([x, y]) => `M${x} ${y} h44 v42 h-44 z`).join(" ")}
        delay={0.35}
        width={1.8}
      />
      <Line d={bubble} delay={0.8} />
      <text x="300" y="96" textAnchor="middle" className="x-band__tag">
        Quote?
      </text>
      <Line d="M60 56 a24 24 0 1 0 26 30 a18 18 0 1 1 -26 -30 z" delay={0.3} />
      <Line
        d="M58 150 c-14 0 -24 10 -24 24 c0 18 24 36 24 36 s24 -18 24 -36 c0 -14 -10 -24 -24 -24 z M50 174 a8 8 0 1 0 16 0 a8 8 0 1 0 -16 0"
        delay={0.5}
      />
      <g className="ya-bubble">
        <circle cx="330" cy="58" r="12" fill={C.sage} stroke={C.ink} strokeWidth="2.2" />
        <path
          d="M324 58 l4 4 l8 -9"
          fill="none"
          stroke={C.ink}
          strokeWidth="2.4"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
      </g>
      <g className="ya-twinkle" style={{ ["--d" as string]: "0.2s" }}>
        <path d="M96 40 v10 M91 45 h10" className="ya-ink" stroke={C.saffron} />
      </g>
      <g className="ya-twinkle" style={{ ["--d" as string]: "1.4s" }}>
        <path d="M30 100 v10 M25 105 h10" className="ya-ink" stroke={C.sky} />
      </g>
    </Drawn>
  );
}
