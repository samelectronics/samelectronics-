// R47 (owner, several times: "the where-you-are part is still not nice; no icons, no shapes, no circle there"): the way back is plain, confident
// words. The pages you came through are soft and turn yellow under the mouse, a thin yellow slash stands between them, the page you are on is
// bold. Every page uses this one. Styles: styles/shop-top.css (.trl)
import React from 'react';
export type Step = [label: React.ReactNode, to?: string | ((e: React.MouseEvent) => void) | null];
export default function Trail({ steps, light, label = 'You are here' }: { steps: Step[]; light?: boolean; label?: string }) {
  return (
    <nav className={'trl' + (light ? ' light' : '') + (steps.length > 3 ? ' long' : '')} aria-label={label}><ol>
      {steps.map(([l, to], i) => <li key={i} style={{ ['--i' as string]: i } as React.CSSProperties}>{i ? <s aria-hidden="true">/</s> : null}{i === steps.length - 1 ? <span aria-current="page">{l}</span> : typeof to === 'string' ? <a href={to}>{l}</a> : to ? <button type="button" onClick={to}>{l}</button> : <span className="was">{l}</span>}</li>)}
    </ol></nav>
  );
}
