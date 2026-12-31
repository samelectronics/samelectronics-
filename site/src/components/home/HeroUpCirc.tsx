'use client';
import { useEffect, useMemo, useRef } from 'react';
import { registerGutter } from '@/lib/energy';

/* R32 · the upright hero's circuit board (owner: "the circuits look nothing like the laptop, the yellow area has none").
   Built from the laptop board itself (Hero.tsx svg + HeroEnergy paths): the same trace shapes, colours, pads and moving
   light, re-placed around the upright layout. Everything is drawn in screen pixels at the device number S (laptop size x S:
   tablet ~0.9, phone 0.8), so a 2px laptop trace is 1.8px / 1.6px, a 5px pad 4.5px / 4px, a 30px jog 27px / 24px.
   Placement rules (all measured live, so every language and screen fits):
   - side traces sit inside the text margin at the laptop's 27% / 45% of that margin (22 and 36 of its 80px);
   - the bus runs along the bottom of the hero above the brand strip, as on the laptop (graphite, since that is the yellow side);
   - the dark side's short traces sit left of the devices, above the yellow edge;
   - the yellow side carries the laptop's graphite traces: the right-edge group, the bottom stubs, a left-edge group. */
export type UpGeo = { TR: number; W: number; H: number; S: number; M: number; T0: number; TE: number; d1: number; d2: number; devL: number; z: number };

const LAPTOP_BUS = 'M0 810 H140 L170 780 H430 L460 810 H620 L650 780 H700';
const LAPTOP_BUS2 = 'M0 822 H136 L166 792 H300';

function mapPath(d: string, fx: (x: number) => number, fy: (y: number) => number) {
  // the laptop paths use M/H/V/L with absolute numbers only
  let cx = 0, cy = 0; const out: string[] = [];
  const tok = d.match(/[MLHV]|-?\d+(\.\d+)?/g) || []; let i = 0;
  while (i < tok.length) { const c = tok[i++];
    if (c === 'M' || c === 'L') { cx = +tok[i++]; cy = +tok[i++]; out.push(`${c}${r(fx(cx))} ${r(fy(cy))}`); }
    else if (c === 'H') { cx = +tok[i++]; out.push(`L${r(fx(cx))} ${r(fy(cy))}`); }
    else if (c === 'V') { cy = +tok[i++]; out.push(`L${r(fx(cx))} ${r(fy(cy))}`); } }
  return out.join(' ');
}
const r = (n: number) => Math.round(n * 10) / 10;

