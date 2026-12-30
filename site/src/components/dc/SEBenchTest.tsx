// Bench Test (Issue 5): rebuilt 13 Oct 2026 as a pinned, scroll-scrubbed scene. Styles in src/styles/bench-test.css.
'use client';
import RigAd from './RigAd';
import TdAtmosphere from './TdAtmosphere';
import InfoTip from '@/components/site/InfoTip';
import React from 'react';
import { type Vals, createDC } from '@/dc/runtime';
import Logic, { TAPS } from './SEBenchTest.logic.js';

const WORDS: [string, string, string][] = [
  ['q', 'QUALITY', 'Display and touch passed'],
  ['w', 'WARRANTY', 'True Tone passed, covered by warranty'],
  ['p', 'PRICE', 'Battery passed, the price you agreed'],
];

// R28 · B15: the rig's real 3D body (public/se-rig-3d.js), mounted once the section is near
function Rig3D() {
  const ref = React.useRef<HTMLSpanElement>(null);
  React.useEffect(() => { const wrap = ref.current?.parentElement; if (!wrap) return; let stop: (() => void) | null = null, dead = false;
    const io = new IntersectionObserver(([e]) => { if (!e.isIntersecting || stop || dead) return; io.disconnect();
      import(/* webpackIgnore: true */ new URL('/se-rig-3d.js', location.href).href).then((m) => m.mountRig3D(wrap)).then((f) => { if (dead) f(); else stop = f; }).catch(() => {}); }, { rootMargin: '600px 0px' });
    io.observe(wrap); return () => { dead = true; io.disconnect(); if (stop) stop(); }; }, []);
  return <span ref={ref} hidden />;
}

function Tile({ k, name, children }: { k: string; name: string; children: React.ReactNode }) {
  return (
    <div className="bt-tile" data-b={'tile-' + k}>
      <div className="bt-tile-h">
        <span className="bt-tile-n">{name}</span>
        <span className="bt-st">
          <span className="bt-q">queued</span>
          <span className="bt-r">testing</span>
          <span className="bt-ok">
            PASS
            <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="3.2" strokeLinecap="round" strokeLinejoin="round">
              <path d="M5 12l5 5L20 7" />
            </svg>
          </span>
        </span>
      </div>
      {children}
    </div>
  );
}

