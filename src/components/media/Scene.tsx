import { useId } from "react";

export type SceneVariant =
  | "hero"
  | "running"
  | "cycling"
  | "basketball"
  | "surfing"
  | "fitness"
  | "outdoor"
  | "cricket"
  | "football"
  | "group"
  | "apply"
  | "partner";

/* Brand colours used by the posters (mirrors the tokens in globals.css). */
const C = {
  cream: "#F7F1E8",
  paper: "#FFFCF7",
  sand: "#EDE3D5",
  forest: "#2D493C",
  forestDeep: "#223A2F",
  sage: "#81917D",
  terracotta: "#B85D3C",
  terracottaDeep: "#A64E30",
  amber: "#D88750",
  amberLight: "#F2B98A",
  ink: "#232B27",
} as const;

/** Every poster is drawn on this canvas; the focal subject is centred on (CX, CY). */
const WIDTH = 400;
const HEIGHT = 500;
const CX = 200;
const CY = 250;

/**
 * Trig results can differ in their last digits between the server's JS engine
 * and the browser's, which React reports as a hydration mismatch. Round every
 * computed coordinate so both sides render the same text.
 */
function round(value: number): number {
  return Math.round(value * 100) / 100;
}

/**
 * A closed, softly irregular ring around the canvas centre. Deterministic (no
 * randomness), so server and client render identical markup.
 */
function contourPath(radius: number, seed: number): string {
  const steps = 72;
  const points: string[] = [];
  for (let i = 0; i < steps; i += 1) {
    const angle = (i / steps) * Math.PI * 2;
    const wobble = 1 + 0.12 * Math.sin(3 * angle + seed) + 0.06 * Math.sin(5 * angle + seed * 2.1) + 0.03 * Math.sin(8 * angle + seed * 0.7);
    const r = radius * wobble;
    points.push(`${(CX + r * Math.cos(angle)).toFixed(1)} ${(CY + r * Math.sin(angle)).toFixed(1)}`);
  }
  return `M${points.join("L")}Z`;
}

/** A band of rolling water from the left to the right edge, filled down to the bottom. */
function wavePath(baseline: number, amplitude: number, phase: number): string {
  const period = 160;
  const start = -period * 2 + phase;
  const segments: string[] = [`M${start} ${baseline}`];
  for (let x = start, up = true; x < WIDTH + period; x += period / 2, up = !up) {
    const control = baseline + (up ? -amplitude : amplitude) * 2;
    segments.push(`Q${x + period / 4} ${control} ${x + period / 2} ${baseline}`);
  }
  segments.push(`V${HEIGHT + 10}H${start}Z`);
  return segments.join("");
}

function Running() {
  const lane = (inset: number) => ({
    x: 70 + inset,
    y: 175 + inset,
    width: 260 - inset * 2,
    height: 150 - inset * 2,
    rx: (150 - inset * 2) / 2,
  });
  return (
    <>
      <rect width={WIDTH} height={HEIGHT} fill="#F0D3B6" />
      <circle cx="318" cy="132" r="64" fill={C.amberLight} />
      <g transform={`rotate(-16 ${CX} ${CY})`}>
        <rect {...lane(0)} fill={C.terracotta} />
        <rect {...lane(10)} fill="#F0D3B6" />
        <rect {...lane(18)} fill={C.terracotta} />
        <rect {...lane(28)} fill="#F0D3B6" />
        <rect {...lane(36)} fill={C.terracotta} />
        <rect {...lane(46)} fill={C.sage} />
        <circle cx="97" cy="263" r="11" fill={C.forest} stroke={C.paper} strokeWidth="3" />
      </g>
      <path d="M-10 452c70-26 150-26 230-6s140 18 190-10v74H-10z" fill={C.forest} />
    </>
  );
}

function Cycling() {
  const spokes = Array.from({ length: 20 }, (_, i) => {
    const angle = (i / 20) * Math.PI * 2;
    return { x: round(CX + 84 * Math.cos(angle)), y: round(CY + 84 * Math.sin(angle)) };
  });
  return (
    <>
      <rect width={WIDTH} height={HEIGHT} fill="#DCE3D2" />
      <circle cx="286" cy="150" r="84" fill={C.terracotta} />
      <circle cx={CX} cy={CY} r="106" fill="none" stroke={C.forest} strokeWidth="16" />
      <circle cx={CX} cy={CY} r="84" fill="none" stroke={C.forest} strokeWidth="2.5" />
      <g stroke={C.forest} strokeWidth="2" strokeLinecap="round">
        {spokes.map((s, i) => (
          <line key={i} x1={CX} y1={CY} x2={s.x} y2={s.y} />
        ))}
      </g>
      <circle cx={CX} cy={CY} r="14" fill={C.terracotta} stroke={C.forest} strokeWidth="5" />
      <path d="M-10 366H410" stroke={C.forest} strokeWidth="3" strokeLinecap="round" />
      <path d="M-10 366v140H410V366" fill={C.sage} opacity="0.35" />
    </>
  );
}