type Tr = { d: string; w: number; c?: string };
function build(g: UpGeo) {
  const { W, H, S: K, M, T0, TE, TR, d1, d2 } = g;
  const col = W - TR > 140 * K; // a free column right of the text (tablet): it carries the laptop's cluster, as on the laptop
  const a = 0.45 * M, b = 0.27 * M; // the laptop's 36 / 22 of its 80px margin
  const dark: Tr[] = [], yel: Tr[] = []; const padsD: [number, number, number][] = [], padsY: [number, number, number][] = [];
  const mir = (d: string) => mapPath(d, (x) => W - x, (y) => y);
  // 1 · side traces along the text (laptop: M36 78 V112 L22 126 V560 L36 574)
  const y0 = T0 - 40 * K, y1 = TE - 40 * K;
  const side = `M${r(a)} ${r(y0)} V${r(y0 + 34 * K)} L${r(b)} ${r(y0 + 48 * K)} V${r(y1)} L${r(a)} ${r(y1 + 14 * K)}`;
  dark.push({ d: side, w: 2 }); padsD.push([b, y0 + 48 * K, 5], [a, y1 + 14 * K, 5]);
  if (!col) { dark.push({ d: mir(side), w: 2 }); padsD.push([W - b, y0 + 48 * K, 5], [W - a, y1 + 14 * K, 5]); }
  // laptop M0 250 H18 L30 262 V440 (left) and M0 470 H12 V690 L30 708 V740 (right, mirrored)
  const ya = T0 + 0.22 * (TE - T0), yb = T0 + 0.5 * (TE - T0);
  dark.push({ d: `M0 ${r(ya)} H${r(0.22 * M)} L${r(0.37 * M)} ${r(ya + 12 * K)} V${r(ya + 178 * K)}`, w: 1.5 });
  padsD.push([0.37 * M, ya + 12 * K, 3.5], [0.37 * M, ya + 178 * K, 4]);
  if (!col) { dark.push({ d: mir(`M0 ${r(yb)} H${r(0.15 * M)} V${r(yb + 220 * K)} L${r(0.37 * M)} ${r(yb + 238 * K)} V${r(yb + 270 * K)}`), w: 1 });
    padsD.push([W - 0.37 * M, yb + 270 * K, 3.5]); }
  // the laptop's cluster right of the text (x 760-850, 40px past the text's 720), each trace anchored at its laptop height
  // along the text and drawn at x S
  if (col) {
    const cl: [string, number, [number, number, number][]][] = [
      ['M760 104 V150 L790 180 H820 L850 210 V260', 2, [[760, 104, 4], [790, 180, 3.5], [850, 260, 4]]],
      ['M790 300 H810 L830 280 V200', 1.5, [[830, 200, 4]]],
      ['M760 420 H780 L800 400 H820', 1, [[760, 420, 3.5]]],
      ['M760 600 H790 L810 580 H850', 2, [[760, 600, 5], [810, 580, 4]]],
      ['M760 640 V660 L780 680 H800', 2, [[800, 680, 4]]],
    ];
    const fxC = (x: number) => TR + (x - 720) * K;
    for (const [d, w, pads] of cl) {
      const y0l = +(d.match(/^M\d+ (\d+)/) || [0, 118])[1], Y0 = T0 + ((y0l - 118) * (TE - T0)) / 625, fyC = (y: number) => Y0 + (y - y0l) * K;
      dark.push({ d: mapPath(d, fxC, fyC), w }); pads.forEach(([x, y, rr]) => padsD.push([fxC(x), fyC(y), rr]));
    }
  }
  // 2 · the bus: on the laptop it runs along the bottom of the hero, just above the brand strip (y 810 of 860, jogs 30px).
  //     Upright, the bottom of the hero is the yellow side, so it is the graphite bus there, both halves, as on the laptop.
  const B = H - 50 * K, half = W / 2 - 30 * K;
  const fx = (x: number) => (x / 700) * half, fy = (y: number) => B + (y - 810) * K;
  const bus = mapPath(LAPTOP_BUS, fx, fy), bus2 = mapPath(LAPTOP_BUS2, fx, fy);
  yel.push({ d: bus, w: 2.5 }, { d: mir(bus), w: 2.5 }, { d: bus2, w: 1 }, { d: mir(bus2), w: 1 });
  for (const [x, y, rr] of [[170, 780, 4], [460, 810, 4], [700, 780, 5], [300, 792, 3]] as const) { padsY.push([fx(x), fy(y), rr], [W - fx(x), fy(y), rr]); }
  // 3 · short traces on the dark side, left of the devices, above the yellow edge (laptop M760 600 H790 L810 580 H850 + M760 640 V660 L780 680 H800)
  const yg = d2 - 130 * K;
  if (yg > TE + 40 * K) {
    dark.push({ d: `M0 ${r(yg)} H${r(30 * K)} L${r(50 * K)} ${r(yg - 20 * K)} H${r(90 * K)}`, w: 2 }, { d: `M${r(20 * K)} ${r(yg + 40 * K)} V${r(yg + 60 * K)} L${r(40 * K)} ${r(yg + 80 * K)} H${r(60 * K)}`, w: 2 });
    padsD.push([50 * K, yg - 20 * K, 4], [60 * K, yg + 80 * K, 4], [20 * K, yg + 40 * K, 3.5]);
  }
  // 4 · the yellow side: the laptop's right-edge group, a mirrored left-edge group and the bottom stubs
  const fxR = (x: number) => W - (1440 - x) * K;
  const yr = d1 + 110 * K, fyR = (y: number) => yr + (y - 120) * K;
  yel.push({ d: mapPath('M1440 120 H1340 L1300 160 H1236', fxR, fyR), w: 2.5 }, { d: mapPath('M1440 170 H1406 L1392 184', fxR, fyR), w: 2 },
    { d: mapPath('M1440 182 H1410 L1400 192', fxR, fyR), w: 1 }, { d: mapPath('M1440 100 H1340', fxR, fyR), w: 1 });
  padsY.push([fxR(1300), fyR(160), 4.5], [fxR(1392), fyR(184), 4], [fxR(1340), fyR(100), 3], [fxR(1236), fyR(160), 3.5]);
  const yr2 = yr + 280 * K;
  if (yr2 + 70 * K < H - 60 * K) { yel.push({ d: mapPath('M1440 400 H1416 L1400 416 V470', fxR, (y) => yr2 + (y - 400) * K), w: 2 }); padsY.push([fxR(1400), yr2 + 16 * K, 4]); }
  const yl = d2 + 70 * K;
  if (yl + 70 * K < H - 50 * K) {
    const fxL = (x: number) => (1440 - x) * K, fyL = (y: number) => yl + (y - 620) * K;
    yel.push({ d: mapPath('M1440 620 H1420 L1404 636 V700', fxL, fyL), w: 1.5 }); padsY.push([fxL(1404), fyL(636), 3.5]);
  }
  const fyB = (y: number) => H - (860 - y) * K;
  yel.push({ d: mapPath('M1440 770 H1380 L1360 790 V860', fxR, fyB), w: 4, c: 'rgba(26,27,29,.12)' });
  padsY.push([fxR(1360), fyB(790), 3.5]);
  return { dark, yel, padsD, padsY };
}

