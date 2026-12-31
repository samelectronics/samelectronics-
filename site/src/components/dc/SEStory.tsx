// Our story & branches (Issue 10): rebuilt 13 Oct 2026. Styles in src/styles/story.css.
'use client';

import React from 'react';
import StoryCircuits from '@/components/home/StoryCircuits';
import { type Vals, createDC } from '@/dc/runtime';
import Logic, { CX } from './SEStory.logic.js';
import BrandLogo from '@/components/site/BrandLogo';

const ARROW = (
  <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.4">
    <path d="M7 17L17 7M9 7h8v8" />
  </svg>
);

/** Brand-styled Deira map: graphite ground, fog streets, the creek, a yellow pin with a soft pulse. Static until clicked. */
export function MapDubai() {
  return (
    <svg viewBox="0 0 600 280" preserveAspectRatio="xMidYMid slice" aria-hidden="true">
      <rect width="600" height="280" fill="#3D3E3F" />
      <path d="M0 0 H150 C120 40 70 70 0 84 Z" fill="#303235" />
      <g fill="#4C4E51">
        <path d="M180 10 L330 0 L320 70 L200 92 Z" /><path d="M350 0 H600 V96 L340 112 Z" /><path d="M196 112 L318 92 L306 168 L210 196 Z" />
        <path d="M338 130 L600 116 V200 L330 214 Z" /><path d="M60 120 L176 100 L196 210 L110 240 Z" /><path d="M326 236 L600 220 V280 H320 Z" />
      </g>
      <path d="M-20 168 C 70 170, 150 210, 250 300" stroke="#303235" strokeWidth="58" fill="none" />
      <path d="M-20 168 C 70 170, 150 210, 250 300" stroke="rgba(255,255,255,.05)" strokeWidth="60" fill="none" strokeDasharray="1 0" opacity=".4" />
      <g stroke="#5B5D61" strokeWidth="2" fill="none">
        <path d="M200 0 L180 300" /><path d="M260 0 L240 300" /><path d="M420 0 L400 280" /><path d="M500 0 L486 280" /><path d="M120 110 L600 70" /><path d="M150 200 L600 168" /><path d="M200 250 L600 250" />
      </g>
      <g stroke="#85888D" strokeWidth="6" strokeLinecap="round" fill="none">
        <path d="M120 0 C 170 70, 300 104, 610 98" />
        <path d="M334 -10 L 316 290" />
        <path d="M150 300 C 260 214, 430 210, 610 222" />
      </g>
      <g stroke="#8C9096" strokeWidth="1.2" fill="none" opacity=".55">
        <path d="M120 0 C 170 70, 300 104, 610 98" /><path d="M334 -10 L 316 290" /><path d="M150 300 C 260 214, 430 210, 610 222" />
      </g>
      <text x="70" y="214" className="st-map-l w" transform="rotate(24 70 214)">DUBAI CREEK</text>
      <text x="470" y="60" className="st-map-l">DEIRA</text>
      <text x="332" y="184" textAnchor="middle" className="st-map-l y">AL MURAR</text>
      <g transform="translate(332 150)">
        <circle r="10" className="st-pulse" />
        <circle r="10" className="st-pulse b" />
        <path d="M0 0 C -4 -10 -14 -16 -14 -27 a14 14 0 0 1 28 0 C 14 -16 4 -10 0 0 Z" fill="#F7C032" stroke="#26282B" strokeWidth="1.5" />
        <circle cy="-27" r="5" fill="#26282B" />
      </g>
    </svg>
  );
}