function render(v: Vals) {
  return (
    <section id="quality" ref={v.secRef} className="bt" style={{ ['--sc' as string]: v.sc } as React.CSSProperties}>
      <div className="bt-pin" data-b="pin">
        <div className="bt-bg" aria-hidden="true"><TdAtmosphere /></div>
        <div className="bt-box" style={{ ['--sc' as string]: v.sc } as React.CSSProperties}>
          {/* ---------- left: the promise ---------- */}
          <div className="bt-left">
            <span className="bt-eb">
              <i />
              <span>BENCH TEST · CHECK</span> <b data-b="step">1</b> <span>OF 4</span>
            </span>
            <h2 className="bt-h">
              <span>Nothing leaves Deira</span>
              <span>until it passes the rig.</span>
            </h2>
            <p className="bt-p">Every part is clamped into our test rig and probed before it is packed.</p>
            <div className="bt-words">
              {WORDS.map(([k, w, l]) => (
                <div key={k} className="bt-word">
                  <svg className="bt-ring" viewBox="0 0 48 48" aria-hidden="true">
                    <circle cx="24" cy="24" r="20" className="bt-ring-bg" />
                    <circle cx="24" cy="24" r="20" className="bt-ring-fg" data-b={'ring-' + k} pathLength={1} />
                    <path d="M15 24.5l6 6 12-13" className="bt-chk" data-b={'chk-' + k} pathLength={1} />
                  </svg>
                  <div className="bt-wt">
                    <span className="bt-w">
                      <span className="bt-w-o">{w}</span>
                      <span className="bt-w-f" data-b={'fill-' + k} aria-hidden="true">
                        {w}
                      </span>
                    </span>
                    <span className="bt-line" data-b={'line-' + k}>
                      {l}
                    </span>
                  </div>
                </div>
              ))}
            </div>
            {/* R6 §08: the space under the promise: today's rig counters (SAMPLE), how we test, run it yourself */}
            <div className="bt-today">
              <span className="bt-today-h">
                TODAY ON THE RIG
              </span>
              <div className="bt-cnts">
                {(v.today || []).map((c: any) => (
                  <span key={c.k} className="bt-cnt">
                    <b data-b={'tc-' + c.k}>0</b>
                    <small>
                      {c.l}
                      {c.k === 'stickers' ? <InfoTip title="Warranty sticker" text="The yellow sticker means this part passed every check on the rig. It seals the part for its warranty: ask us for the period." more="/notices" /> : null}
                    </small>
                  </span>
                ))}
              </div>
              {/* R36 G6 (owner: "the two buttons at the very end don't follow the button rules"): the site's one button family,
                  an icon tile, the label and the arrow; the main action yellow, the other solid graphite */}
              <div className="bt-acts r36-acts">
                <a className="r36-k y" href="/shop?cat=SCR">
                  <i aria-hidden="true"><svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><rect x="6" y="2.5" width="12" height="19" rx="2.5" /><path d="M10.5 18.5h3" /></svg></i>
                  <span>Shop tested screens</span>
                  <svg className="ar" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.3"><path d="M5 12h14M13 6l6 6-6 6" /></svg>
                </a>
                <a className="r36-k g" href="/legal#warranty">
                  <i aria-hidden="true"><svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M12 3l7 3v5.5c0 4.4-3 8-7 9.5-4-1.5-7-5.1-7-9.5V6l7-3z" /><path d="M9 12l2 2 4-4" /></svg></i>
                  <span>How we test</span>
                  <svg className="ar" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.3"><path d="M5 12h14M13 6l6 6-6 6" /></svg>
                </a>
              </div>
            </div>
          </div>

          {/* ---------- right: the rig ---------- */}
          <div className="bt-rigwrap">
            <Rig3D />
            <div className="bt-shadow" aria-hidden="true" />
            <svg className="bt-cable" viewBox="0 0 120 640" fill="none" aria-hidden="true">
              <defs>
                <linearGradient id="btCab" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stopColor="#0E0F11" /><stop offset=".45" stopColor="#3A3D42" /><stop offset=".6" stopColor="#24262A" /><stop offset="1" stopColor="#0E0F11" /></linearGradient>
                <linearGradient id="btPlate" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stopColor="#5C5E61" /><stop offset=".5" stopColor="#3D3E3F" /><stop offset="1" stopColor="#2A2C2F" /></linearGradient>
                <linearGradient id="btPlug" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stopColor="#1B1C1F" /><stop offset=".45" stopColor="#4A4C50" /><stop offset="1" stopColor="#1B1C1F" /></linearGradient>
                <pattern id="btBraid" width="6" height="6" patternUnits="userSpaceOnUse" patternTransform="rotate(35)"><rect width="6" height="6" fill="none" /><path d="M0 3h6" stroke="rgba(255,255,255,.08)" strokeWidth="1.2" /></pattern>
              </defs>
              {/* the braided cable ends in a plug in a graphite wall socket (it used to run on and look cut at the section's edge) */}
              <rect x="59" y="186" width="66" height="66" rx="15" fill="rgba(120,80,0,.28)" />
              <rect x="57" y="180" width="66" height="66" rx="15" fill="url(#btPlate)" /><rect x="57.7" y="180.700" width="64.600" height="64.600" rx="14.400" stroke="rgba(255,255,255,.22)" strokeWidth="1.2" />
              <circle cx="90" cy="213" r="21" fill="#1D1F22" /><circle cx="90" cy="213" r="21" stroke="rgba(255,255,255,.1)" strokeWidth="1" />
              <path d="M30 0 C 30 70, 90 80, 90 150 V196" stroke="rgba(0,0,0,.25)" strokeWidth="12" strokeLinecap="round" transform="translate(3 4)" />
              <path d="M30 0 C 30 70, 90 80, 90 150 V196" stroke="url(#btCab)" strokeWidth="10" strokeLinecap="round" />
              <path d="M30 0 C 30 70, 90 80, 90 150 V196" stroke="url(#btBraid)" strokeWidth="10" strokeLinecap="round" />
              <path d="M28 0 C 28 70, 88 80, 88 150 V196" stroke="rgba(255,255,255,.22)" strokeWidth="1.6" strokeLinecap="round" />
              <rect x="77" y="190" width="26" height="36" rx="8" fill="url(#btPlug)" /><path d="M82 197h16M82 202h16M82 207h16" stroke="rgba(255,255,255,.16)" strokeWidth="1.6" strokeLinecap="round" />
              <circle cx="114" cy="237" r="2.600" fill="#F7C032" />
            </svg>
            <div className="bt-rig">
              <div className="bt-top">
                <span className="bt-leds">
                  {[0, 1, 2, 3].map((i) => (
                    <i key={i} data-b={'led' + i} style={{ animationDelay: -i * 0.7 + 's' }} />
                  ))}
                </span>
                <span className="bt-eng">SE · TEST RIG 04 · DEIRA</span>
                <span className="bt-ctr" data-b="ctr">
                  <small>UNITS</small>
                  <b data-b="count">1,293</b>
                </span>
              </div>
              <div className="bt-plate">
                {/* phone bay */}
                <div className="bt-bay">
                  <div className="bt-rail" aria-hidden="true">
                    <i data-b="carriage" />
                  </div>
                  <div className="bt-clamp l" data-b="clampL" aria-hidden="true">
                    <span className="bt-knob" />
                  </div>
                  <div className="bt-clamp r" data-b="clampR" aria-hidden="true">
                    <span className="bt-knob" />
                  </div>
                  <div className="bt-phone" data-b="phone">
                    <div className="bt-screen">
                      <RigAd />
                      <div className="bt-pix" data-b="pix" />
                      <div className="bt-scan" data-b="scan" />
                      <svg className="bt-trace" viewBox="0 0 100 100" preserveAspectRatio="none" aria-hidden="true">
                        <path data-b="trace" pathLength={1} d={'M' + TAPS.map(([x, y]) => x + ' ' + y).join(' L')} />
                      </svg>
                      {TAPS.map(([x, y], i) => (
                        <i key={i} className="bt-tap" data-b={'tap' + i} style={{ left: x + '%', top: y + '%' }} />
                      ))}
                      <div className="bt-tone warm" data-b="warm" />
                      <div className="bt-tone cool" data-b="cool" />
                      <div className="bt-bscr" data-b="bscr">
                        <span className="bt-bat">
                          <i data-b="bscrf" />
                        </span>
                        <b data-b="bpct">0%</b>
                      </div>
                      <div className="bt-probe" data-b="probe" aria-hidden="true">
                        <span className="bt-stylus" />
                        <span className="bt-tip" data-b="tip" />
                      </div>
                      <span className="bt-island" />
                    </div>
                    <span className="bt-sticker" data-b="sticker">
                      WARRANTY
                      <br />
                      CHECKED
                    </span>
                  </div>
                </div>
                {/* readouts */}
                <div className="bt-tiles">
                  <Tile k="d" name="Display">
                    <span className="bt-bar">
                      <i data-b="dbar" />
                    </span>
                    <span className="bt-sub">Every pixel, every color</span>
                  </Tile>
                  <Tile k="t" name="Touch">
                    <svg className="bt-mini" viewBox="0 0 200 30" preserveAspectRatio="none" aria-hidden="true">
                      <path d="M0 22 L25 8 L50 22 L75 8 L100 22 L125 8 L150 22 L175 8 L200 22" data-b="tline" pathLength={1} />
                    </svg>
                    <span className="bt-sub">9 points, edge to edge</span>
                  </Tile>
                  <Tile k="w" name="True Tone">
                    <span className="bt-gauge">
                      <svg viewBox="0 0 120 64" aria-hidden="true">
                        <path d="M10 60 A50 50 0 0 1 110 60" className="bt-g-arc" />
                        <path d="M10 60 A50 50 0 0 1 110 60" className="bt-g-col" />
                      </svg>
                      <i data-b="needle" />
                    </span>
                    <span className="bt-sub">Warm to cool, sensor read</span>
                  </Tile>
                  <Tile k="b" name="Battery">
                    <span className="bt-bar b">
                      <i data-b="bfill" />
                    </span>
                    <span className="bt-sub">
                      Health <b data-b="bpct2">0%</b>
                    </span>
                  </Tile>
                </div>
                {/* owner (28 Oct): no hanging price tag; the price is on the work order */}
              </div>
              <div className="bt-slot" aria-hidden="true" />
            </div>
            <div className="bt-orderwrap">
              <div className="bt-order" data-b="order">
                <div className="bt-o-brand">
                  <img loading="lazy" decoding="async" src="/assets/se-logo-320.webp" alt="" width="22" height="22" />
                  <span><b>SAM ELECTRONICS</b><small>DEIRA · DUBAI · SINCE 2003</small></span>
                </div>
                <div className="bt-o-h">
                  <b>WORK ORDER</b>
                  <span>#1,294</span>
                </div>
                <div className="bt-o-r">
                  <span>Part</span>
                  <span data-i18n-part="">iPhone 15 Pro Screen</span>
                </div>
                <div className="bt-o-r">
                  <span>Grade</span>
                  <span>{v.grade}</span>
                </div>
                <div className="bt-o-r">
                  <span>Warranty</span>
                  <span>on every grade*</span>
                </div>
                <div className="bt-o-r">
                  <span>Price</span>
                  <span>AED {v.price}</span>
                </div>
                <div className="bt-o-bars" aria-hidden="true" />
                <span className="bt-stamp" data-b="stamp">
                  PASSED
                </span>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}

const SEBenchTest = createDC('SE Bench Test', Logic, render);
export default SEBenchTest;