function Fitness() {
  const bolts = [0, 90, 180, 270].map((deg) => {
    const angle = (deg * Math.PI) / 180;
    return { x: round(CX + 52 * Math.cos(angle)), y: round(CY + 52 * Math.sin(angle)) };
  });
  return (
    <>
      <rect width={WIDTH} height={HEIGHT} fill="#EBD2BB" />
      <circle cx={CX} cy={CY} r="160" fill={C.amberLight} opacity="0.55" />
      <circle cx={CX} cy={CY} r="108" fill={C.forest} />
      <circle cx={CX} cy={CY} r="94" fill="none" stroke={C.cream} strokeWidth="2" opacity="0.7" />
      <circle cx={CX} cy={CY} r="76" fill={C.terracotta} />
      <circle cx={CX} cy={CY} r="32" fill={C.sand} />
      <circle cx={CX} cy={CY} r="12" fill={C.forest} />
      {bolts.map((b, i) => (
        <circle key={i} cx={b.x} cy={b.y} r="5" fill={C.cream} />
      ))}
      <path d="M-10 470H410v40H-10z" fill={C.forest} opacity="0.85" />
    </>
  );
}

function Basketball() {
  return (
    <>
      <rect width={WIDTH} height={HEIGHT} fill={C.terracottaDeep} />
      <g fill="none" stroke={C.cream} strokeWidth="3" opacity="0.55">
        <circle cx={CX} cy="560" r="230" />
        <rect x="120" y="360" width="160" height="160" />
        <circle cx={CX} cy="360" r="50" />
      </g>
      <circle cx={CX} cy={CY} r="100" fill="#E9A36C" />
      <g fill="none" stroke={C.ink} strokeWidth="4.5" strokeLinecap="round">
        <circle cx={CX} cy={CY} r="100" />
        <path d={`M${CX} ${CY - 100}V${CY + 100}M${CX - 100} ${CY}H${CX + 100}`} />
        <path d={`M${CX - 66} ${CY - 76}Q${CX - 28} ${CY} ${CX - 66} ${CY + 76}`} />
        <path d={`M${CX + 66} ${CY - 76}Q${CX + 28} ${CY} ${CX + 66} ${CY + 76}`} />
      </g>
    </>
  );
}

function Surfing() {
  return (
    <>
      <rect width={WIDTH} height={HEIGHT} fill="#D3E2DA" />
      <circle cx="232" cy="212" r="94" fill={C.amberLight} />
      <path d={wavePath(292, 14, 0)} fill="#9BB9B1" />
      <path d={wavePath(330, 16, 70)} fill="#5F8A85" />
      <ellipse cx="146" cy="316" rx="48" ry="9" transform="rotate(-26 146 316)" fill={C.cream} stroke={C.forest} strokeWidth="3" />
      <path d={wavePath(376, 18, 20)} fill={C.forest} />
      <path d={wavePath(432, 14, 110)} fill={C.forestDeep} />
    </>
  );
}

function Outdoor() {
  const radii = [214, 184, 154, 126, 100, 76, 54, 34];
  return (
    <>
      <rect width={WIDTH} height={HEIGHT} fill="#D6DCC6" />
      {radii.map((r, i) => (
        <path
          key={r}
          d={contourPath(r, 0.8 + i * 0.35)}
          fill={i % 2 === 0 ? "#CDD5BB" : "#DCE1CD"}
          stroke={C.forest}
          strokeWidth={i === 0 || i === radii.length - 1 ? 2.4 : 1.6}
          opacity={0.95}
        />
      ))}
      <path d="M40 480C110 420 120 350 160 320s20-40 36-52" fill="none" stroke={C.cream} strokeWidth="4" strokeLinecap="round" strokeDasharray="1 11" />
      <path d={`M${CX} ${CY - 26}L${CX + 20} ${CY + 12}H${CX - 20}Z`} fill={C.terracotta} stroke={C.forestDeep} strokeWidth="3" strokeLinejoin="round" />
    </>
  );
}