/** Madrid, Plaza Mayor area: the same style, with a pulsing "opening soon" area circle instead of a pin. */
function MapMadrid() {
  return (
    <svg viewBox="0 0 600 280" preserveAspectRatio="xMidYMid slice" aria-hidden="true">
      <rect width="600" height="280" fill="#3D3E3F" />
      <g fill="#4C4E51">
        <path d="M0 30 H230 L224 78 H0 Z" /><path d="M250 28 H600 V70 L250 80 Z" /><path d="M0 104 H230 V200 L0 230 Z" />
        <path d="M400 96 L600 90 V200 L410 160 Z" /><path d="M0 250 L210 220 L190 280 H0 Z" /><path d="M300 222 L420 186 L600 230 V280 H280 Z" />
      </g>
      <rect x="250" y="104" width="128" height="92" rx="2" fill="#4C4E51" />
      <rect x="258" y="112" width="112" height="76" rx="1" fill="none" stroke="#5E6064" strokeWidth="1.5" strokeDasharray="2 3" />
      <circle cx="314" cy="150" r="3" fill="#8C9096" />
      <g stroke="#5B5D61" strokeWidth="2" fill="none">
        <path d="M240 0 L236 300" /><path d="M392 0 L388 300" /><path d="M0 92 L250 96" /><path d="M378 98 L600 84" /><path d="M120 0 L100 300" /><path d="M520 0 L540 300" />
      </g>
      <g stroke="#85888D" strokeWidth="6" strokeLinecap="round" fill="none">
        <path d="M-10 20 L 610 8" />
        <path d="M-10 92 C 150 96, 300 98, 610 84" />
        <path d="M300 196 L 228 300" />
        <path d="M378 170 L 610 244" />
      </g>
      <g stroke="#8C9096" strokeWidth="1.2" fill="none" opacity=".55">
        <path d="M-10 92 C 150 96, 300 98, 610 84" /><path d="M300 196 L 228 300" /><path d="M378 170 L 610 244" />
      </g>
      <circle cx="520" cy="66" r="7" fill="#4C4E51" stroke="#8C9096" strokeWidth="1.5" />
      <text x="534" y="58" className="st-map-l">SOL</text>
      <text x="40" y="86" className="st-map-l">CALLE MAYOR</text>
      <text x="314" y="216" textAnchor="middle" className="st-map-l y">PLAZA MAYOR</text>
      <circle cx="314" cy="150" r="74" className="st-area" />
      <circle cx="314" cy="150" r="74" className="st-area-ring" />
      <g transform="translate(314 150)">
        <circle r="10" className="st-pulse" />
        <circle r="10" className="st-pulse b" />
        <path d="M0 0 C -4 -10 -14 -16 -14 -27 a14 14 0 0 1 28 0 C 14 -16 4 -10 0 0 Z" fill="#F7C032" stroke="#26282B" strokeWidth="1.5" />
        <circle cy="-27" r="5" fill="#26282B" />
      </g>
    </svg>
  );
}

/** One drawing per era, so every card tells its own move: across the road, the move to our side, the market branch, the shop today, Madrid. */
function EraMap({ e }: { e: number }) {
  const pin = (x: number, y: number, s = 1, w = false) => (
    <g transform={`translate(${x} ${y}) scale(${s})`}>
      <ellipse rx="9" ry="3" cy="1" fill="rgba(0,0,0,.35)" />
      <path d="M0 0 C -4 -10 -14 -16 -14 -27 a14 14 0 0 1 28 0 C 14 -16 4 -10 0 0 Z" fill={w ? '#FFFFFF' : '#F7C032'} />
      <circle cy="-27" r="5" fill="#26282B" />
    </g>
  );
  const box = (x: number, y: number, w: number, h: number, on = false) => (
    <g key={x + '-' + y}>
      <rect x={x + 3} y={y + 5} width={w} height={h} rx="3" fill="rgba(0,0,0,.28)" />
      <rect x={x} y={y} width={w} height={h} rx="3" fill={on ? '#F7C032' : '#5B5D61'} />
      <rect x={x} y={y} width={w} height="3" rx="1.5" fill={on ? '#FFE08A' : '#7A7D82'} />
    </g>
  );
  const road = <><path d="M-20 122 L220 78" stroke="#8C9096" strokeWidth="26" /><path d="M-20 122 L220 78" stroke="#FFFFFF" strokeWidth="1.6" strokeDasharray="9 9" opacity=".7" /></>;
  const up = [[14, 44, 40, 40], [62, 34, 34, 40], [156, 18, 40, 36], [14, 4, 60, 28], [84, -52, 50, 60], [14, -66, 56, 60], [150, -58, 50, 64]], down = [[8, 146, 36, 40], [108, 128, 40, 34], [156, 118, 40, 40], [108, 170, 84, 30], [52, 186, 46, 24]];
  return (
    <svg viewBox={e === 3 ? '0 -52 200 200' : e === 1 ? '0 -38 200 200' : '0 0 200 200'} preserveAspectRatio="xMidYMid slice" aria-hidden="true">
      <rect x="-60" y="-70" width="320" height="330" fill="#3D3E3F" />
      {e < 2 || e === 3 ? <>{road}{up.map((b) => box(b[0], b[1], b[2], b[3]))}{down.map((b) => box(b[0], b[1], b[2], b[3]))}</> : null}
      {e === 0 ? <>{box(104, 26, 44, 38)}{box(52, 136, 48, 42, true)}{pin(76, 152, 1.25)}</> : null}
      {e === 1 ? <>{box(52, 136, 48, 42)}{box(104, 26, 44, 38, true)}<circle cx="76" cy="156" r="5" fill="#fff" /><path className="st-era-go" d="M76 150 C 78 120, 104 110, 122 72" stroke="#fff" strokeWidth="3" strokeLinecap="round" strokeDasharray="1 8" fill="none" />{pin(126, 48, 1.25)}</> : null}
      {e === 2 ? <>
        <path d="M150 -20 L128 220" stroke="#8C9096" strokeWidth="20" /><path d="M150 -20 L128 220" stroke="#fff" strokeWidth="1.6" strokeDasharray="9 9" opacity=".7" />
        {[0, 1, 2, 3].map((r) => [0, 1, 2].map((c) => box(16 + c * 34, 42 + r * 34, 26, 24, r === 1 && c === 1)))}
        {[24, 66, 108, 150].map((y) => box(164, y, 40, 32))}
        {pin(63, 88, 1.25)}
      </> : null}
      {e === 3 ? <>{box(52, 136, 48, 42)}<circle cx="126" cy="46" r="30" className="st-era-ring" /><circle cx="126" cy="46" r="30" className="st-era-ring b" />{box(98, 20, 56, 46, true)}{pin(126, 46, 1.5)}</> : null}
      {e === 4 ? <>
        <path d="M-10 26 L210 14 M-10 182 L210 190 M22 -10 L16 210 M184 -10 L180 210" stroke="#8C9096" strokeWidth="11" />
        {[[38, 40, 122, 20], [38, 144, 122, 20], [38, 60, 20, 84], [140, 60, 20, 84]].map((b) => box(b[0], b[1], b[2], b[3]))}
        <rect x="62" y="64" width="74" height="76" fill="#6B6E73" /><circle cx="99" cy="102" r="26" className="st-era-ring" />
        {pin(99, 112, 1.4)}
      </> : null}
    </svg>
  );
}

