'use client';
// R25 #16 (owner: "crazier loaders"): the loaders' logo gets a live workshop around it. Six real part renders orbit the logo
// on two tilted 3D paths (passing behind and in front of it), a bright comet races round the progress ring throwing sparks,
// and at "All set" the parts fly into the logo, a yellow shockwave bursts out and the logo punches. GPU transforms only.
import React from 'react';

const A = ['solo-scr', 'solo-bat', 'solo-cam'], B = ['solo-flx', 'subsolo-p19', 'solo-bcv'];
export default function LoaderOrbit({ ready, ring }: { ready: boolean; ring: number }) {
  const v = (i: number) => ({ ['--i' as string]: i } as React.CSSProperties);
  return (
    <span className={'ldo' + (ready ? ' in' : '')} aria-hidden="true" style={{ ['--cr' as string]: ring + 'px' } as React.CSSProperties}>
      <span className="ldo-comet" />
      <span className="ldo-sparks">{Array.from({ length: 8 }, (_, i) => <i key={i} style={v(i)} />)}</span>
      <span className="ldo-ring r1">{A.map((p, i) => <i key={p} style={v(i)}><img src={'/assets/pose/' + p + '-240.webp'} alt="" width={240} height={240} decoding="async" /></i>)}</span>
      <span className="ldo-ring r2">{B.map((p, i) => <i key={p} style={v(i)}><img src={'/assets/pose/' + p + '-240.webp'} alt="" width={240} height={240} decoding="async" /></i>)}</span>
      <span className="ldo-wave" /><span className="ldo-wave w2" />
    </span>
  );
}
