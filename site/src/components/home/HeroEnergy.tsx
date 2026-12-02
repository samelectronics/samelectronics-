'use client';
// The hero's moving energy: the same comet as every section gutter (lib/energy), drawn on one canvas over the hero board, the
// seven traces of the dark side played one after the other (no collisions, same speed, no white core). The board's static
// traces stay in the SVG underneath.
import { useEffect, useRef } from 'react';
import { registerGutter } from '@/lib/energy';

const PATHS = ['M36 78 V112 L22 126 V560 L36 574', 'M760 104 V150 L790 180 H820 L850 210 V260', 'M0 250 H18 L30 262 V440', 'M760 600 H790 L810 580 H850', 'M0 810 H140 L170 780 H430 L460 810 H620 L650 780 H700', 'M760 640 V660 L780 680 H800', 'M0 470 H12 V690 L30 708 V740'];
const CLIP: [number, number][] = [[0, 0], [1000, 0], [740, 860], [0, 860]];
const PATHS_R = ['M1440 120 H1340 L1300 160 H1236', 'M1020 0 V98 L1048 126 H1240', 'M1440 400 H1416 L1400 416 V470', 'M1030 806 L1014 822 V860', 'M1440 170 H1406 L1392 184', 'M1300 812 L1314 826 V860'];
const CLIP_R: [number, number][] = [[1000, 0], [1440, 0], [1440, 860], [740, 860]];

export default function HeroEnergy() {
  const host = useRef<HTMLSpanElement>(null);
  useEffect(() => {
    const h = host.current; if (!h) return;
    const a = registerGutter({ host: h, side: 1, W: 1440, H: 860, paths: PATHS, pads: [], joints: [], tone: 'dark', seed: 3, bare: true, serial: true, clip: CLIP });
    // the yellow side: a graphite pulse against the yellow board, played in its own order
    const b = registerGutter({ host: h, side: 1, W: 1440, H: 860, paths: PATHS_R, pads: [], joints: [], tone: 'yel', seed: 5, bare: true, serial: true, clip: CLIP_R });
    return () => { a(); b(); };
  }, []);
  return <span ref={host} aria-hidden="true" style={{ position: 'absolute', left: 0, top: 0, width: 1440, height: 860, pointerEvents: 'none' }} />;
}