export default function HeroUpCirc({ g }: { g: UpGeo }) {
  const host = useRef<HTMLSpanElement>(null);
  const b = useMemo(() => build(g), [g]);
  const K = g.S;
  useEffect(() => {
    const h = host.current; if (!h) return;
    const dk = registerGutter({ host: h, side: 1, W: g.W, H: g.H, paths: b.dark.map((t) => t.d), pads: [], joints: [], tone: 'dark', seed: 3, bare: true, clip: [[0, 0], [g.W, 0], [g.W, g.d1], [0, g.d2]] });
    const yl = registerGutter({ host: h, side: 1, W: g.W, H: g.H, paths: b.yel.filter((t) => !t.c).map((t) => t.d), pads: [], joints: [], tone: 'yel', seed: 5, bare: true, clip: [[0, g.d2], [g.W, g.d1], [g.W, g.H], [0, g.H]] });
    return () => { dk(); yl(); };
  }, [b, g]);
  const clipD = `polygon(0 0, ${g.W}px 0, ${g.W}px ${g.d1}px, 0 ${g.d2}px)`, clipY = `polygon(0 ${g.d2}px, ${g.W}px ${g.d1}px, ${g.W}px ${g.H}px, 0 ${g.H}px)`;
  return (
    <div className="hero-up-circ" aria-hidden="true" style={{ position: 'absolute', left: 0, top: 0, width: g.W, height: g.H, zoom: 1 / g.z, pointerEvents: 'none' }}>
      <svg width={g.W} height={g.H} viewBox={`0 0 ${g.W} ${g.H}`} fill="none" strokeLinecap="round" strokeLinejoin="round" style={{ position: 'absolute', inset: 0, clipPath: clipD }}>
        <g stroke="rgba(247,192,50,.48)">{b.dark.map((t, i) => <path key={i} d={t.d} pathLength={1} className="hero-board-trace" strokeWidth={t.w * K} />)}</g>
        <g className="hero-board-pads" fill="#f7c032">{b.padsD.map(([x, y, rr], i) => <circle key={i} cx={r(x)} cy={r(y)} r={r(rr * K)} />)}</g>
      </svg>
      <svg width={g.W} height={g.H} viewBox={`0 0 ${g.W} ${g.H}`} fill="none" strokeLinecap="round" strokeLinejoin="round" style={{ position: 'absolute', inset: 0, clipPath: clipY }}>
        <g stroke="rgba(61,62,63,.26)">{b.yel.map((t, i) => <path key={i} d={t.d} pathLength={1} className="hero-board-trace" strokeWidth={t.w * K} stroke={t.c} />)}</g>
        <g className="hero-board-pads" fill="#26282b">{b.padsY.map(([x, y, rr], i) => <circle key={i} cx={r(x)} cy={r(y)} r={r(rr * K)} />)}</g>
      </svg>
      <span ref={host} style={{ position: 'absolute', left: 0, top: 0, width: g.W, height: g.H }} />
    </div>
  );
}
