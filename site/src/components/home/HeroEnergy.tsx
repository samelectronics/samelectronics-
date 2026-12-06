'use client';
import { useEffect, useRef } from 'react';
import { registerGutter } from '@/lib/energy';

const PATHS = [
  'M36 574 L22 560 V126 L36 112 V78',
  'M760 104 V150 L790 180 H820 L850 210 V260',
  'M0 250 H18 L30 262 V440',
  'M760 600 H790 L810 580 H850',
  'M0 810 H140 L170 780 H430 L460 810 H620 L650 780 H700',
  'M760 420 H780 L800 400 H820',
  'M0 470 H12 V690 L30 708 V740',
  'M0 822 H136 L166 792 H300',
  'M760 640 V660 L780 680 H800',
  'M790 300 H810 L830 280 V200',
  'M260 860 V836 L280 816',
  'M540 860 V840 L560 820 H600',
  'M820 60 H880 L910 30',
];
const CLIP: [number, number][] = [[0, 0], [1000, 0], [740, 860], [0, 860]];
const PATHS_R = [
  'M1440 120 H1340 L1300 160 H1236',
  'M1020 0 V98 L1048 126 H1240',
  'M1440 400 H1416 L1400 416 V470',
  'M1030 806 L1014 822 V860',
  'M1440 170 H1406 L1392 184',
  'M1440 182 H1410 L1400 192',
  'M1440 620 H1420 L1404 636 V700',
  'M1300 812 L1314 826 V860',
  'M1440 100 H1340',
  'M1440 770 H1380 L1360 790 V860',
];
const CLIP_R: [number, number][] = [[1000, 0], [1440, 0], [1440, 860], [740, 860]];

export default function HeroEnergy() {
  const host = useRef<HTMLSpanElement>(null);
  useEffect(() => {
    const h = host.current; if (!h) return;
    // owner (6 Dec): the currents run TOWARDS the circles, never away from them: every trace is turned so that its end is the end nearest a pad
    const pads = Array.from(document.querySelectorAll('#top .hero-board-pads circle')).map((c) => [parseFloat(c.getAttribute('cx') || '0'), parseFloat(c.getAttribute('cy') || '0')] as [number, number]);
    const aim = (d: string) => { if (!pads.length) return d; const n = (d.match(/-?\d+(\.\d+)?|[MHVL]/g) || []); const pts: [number, number][] = []; let x = 0, y = 0, c = '', i = 0; while (i < n.length) { if (/[MHVL]/.test(n[i])) c = n[i++]; if (c === 'M' || c === 'L') { x = +n[i++]; y = +n[i++]; } else if (c === 'H') x = +n[i++]; else if (c === 'V') y = +n[i++]; else { i++; continue; } pts.push([x, y]); }
      const dn = (q: [number, number]) => Math.min(...pads.map((p) => Math.hypot(p[0] - q[0], p[1] - q[1]))); if (pts.length < 2 || dn(pts[0]) >= dn(pts[pts.length - 1])) return d; return pts.reverse().map((q, k) => (k ? 'L' : 'M') + q[0] + ' ' + q[1]).join(' '); };
    const a = registerGutter({ host: h, side: 1, W: 1440, H: 860, paths: PATHS.map(aim), pads: [], joints: [], tone: 'dark', seed: 3, bare: true, serial: true, clip: CLIP });
    // the yellow side: a graphite pulse against the yellow board, played in its own order
    const b = registerGutter({ host: h, side: 1, W: 1440, H: 860, paths: PATHS_R.map(aim), pads: [], joints: [], tone: 'yel', seed: 5, bare: true, serial: true, clip: CLIP_R });
    return () => { a(); b(); };
  }, []);
  return <span ref={host} aria-hidden="true" style={{ position: 'absolute', left: 0, top: 0, width: 1440, height: 860, pointerEvents: 'none' }} />;
}