function Cricket() {
  return (
    <>
      <rect width={WIDTH} height={HEIGHT} fill="#F0DBA8" />
      <circle cx={CX} cy={CY} r="178" fill="#7F9B6C" />
      <circle cx={CX} cy={CY} r="150" fill="none" stroke={C.cream} strokeWidth="3" strokeDasharray="2 9" strokeLinecap="round" />
      <circle cx={CX} cy={CY} r="104" fill="none" stroke="#6C8A5B" strokeWidth="2" />
      <g transform={`rotate(-12 ${CX} ${CY})`}>
        <rect x={CX - 28} y={CY - 104} width="56" height="208" rx="3" fill="#E9CFA2" />
        <path d={`M${CX - 36} ${CY - 82}H${CX + 36}M${CX - 36} ${CY + 82}H${CX + 36}`} stroke={C.paper} strokeWidth="2.5" />
        <g stroke={C.ink} strokeWidth="4" strokeLinecap="round">
          <path d={`M${CX - 10} ${CY - 96}v-12M${CX} ${CY - 96}v-12M${CX + 10} ${CY - 96}v-12`} />
          <path d={`M${CX - 10} ${CY + 96}v12M${CX} ${CY + 96}v12M${CX + 10} ${CY + 96}v12`} />
        </g>
        <circle cx={CX + 4} cy={CY - 30} r="10" fill={C.terracottaDeep} stroke={C.ink} strokeWidth="2.5" />
      </g>
    </>
  );
}

function Football() {
  const stripes = Array.from({ length: 8 }, (_, i) => i);
  return (
    <>
      <rect width={WIDTH} height={HEIGHT} fill="#5F8A55" />
      {stripes.map((i) => (
        <rect key={i} x={i * 50} y="0" width="50" height={HEIGHT} fill={i % 2 === 0 ? "#5F8A55" : "#6B9660"} />
      ))}
      <g fill="none" stroke={C.cream} strokeWidth="3.5" opacity="0.9">
        <path d={`M-10 ${CY}H410`} />
        <circle cx={CX} cy={CY} r="78" />
      </g>
      <ellipse cx={CX + 4} cy={CY + 34} rx="30" ry="6" fill={C.ink} opacity="0.2" />
      <circle cx={CX} cy={CY} r="30" fill={C.paper} stroke={C.ink} strokeWidth="3.5" />
      <path d={`M${CX} ${CY - 12}l11 8-4 13H${CX - 7}l-4-13z`} fill={C.ink} />
      <path d={`M${CX} ${CY - 12}v-14M${CX + 11} ${CY - 4}l13-5M${CX + 7} ${CY + 9}l8 12M${CX - 7} ${CY + 9}l-8 12M${CX - 11} ${CY - 4}l-13-5`} stroke={C.ink} strokeWidth="3" strokeLinecap="round" />
    </>
  );
}

/** Three overlapping circles: creator, brand and sport. The overlaps are the collaboration. */
function Hero({ uid }: { uid: string }) {
  // Kept within x 96-304 so it survives the narrow mobile crop of the tall hero tile.
  const a = { cx: 164, cy: 300, r: 68 };
  const b = { cx: 236, cy: 300, r: 68 };
  const c = { cx: 200, cy: 238, r: 68 };
  return (
    <>
      <defs>
        <clipPath id={`clip-a-${uid}`}>
          <circle {...a} />
        </clipPath>
        <clipPath id={`clip-b-${uid}`}>
          <circle {...b} />
        </clipPath>
        <clipPath id={`clip-c-${uid}`}>
          <circle {...c} />
        </clipPath>
      </defs>
      <rect width={WIDTH} height={HEIGHT} fill="#F2D6BA" />
      <circle cx={CX} cy="272" r="112" fill="none" stroke={C.forest} strokeWidth="1.5" opacity="0.3" />
      <circle cx={CX} cy="272" r="146" fill="none" stroke={C.forest} strokeWidth="1.5" opacity="0.2" />
      <circle cx={CX} cy="272" r="182" fill="none" stroke={C.forest} strokeWidth="1.5" opacity="0.12" />
      <circle {...a} fill={C.forest} />
      <circle {...b} fill={C.terracotta} />
      <circle {...c} fill={C.amber} />
      <g clipPath={`url(#clip-a-${uid})`}>
        <circle {...b} fill={C.cream} />
        <circle {...c} fill={C.cream} />
      </g>
      <g clipPath={`url(#clip-b-${uid})`}>
        <circle {...c} fill={C.cream} />
      </g>
      <g clipPath={`url(#clip-a-${uid})`}>
        <g clipPath={`url(#clip-b-${uid})`}>
          <circle {...c} fill={C.forestDeep} />
        </g>
      </g>
    </>
  );
}