function render(v: Vals) {
  const F = v.$facts || {};
  return (
    <section id="story" className="st">
      <div className="st-pin-wrap" ref={v.secRef} data-steps="0,0.15,0.2625,0.375,0.4875,0.6,0.72,1">
        <div className="st-pin">
          <StoryCircuits />
          <div className="st-sun" aria-hidden="true" />
          <div className="st-grain" aria-hidden="true" />
          <div className="st-box" style={{ ['--sc' as string]: v.sc } as React.CSSProperties}>
            <header className="st-top">
              <div>
                <span className="st-eb">OUR STORY · FIRMWARE HISTORY</span>
                <h2 className="st-h">
                  <span>More than 20 years in Deira.</span>
                  <span>Same management since day one.</span>
                </h2>
              </div>
              <div className="st-yr">
                <span className="st-yr-k" data-s="yearT">
                  <span className="a">2003 → TODAY</span>
                  <span className="b">TODAY</span>
                </span>
                <b data-s="year">2003</b>
                <a href="#story" className="st-more" onClick={v.more}>
                  Read our story
                  <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.4">
                    <path d="M5 12h14M13 6l6 6-6 6" />
                  </svg>
                </a>
              </div>
            </header>

            <div className="st-tl">
              <div className="st-rail" aria-hidden="true">
                <i className="st-line" data-s="line" />
                <i className="st-tip" data-s="tip" />
                {CX.map((c: number, i: number) => (
                  <i key={i} className="st-node" data-s={'node' + i} style={{ left: c * 100 + '%' }} />
                ))}
              </div>
              <div className="st-cards">
                {(v.items || []).map((h: any) => (
                  <article key={h.v} className={'st-card' + (h.now ? ' now' : '') + (h.soon ? ' soon' : '')} data-s={'card' + h.i}>
                    <div className={'st-photo r' + h.i}>
                      <div className="st-ph">
                        <span className="st-ph-base" />
                        {/* owner (R12): "the maps look dry and boring": each era is a real brand-styled street map (Deira for the
                            four Dubai eras, each framed on its own spot; Madrid for the coming branch), softly faded at the bottom */}
                        <span className="st-ph-map era"><EraMap e={h.i} /></span>
                        <span className="st-ph-warm" />
                        <span className="st-ph-gloss" />
                      </div>
                      <span className="st-ph-cap">{h.years}</span>
                    </div>
                    <div className="st-card-h">
                      <span className="st-v" data-no-i18n="">
                        {h.v}
                      </span>
                      <span className="st-years">{h.years}</span>
                    </div>
                    <h3>{h.title}</h3>
                    <p>{h.d}</p>
                    {h.now ? (
                      <span className="st-st run" data-s="run">
                        <i />
                        RUNNING
                      </span>
                    ) : h.soon ? (
                      <span className="st-st inst" data-s="instW">
                        <span className="st-st-t">
                          <i />
                          INSTALLING
                        </span>
                        <span className="st-bar">
                          <b data-s="inst" />
                        </span>
                      </span>
                    ) : (
                      <span className="st-st done">✓ SHIPPED</span>
                    )}
                  </article>
                ))}
              </div>
            </div>
            <span className="st-hint" data-s="hint" aria-hidden="true">
              SCROLL · 20 YEARS IN 20 SECONDS
            </span>
          </div>
        </div>
      </div>

      {/* ---------- the branches: two brand-styled maps side by side, then the stats strip ---------- */}
      <div className={'st-br' + (v.br ? ' in' : '')} ref={v.brRef}>
        <div className="st-br-g">
          <article className="st-bc">
            {/* R10 G2 (owner): a real embedded map of the shop; the drawn map stays underneath while it loads */}
            <div className="st-map">
              <MapDubai />
              <iframe className="st-gmap" title="Sam Electronics · Al Murar, Deira" src={'https://www.google.com/maps?q=' + encodeURIComponent('78G4+3H2 Dubai') + '&z=17&output=embed'} loading="lazy" referrerPolicy="no-referrer-when-downgrade" />
              <a className="st-open" href={v.mapsDxb} target="_blank" rel="noopener noreferrer">Open in Maps {ARROW}</a>
            </div>
            <div className="st-bc-in">
              <span className="st-k">
                <i className="live" style={v.dot ? { background: v.dot, boxShadow: `0 0 0 3px ${v.dot}33` } : undefined} />
                BRANCH 01 · LIVE
              </span>
              <h3>Dubai · Deira</h3>
              <p>
                {String(F.contact?.address ?? '')}
                <br />
                <span data-no-i18n="">Plus Code {String(F.contact?.plusCode ?? '')}</span>
              </p>
              <span className="st-today">
                <span>Today</span> <bdo dir="ltr" data-no-i18n="">{v.todayHours}</bdo>
              </span>
              {/* owner (R10): Directions and Contact us first (Contact us opens every way to reach us), WhatsApp and WeChat on
                  their own row below. Every one opens a preview before anything leaves the website. */}
              <div className="st-acts st-acts4">
                <a href={v.dirLink} target="_blank" rel="noopener noreferrer" className="st-btn yel">
                  <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round"><path d="M12 21s-7-6.2-7-11.5A7 7 0 0 1 19 9.5C19 14.8 12 21 12 21z" /><circle cx="12" cy="9.5" r="2.5" /></svg>
                  Directions
                </a>
                <button type="button" className="st-btn line" onClick={() => window.dispatchEvent(new CustomEvent('se:chatwith'))}>
                  <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true" className="se-chat-ic"><path d="M12 3.4c4.8 0 8.6 3.2 8.6 7.3s-3.8 7.3-8.6 7.3c-.95 0-1.85-.13-2.7-.38L5.2 20.4l.85-3.6C4.5 15.4 3.4 13.2 3.4 10.7 3.4 6.6 7.2 3.4 12 3.4z" /><circle cx="9.3" cy="10.7" r="1.15" fill="currentColor" stroke="none" /><circle cx="14.7" cy="10.7" r="1.15" fill="currentColor" stroke="none" /><path d="M8.6 12h.01M12 12h.01M15.4 12h.01" strokeWidth="2.8" /></svg>
                  Contact us
                </button>
                <button type="button" className="st-btn wa" onClick={() => window.dispatchEvent(new CustomEvent('se:contact', { detail: { mode: 'wa' } }))}>
                  <BrandLogo k="wa" />WhatsApp
                </button>
                <button type="button" className="st-btn wc" onClick={() => window.dispatchEvent(new CustomEvent('se:contact', { detail: { mode: 'wc' } }))}>
                  <BrandLogo k="wc" />WeChat
                </button>
              </div>
            </div>
          </article>
          <article className="st-bc">
            <div className="st-map">
              <MapMadrid />
              <iframe className="st-gmap" title="Plaza Mayor, Madrid" src={'https://www.google.com/maps?q=' + encodeURIComponent('Plaza Mayor, Madrid') + '&z=16&output=embed'} loading="lazy" referrerPolicy="no-referrer-when-downgrade" />
              <a className="st-open" href={v.mapsMad} target="_blank" rel="noopener noreferrer">Open in Maps {ARROW}</a>
            </div>
            <div className="st-bc-in">
              <span className="st-k">
                <i className="soon" />
                BRANCH 02 · MADRID
              </span>
              <h3>Madrid · Plaza Mayor</h3>
              <p>Our first branch in Europe, in the Plaza Mayor district of Madrid, Spain.</p>
              <span className="st-today">
                <span>{String(F.madrid?.opening ?? 'Opening date to be announced')}</span>
              </span>
              <div className="st-acts st-acts4">
                <button type="button" className="st-btn dark" onClick={v.notify}>
                  <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2">
                    <path d="M6 8a6 6 0 0 1 12 0c0 7 3 9 3 9H3s3-2 3-9M10 21h4" />
                  </svg>
                  Notify me
                </button>
                <a href={v.mapsMad} target="_blank" rel="noopener noreferrer" className="st-btn line">
                  <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round"><path d="M12 21s-7-6.2-7-11.5A7 7 0 0 1 19 9.5C19 14.8 12 21 12 21z" /><circle cx="12" cy="9.5" r="2.4" /></svg>
                  Area map
                </a>
                <button type="button" className="st-btn wa" onClick={() => window.dispatchEvent(new CustomEvent('se:contact', { detail: { mode: 'wa' } }))}>
                  <BrandLogo k="wa" />WhatsApp
                </button>
                <button type="button" className="st-btn wc" onClick={() => window.dispatchEvent(new CustomEvent('se:contact', { detail: { mode: 'wc' } }))}>
                  <BrandLogo k="wc" />WeChat
                </button>
              </div>
            </div>
          </article>
        </div>
        <div className="st-stats">
          {/* owner (R12): "these look boring and dead": each number is a small live instrument */}
          <div className="st-st1">
            <i className="st-vis" aria-hidden="true"><svg viewBox="0 0 64 64"><circle cx="32" cy="32" r="26" className="tr" /><circle cx="32" cy="32" r="26" className="rg" pathLength="100" /><path d="M32 16v16l10 7" className="hd" /></svg></i>
            <small>SINCE</small>
            <b data-n="2003" data-from="1980">
              {v.br ? '1980' : '2003'}
            </b>
            <span>Same management since day one</span>
          </div>
          <div className="st-st2">
            <i className="st-vis" aria-hidden="true"><svg viewBox="0 0 96 64"><path d="M14 44 C 34 4, 62 4, 82 40" className="arc" pathLength="100" /><g className="pn"><path d="M14 50c-5-6-8-10-8-14a8 8 0 0 1 16 0c0 4-3 8-8 14z" /><circle cx="14" cy="36" r="2.6" /></g><g className="pn b"><path d="M82 46c-5-6-8-10-8-14a8 8 0 0 1 16 0c0 4-3 8-8 14z" /><circle cx="82" cy="32" r="2.6" /></g><circle r="2.4" className="pl"><animateMotion dur="3.2s" repeatCount="indefinite" path="M14 44 C 34 4, 62 4, 82 40" /></circle></svg></i>
            <small>CITIES</small>
            <b data-n="2">{v.br ? '0' : '2'}</b>
            <span>Dubai today, Madrid next</span>
          </div>
          <div className="st-st3">
            <i className="st-vis" aria-hidden="true"><svg viewBox="0 0 64 64"><circle cx="32" cy="32" r="26" className="gl" /><ellipse cx="32" cy="32" rx="12" ry="26" className="gl" /><path d="M6 32h52M10 19h44M10 45h44" className="gl" />{Array.from({ length: 14 }, (_, k) => <circle key={k} cx={14 + ((k * 37) % 36)} cy={14 + ((k * 23) % 36)} r="2" className="dt" style={{ animationDelay: k * 0.22 + 's' }} />)}</svg></i>
            <small>COUNTRIES SERVED*</small>
            <b>
              <span data-n={v.countries}>{v.br ? '0' : v.countries}</span>+
            </b>
            <span>Shipped from Deira</span>
          </div>
        </div>
        {/* owner R18 #31: the closing line "Same hands, same standards, since 2003." and the rule above it are removed */}
      </div>
    </section>
  );
}

const SEStory = createDC('SE Story', Logic, render);
export default SEStory;
