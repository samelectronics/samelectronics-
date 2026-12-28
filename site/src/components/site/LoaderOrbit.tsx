'use client';
// R25 #16 / R29 (owner: "crazier loaders", then "never use parts there"): light only around the logo: LED tick ring with a
// chase, counter-turning arcs, breathing halo, comet + sparks on the progress ring, shockwave + logo punch at "All set".
import React from 'react';

export default function LoaderOrbit({ ready, ring }: { ready: boolean; ring: number }) {
  const v = (i: number) => ({ ['--i' as string]: i } as React.CSSProperties);
  return (
    <span className={'ldo' + (ready ? ' in' : '')} aria-hidden="true" style={{ ['--cr' as string]: ring + 'px' } as React.CSSProperties}>
      {/* R29 (owner: "never use parts in the loader, they look thrown there"): no parts at all. The motion is pure light:
          a ring of 72 LED ticks with a bright chase running round it, a counter-turning glowing arc, a breathing halo,
          the comet with its sparks, and the shockwave at "All set". */}
      <span className="ldo-halo" />
      {/* R33 G3 (owner: "that weird ring of different lines around the logo looks cheap and messy"): the LED tick ring and the
          counter-turning arcs are gone; only the progress ring, its comet and the soft halo remain */}
      <span className="ldo-comet" />
      <span className="ldo-sparks">{Array.from({ length: 8 }, (_, i) => <i key={i} style={v(i)} />)}</span>
      <span className="ldo-wave" /><span className="ldo-wave w2" />
    </span>
  );
}