/** A group of people as arches with round heads: the logo's own shapes. */
function Group() {
  const people = [
    { x: 36, top: 214, fill: C.forest, head: C.cream },
    { x: 118, top: 176, fill: C.sage, head: C.forest },
    { x: 200, top: 206, fill: C.terracotta, head: C.cream },
    { x: 282, top: 184, fill: C.amber, head: C.forest },
  ];
  const width = 80;
  return (
    <>
      <rect width={WIDTH} height={HEIGHT} fill="#F1CDA8" />
      <circle cx={CX} cy="168" r="96" fill={C.amberLight} />
      {people.map((p) => (
        <g key={p.x}>
          <path d={`M${p.x} ${HEIGHT + 10}V${p.top + width / 2}A${width / 2} ${width / 2} 0 0 1 ${p.x + width} ${p.top + width / 2}V${HEIGHT + 10}Z`} fill={p.fill} />
          <circle cx={p.x + width / 2} cy={p.top - 26} r="17" fill={p.head} />
        </g>
      ))}
    </>
  );
}

/** An open doorway (the logo's arch) with the sun behind it and a path leading in: an invitation. */
function Apply() {
  return (
    <>
      <rect width={WIDTH} height={HEIGHT} fill="#F0D3B6" />
      <circle cx={CX} cy="222" r="150" fill="none" stroke={C.forest} strokeWidth="1.5" opacity="0.18" />
      <circle cx={CX} cy="222" r="118" fill="none" stroke={C.forest} strokeWidth="1.5" opacity="0.28" />
      <circle cx={CX} cy="222" r="92" fill={C.terracotta} />
      <rect y="430" width={WIDTH} height="80" fill="#E3C6A3" />
      <path d="M110 430V340A90 90 0 0 1 290 340V430Z" fill={C.forest} />
      <path d="M160 430V382A40 40 0 0 1 240 382V430Z" fill={C.amberLight} />
      <path d="M160 430H240L300 510H100Z" fill={C.cream} opacity="0.85" />
      <path d="M200 440v54" stroke="#E3C6A3" strokeWidth="3" strokeLinecap="round" strokeDasharray="1 9" />
    </>
  );
}

/** A two-arch bridge between a creator and a brand, with the sun setting behind it. */
function Partner() {
  const water = "#9BB9B1";
  return (
    <>
      <rect width={WIDTH} height={HEIGHT} fill="#D3E2DA" />
      <circle cx={CX} cy="236" r="96" fill={C.amberLight} />
      <circle cx={CX} cy="236" r="130" fill="none" stroke={C.forest} strokeWidth="1.5" opacity="0.2" />
      <circle cx={CX} cy="236" r="166" fill="none" stroke={C.forest} strokeWidth="1.5" opacity="0.12" />
      <rect x="-10" y="428" width="420" height="82" fill="#5F8A85" />
      <path d="M-10 440H410M-10 462H410M-10 484H410" stroke={C.cream} strokeWidth="2" strokeDasharray="14 22" opacity="0.5" />
      <rect x="-10" y="326" width="420" height="104" fill={C.forest} />
      <path d="M30 430V382A60 60 0 0 1 150 382V430Z" fill={water} />
      <path d="M250 430V382A60 60 0 0 1 370 382V430Z" fill={water} />
      <rect x="-10" y="318" width="420" height="12" fill={C.forestDeep} />
      <path d="M44 318V274A26 26 0 0 1 96 274V318Z" fill={C.terracotta} />
      <circle cx="70" cy="222" r="20" fill={C.terracotta} />
      <path d="M304 318V266A26 26 0 0 1 356 266V318Z" fill={C.amber} />
      <circle cx="330" cy="214" r="20" fill={C.amber} />
      <path d="M112 306H288" stroke={C.cream} strokeWidth="3" strokeLinecap="round" strokeDasharray="1 11" opacity="0.9" />
    </>
  );
}

interface SceneProps {
  variant: SceneVariant;
  className?: string;
}

/**
 * Geometric poster that stands in for a photograph until a real one is
 * registered for the slot in `src/lib/photos.ts`. Each sport has its own
 * subject, built from the logo's arch and circle, centred so it survives the
 * 3:4 tiles, the 16:9 showcase crop and the wide closing image.
 */
export function Scene({ variant, className }: SceneProps) {
  const uid = useId().replace(/:/g, "");

  return (
    <svg
      className={className}
      viewBox={`0 0 ${WIDTH} ${HEIGHT}`}
      preserveAspectRatio="xMidYMid slice"
      aria-hidden="true"
      focusable="false"
      style={{ display: "block", width: "100%", height: "100%" }}
    >
      {variant === "running" && <Running />}
      {variant === "cycling" && <Cycling />}
      {variant === "fitness" && <Fitness />}
      {variant === "basketball" && <Basketball />}
      {variant === "surfing" && <Surfing />}
      {variant === "outdoor" && <Outdoor />}
      {variant === "cricket" && <Cricket />}
      {variant === "football" && <Football />}
      {variant === "hero" && <Hero uid={uid} />}
      {variant === "group" && <Group />}
      {variant === "apply" && <Apply />}
      {variant === "partner" && <Partner />}
    </svg>
  );
}
