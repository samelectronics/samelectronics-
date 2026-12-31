'use client';
// R42 H50 (owner: "make the circuits move as you scroll, so it feels like you're moving while the timeline stays: the circuits
// literally scroll, not their glow; they change direction, end here and there, and new ones start"). A tall board runs down
// each side of the pinned story: traces start on a pad, bend, run along the edge, end on a pad, and others begin further
// down. The whole board travels with the page's own scroll; a graphite pulse runs inside the traces on top of that.
import React, { useEffect, useRef } from 'react';

const TILE = 1600;
// one tile of the board, 84 units wide; nothing crosses the tile's ends, so it repeats without a seam
const P: string[] = [
  'M0 60 H34 L52 78 V250 L70 268 V420', 'M18 130 V330 L36 348 V470 L18 488 V640',
  'M0 700 H22 L40 718 V860 L66 886 V1010', 'M70 500 V610 L52 628 V760 L70 778 V830',
  'M0 1080 H48 L66 1098 V1250 L44 1272 V1400', 'M20 940 V1180 L36 1196 V1240', 'M0 1330 H14 L28 1344 V1500 L44 1516 H66',
];
const ends = (d: string) => { let x = 0, y = 0; const o: [number, number][] = []; for (const m of d.matchAll(/([MHVL])\s?([\d.]+)(?:\s([\d.]+))?/g)) { if (m[1] === 'H') x = +m[2]; else if (m[1] === 'V') y = +m[2]; else { x = +m[2]; y = +(m[3] || 0); } o.push([x, y]); } return [o[0], o[o.length - 1]].filter(([px]) => px > 0); };

export default function StoryCircuits() {
  const ref = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const el = ref.current, wrap = el?.closest('.st-pin-wrap') as HTMLElement | null; if (!el || !wrap) return; let raf = 0, near = false;
    if (matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    const boards = [...el.querySelectorAll<SVGElement>('svg')];
    const upd = () => { raf = 0; const y = scrollY; boards.forEach((b, i) => { const o = (((y + i * 520) % TILE) + TILE) % TILE; b.style.transform = `translate3d(0,${-o}px,0)`; }); };
    const on = () => { if (near && !raf) raf = requestAnimationFrame(upd); };
    const io = new IntersectionObserver(([e]) => { near = e.isIntersecting; el.classList.toggle('on', near); on(); }, { rootMargin: '10% 0px' }); io.observe(wrap);
    addEventListener('scroll', on, { passive: true });
    return () => { removeEventListener('scroll', on); io.disconnect(); cancelAnimationFrame(raf); };
  }, []);
  const board = (side: string) => (
    <span className={'stc2 ' + side}>
      <svg viewBox={`0 0 84 ${TILE * 2}`} width="84" height={TILE * 2}>
        {[0, 1].map((t) => <g key={t} transform={`translate(0 ${t * TILE})`}>
          {P.map((d, i) => <path key={'b' + i} d={d} className="b" />)}
          {P.map((d, i) => <path key={'f' + i} d={d} className="f" pathLength={100} style={{ ['--k' as string]: i } as React.CSSProperties} />)}
          {P.flatMap((d, i) => ends(d).map(([x, y], j) => <circle key={i + '-' + j} cx={x} cy={y} r="4.5" className="n" />))}
        </g>)}
      </svg>
    </span>
  );
  return <div ref={ref} className="st-circ2" aria-hidden="true">{board('l')}{board('r')}</div>;
}
