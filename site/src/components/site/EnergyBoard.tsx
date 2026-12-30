'use client';
// One circuit drawing on the shared energy engine (lib/energy): the same hairline, pads and fading spark as every section
// edge. Use this for any circuit that is not a section gutter, never a CSS dash (owner H53, D1, D3: one kind everywhere).
import React, { useEffect, useRef } from 'react';
import { registerGutter, type EnergyTone } from '@/lib/energy';

export default function EnergyBoard({ w, h, paths, pads, joints = [], tone = 'dark', seed = 1, className }: { w: number; h: number; paths: string[]; pads: [number, number, number][]; joints?: [number, number][]; tone?: EnergyTone; seed?: number; className?: string }) {
  const ref = useRef<HTMLDivElement>(null);
  useEffect(() => { const host = ref.current; if (!host) return; return registerGutter({ host, side: 1, W: w, H: h, paths, pads, joints, tone, seed }); }, []); // eslint-disable-line react-hooks/exhaustive-deps -- a drawing never changes
  return <div ref={ref} className={className} aria-hidden="true" />;
}
