// Finale. Owner (27 Oct): the ending rebuilt at higher quality, keeping the idea (current runs in, the emblem powers up):
// circuits from both edges run into a ring that draws itself around the logo exactly like the loading screen, the logo
// lights, the three promises light one after the other, then the line, the actions and the numbers. It flows straight
// into the footer (same graphite), so the page ends as one piece. Replays on every re-entry. Styles: src/styles/finale.css.
'use client';
import React from 'react';
import { type Vals, createDC } from '@/dc/runtime';
import Logic from './SEFinale.logic.js';

// R11 (owner): the traces run closer together into the ring
// owner (15 Nov): never three lines starting/ending together: each trace starts at its own pad, at its own distance
const LEFT = ['M96 158 H250 L282 136 H468 L522 170 H578', 'M18 214 H190 L214 200 H586', 'M164 266 H240 L272 290 H468 L522 230 H578']; /* R15 (owner: "the circuits must not lead to the inner yellow frame but to the first outer ring, stop there and shine slightly") */
const mirror = (d: string) => d.replace(/([MHL]) ?(\d+)/g, (m, c, x) => c + (1440 - Number(x)));
const RIGHT = LEFT.map(mirror);
const WORDS = ['QUALITY', 'WARRANTY', 'PRICE'];
const HEAD = ['A', 'phone', 'on', 'your', 'bench?', 'We', 'have', 'the', 'part.'];
const start = (d: string) => { const m = d.match(/^M(\d+) (\d+)/)!; return [Number(m[1]), Number(m[2])]; };

// owner (16 Nov): "cheap: logo circuits, random buttons, too yellow". Rebuilt as a bright product studio: the real 3D
// pallet from Home on a turntable under a soft spotlight, a carton and a single boxed part floating either side, one
// clear headline, three buttons of one family, the stats. Colour order: reviews (graphite) → finale (white) → footer.
// owner (18 Nov): "the page before the footer: the idea is better now but still not professional". A calm white closing
// spread (the colour order is reviews: graphite → finale: white → footer: graphite): the promise on the left with three
// promise cards, the teardown film on the right in a framed studio stage, and a stats band underneath.
const PROMISES: [string, string, string][] = [
  ['01', 'Quality', 'Every part is tested on a bench before it leaves the counter.'],
  ['02', 'Warranty', 'Each grade carries its own warranty, written on the invoice.'],
  ['03', 'Price', 'Fair retail prices, and trade prices for repair shops.'],
];
function render(v: Vals) {
  const head = (v.head || HEAD) as string[], cut = Math.max(1, head.findIndex((w) => /[?؟？]$/.test(w)) + 1);
  return (
    <section ref={v.secRef} id="finale" data-tone="dark" data-screen-label="Finale" className={'fnl' + (v.on ? ' fz-on' : '')}>
      {/* R40 H57 (owner: "it was supposed to feel like a real studio: an endless floor that goes into darkness with the wall too,
          almost like an infinite studio, lighting, shadows"): one seamless cyclorama. A big soft key light from the upper left
          opens the wall, the wall rolls into the floor without a line, both sink into the dark at the edges; the emblem really
          stands there: its contact shadow, its long cast shadow away from the light and its reflection in the floor. */}
      <span className="fnl-room" aria-hidden="true"><i className="wall" /><i className="cove" /><i className="pool" /><i className="key" /><i className="dark" /></span>
      <div className="fnl-hero" aria-hidden="true">
        <svg className="fnl-tr" viewBox="0 0 1440 400" preserveAspectRatio="xMidYMid meet">
          {[...LEFT, ...RIGHT].map((d, k) => { const [x, y] = start(d); return (<g key={k} style={{ ['--k' as string]: k % 3 } as React.CSSProperties}><path className="bg" d={d} transform="translate(0 30)" /><path className="run" d={d} pathLength={100} transform="translate(0 30)" /><circle cx={x} cy={y + 30} r="5" />{(() => { const m = d.match(/([\d.]+)$/); const ex = m ? Number(m[1]) : 0, ey = Number((d.match(/(\d+) H[\d.]+$/) || [])[1] || y); return <circle className="end" cx={ex} cy={ey + 30} r="3" />; })()}</g>); })}
        </svg>
        <span className="fnl-obj">
          <i className="cast" /><i className="touch" />
          <span className="refl"><img src="/assets/se-logo-metal-1024.webp" alt="" fetchPriority="low" decoding="async" /></span>
          <span className="coin"><img src="/assets/se-logo-metal-1024.webp" alt="" fetchPriority="low" decoding="async" /><i className="sweep" /><svg viewBox="0 0 200 200"><circle cx="100" cy="100" r="96" pathLength="100" /></svg></span>
        </span>
      </div>
      <div className="fnl-in">
        <span className="fnl-eb">{WORDS.map((w, i) => <React.Fragment key={w}>{i ? ' · ' : ''}{w}</React.Fragment>)}</span>
        <h2 className="fnl-h" data-no-i18n="">
          <span className="a">{head.slice(0, cut).map((w, i) => <React.Fragment key={i}><span style={{ ['--i' as string]: i } as React.CSSProperties}>{w}</span>{' '}</React.Fragment>)}</span>{' '}
          <span className="b">{head.slice(cut).map((w, i) => <React.Fragment key={i}><span style={{ ['--i' as string]: i + cut } as React.CSSProperties}>{w}</span>{' '}</React.Fragment>)}</span>
        </h2>
        <p className="fnl-p">Screens, batteries, flex cables and every small part, for every popular model. Tested, graded and ready at the counter in Deira, or shipped to your door.</p>
        <div className="fnl-acts">
          <a href="#offer" onClick={v.browse} className="sgb-b y">Browse all parts<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.4"><path d="M5 12h14M13 6l6 6-6 6" /></svg></a>
          <button type="button" className="sgb-b" onClick={() => window.dispatchEvent(new CustomEvent('se:chatwith'))}>Talk to us</button>
          <a href={v.dir} target="_blank" rel="noopener noreferrer" className="sgb-b">Visit Deira</a>
        </div>
        <div className="fnl-pro">{PROMISES.map(([n, t, d], i) => <span key={n} style={{ ['--i' as string]: i } as React.CSSProperties}><b>{t}</b><small>{d}</small></span>)}</div>
        <div className="fnl-st">
          <span><b><em data-fn="20">20</em>+</b><small>years in Deira</small></span>
          <span><b><em data-fn={v.nB}>{v.nB}</em></b><small>brands</small></span>
          <span><b><em data-fn={v.nM}>{v.nM}</em>+</b><small>phone models</small></span>
          <span><b><em data-fn={v.nP}>{Number(v.nP).toLocaleString('en-US')}</em>+</b><small>parts in stock</small></span>
        </div>
      </div>
    </section>
  );
}

const SEFinale = createDC('SE Finale', Logic, render);
export default SEFinale;
