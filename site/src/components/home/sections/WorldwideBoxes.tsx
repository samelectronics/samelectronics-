// Worldwide · the four boxes. R6 §13: rebuilt as small, real scenes on one clock each (the old dot-on-a-line, cartoon
// box, rolling price and odd globe are gone):
//   Tracked: a real mini map (Natural Earth dots), the parcel travels the route, the five stages light, the number types in
//   Packed:  the boxed screen slides into the carton, padding fills, the tape seals with a sweep, the label prints and sticks
//   Quoted:  the slip prints line by line, the total counts up, CONFIRMED stamps
//   Regions: the dot globe turns to each region, which lights with its name and its number of countries (from facts.ts)
// Plus the reviewer's country card: click a country on the network map → delivery time, last shipment, quote on WhatsApp.
// Styles in src/styles/worldwide.css.
'use client';
import { FAMILIES } from '@/content/families';
import React, { useEffect, useRef, useState } from 'react';
import DotGlobe from '../DotGlobe';

const STAGES = ['Packed', 'Dispatched', 'In transit', 'Customs', 'Delivered'];
const REG = [{ id: 'me', name: 'Middle East', lon: 46 }, { id: 'af', name: 'Africa', lon: 14 }, { id: 'eu', name: 'Europe', lon: 22 }, { id: 'as', name: 'Asia', lon: 72 }];
// SAMPLE typical door-to-door times by region (owner to confirm: facts.shippingDetails)
const ETA: Record<string, string> = { me: '2–4 days', af: '4–7 days', eu: '3–5 days', as: '3–6 days' };
type G = { land: number[]; hi: number[]; dxb: [number, number] };
const glob = () => (typeof window !== 'undefined' ? (window as unknown as { SE_GLOBE?: G }).SE_GLOBE : undefined);
const data = () => (typeof window !== 'undefined' ? (window as unknown as { SE_DATA?: { countries?: { name: string; region: string }[]; contact?: { wa: string } } }).SE_DATA : undefined);

/** a clock that runs only while the element is on screen */
function useClock(ref: React.RefObject<HTMLElement | null>, period: number, draw: (t: number) => void) {
  useEffect(() => {
    const el = ref.current; if (!el) return; let raf = 0, vis = false, t0 = 0;
    const io = new IntersectionObserver(([e]) => { vis = e.isIntersecting; }, { threshold: [0, 0.08, 0.16, 0.25] }); io.observe(el);
    const loop = (now: number) => { raf = requestAnimationFrame(loop); if ((window as unknown as { __seFast?: boolean }).__seFast) return; if (!vis || document.hidden) { t0 = 0; return; } if (!t0) t0 = now; draw(((now - t0) / 1000) % period); };
    raf = requestAnimationFrame(loop);
    return () => { cancelAnimationFrame(raf); io.disconnect(); };
  }, [ref, period, draw]);
}
const cl = (x: number) => (x < 0 ? 0 : x > 1 ? 1 : x), seg = (t: number, a: number, d: number) => cl((t - a) / d);
const eio = (x: number) => { x = cl(x); return x < 0.5 ? 4 * x * x * x : 1 - Math.pow(-2 * x + 2, 3) / 2; };

function Box({ k, t, d, children }: { k: string; t: string; d: string; children: React.ReactNode }) {
  return (
    <div className="nwb">
      <div className="nwb-art">{children}</div>
      <span className="nwb-k">{k}</span>
      <span className="nwb-t">{t}</span>
      <span className="nwb-d">{d}</span>
    </div>
  );
}

/* ---------- Tracked ---------- */
// owner (27 Oct): the flat dot map is replaced by the site's real globe (same as the hero ad), parcels flying its routes;
// beside it the tracking number types in and the five stages light one after the other
function Tracked() {
  const ref = useRef<HTMLDivElement>(null);
  const NUM = 'SE-4544-LOS';
  useClock(ref, 8, React.useCallback((t: number) => {
    const R = ref.current; if (!R) return;
    const k = seg(t, 0.8, 5.6), st = t < 0.8 ? 0 : Math.min(4, Math.floor(k * 4.999));
    R.querySelectorAll('.nwt-st li').forEach((li, i) => { li.classList.toggle('on', i <= st); li.classList.toggle('cur', i === st); });
    const n = R.querySelector('.nwt-num b'); const s = NUM.slice(0, Math.round(cl(t / 0.8) * NUM.length)); if (n && n.textContent !== s) n.textContent = s;
  }, []));
  return (
    <div className="nwt" ref={ref} aria-hidden="true">
      <DotGlobe size={124} speed={8} className="nwt-globe" style={{ boxShadow: '0 10px 18px rgba(0,0,0,.5)' }} />
      <div className="nwt-side">
        <span className="nwt-num">TRACKING <b data-no-i18n="" /></span>
        <ol className="nwt-st">{STAGES.map((s) => <li key={s}><i />{s}</li>)}</ol>
      </div>
    </div>
  );
}

/* ---------- Packed ---------- */
function Packed() {
  const ref = useRef<HTMLDivElement>(null);
  useClock(ref, 7, React.useCallback((t: number) => {
    const R = ref.current; if (!R) return;
    const set = (q: string, s: Partial<CSSStyleDeclaration>) => { R.querySelectorAll<HTMLElement>(q).forEach((e) => Object.assign(e.style, s)); };
    const fl = eio(seg(t, 1.7, 0.7)), inn = eio(seg(t, 0.3, 1.1)), pad = seg(t, 1.5, 0.8), tape = eio(seg(t, 2.4, 0.7)), lab = eio(seg(t, 3.3, 0.6)), stick = seg(t, 3.9, 0.25), out = seg(t, 6.4, 0.5);
    set('.pk-item', { transform: `translateY(${(-70 + inn * 70).toFixed(1)}%)`, opacity: String(1 - seg(t, 1.3, 0.3)) });
    set('.pk-pad', { opacity: String(pad), transform: `scaleY(${(0.3 + 0.7 * pad).toFixed(3)})` });
    set('.pk-flap', { transform: `scaleY(${(-1.7 + 2.7 * fl).toFixed(3)})` });
    set('.pk-tape', { transform: `scaleX(${tape.toFixed(3)})` }); set('.pk-sweep', { transform: `translateX(${(-120 + seg(t, 2.6, 0.8) * 340).toFixed(0)}%)`, opacity: '1' });
    set('.pk-lbl', { transform: `translateY(${(-60 + lab * 60).toFixed(1)}px) rotate(${(-6 + stick * 6).toFixed(1)}deg) scale(${(1.08 - stick * 0.08).toFixed(3)})`, opacity: String(lab) });
    // H.10.1a (owner CC16: "the carton being packed is cartoonish, not realistic"): the drawn open box is gone. The real
    // branded carton (Sam Electronics tape, barcode label, SE stamp) lands on the bench, settles, and a band of light runs
    // along its seal; then it leaves and the next one comes in.
    const land = eio(seg(t, 0.2, 0.7)), bump = seg(t, 0.85, 0.3);
    set('.pk-real', { opacity: String(seg(t, 0.2, 0.3)), transform: `translateY(${(-(1 - land) * 30 + Math.sin(bump * Math.PI) * -2).toFixed(1)}px)` });
    set('.pk-shine', { opacity: String(seg(t, 1.5, 0.1) * (1 - seg(t, 2.7, 0.2))), backgroundPosition: `${(140 - seg(t, 1.5, 1.2) * 180).toFixed(0)}% 0` });
    set('.pk-all', { opacity: String(1 - out) });
  }, []));
  return (
    <div className="nwp" ref={ref} aria-hidden="true">
      <div className="pk-all">
        <svg className="pk-back" viewBox="0 0 220 150" width="220" height="150"><defs><radialGradient id="pkSh" cx=".5" cy=".5" r=".5"><stop offset="0" stopColor="#000" stopOpacity=".7" /><stop offset="1" stopColor="#000" stopOpacity="0" /></radialGradient><linearGradient id="pkIn" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#2E2012" /><stop offset="1" stopColor="#5A4228" /></linearGradient></defs>
          <ellipse cx="128" cy="126" rx="104" ry="11" fill="url(#pkSh)" /><ellipse cx="96" cy="124" rx="64" ry="3.2" fill="rgba(0,0,0,.55)" />
          <polygon points="38,58 72,44 174,44 140,58" fill="url(#pkIn)" /></svg>
        <img loading="lazy" decoding="async" className="pk-item" src="/assets/shots/sc-or-box-480.webp" alt="" />
        <svg className="pk-front" viewBox="0 0 220 150" width="220" height="150"><defs>
          <linearGradient id="pkF" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stopColor="#D7AE75" /><stop offset=".55" stopColor="#C29555" /><stop offset="1" stopColor="#AB7F45" /></linearGradient>
          <linearGradient id="pkR" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stopColor="#92683A" /><stop offset="1" stopColor="#76512B" /></linearGradient>
          <linearGradient id="pkT" x1="0" y1="1" x2="1" y2="0"><stop offset="0" stopColor="#E6C48F" /><stop offset="1" stopColor="#F2DAB0" /></linearGradient>
          <linearGradient id="pkTp" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#FFD965" /><stop offset=".5" stopColor="#F7C032" /><stop offset="1" stopColor="#D49C1A" /></linearGradient>
          <pattern id="pkFl" width="6" height="6" patternUnits="userSpaceOnUse"><rect width="6" height="6" fill="none" /><rect width="1.2" height="6" fill="rgba(95,58,22,.16)" /><rect x="1.2" width="1.6" height="6" fill="rgba(255,235,200,.09)" /></pattern></defs>
          <polygon points="34,60 142,60 142,124 34,124" fill="url(#pkF)" /><polygon points="34,60 142,60 142,124 34,124" fill="url(#pkFl)" />
          <polygon points="34,60 142,60 142,66 34,66" fill="rgba(255,255,255,.12)" /><polygon points="34,112 142,112 142,124 34,124" fill="rgba(74,44,12,.2)" /><rect x="34" y="60" width="2" height="64" fill="rgba(255,255,255,.18)" />
          <polygon points="142,60 178,42 178,106 142,124" fill="url(#pkR)" /><polygon points="142,60 178,42 178,106 142,124" fill="url(#pkFl)" opacity=".6" />
          <line x1="142" y1="60" x2="142" y2="124" stroke="#2E1B07" strokeOpacity=".35" strokeWidth="1" /><polyline points="34,124 142,124 178,106" fill="none" stroke="#2E1B07" strokeOpacity=".4" strokeWidth="1" />
          <g className="pk-flap" style={{ transformOrigin: '50% 0%', transformBox: 'fill-box' }}><polygon points="72,44 174,44 158,51.5 54,51.5" fill="url(#pkT)" /><polygon points="72,44 174,44 173,45.4 71,45.4" fill="rgba(255,255,255,.5)" /></g>
          <g className="pk-flap" style={{ transformOrigin: '50% 100%', transformBox: 'fill-box' }}><polygon points="34,60 142,60 158,51.5 54,51.5" fill="url(#pkT)" /><polygon points="34,60 142,60 142,58.6 34,58.6" fill="rgba(138,93,43,.35)" /></g>
          <g className="pk-tape" style={{ transformOrigin: '0% 50%', transformBox: 'fill-box' }}><polygon points="60,47 168,47 152,55 46,55" fill="url(#pkTp)" /><polygon points="60,47 168,47 167,48.4 59,48.4" fill="rgba(255,255,255,.45)" /><polygon points="46,55 152,55 152,56.6 46,56.6" fill="rgba(138,93,0,.35)" /><g style={{ clipPath: 'polygon(60px 47px,168px 47px,152px 55px,46px 55px)' }}><rect className="pk-sweep" x="40" y="46" width="34" height="10" fill="rgba(255,255,255,.55)" style={{ transform: 'skewX(-28deg)' }} /></g></g>
        </svg>
        <span className="pk-shine" />
        <img className="pk-real" src="/assets/pallet/single-600.webp" alt="" loading="lazy" decoding="async" />
        <span className="pk-lbl"><b data-no-i18n="">SE-4544</b><em /><small>DXB → LOS · 2.4 kg</small></span>
      </div>
    </div>
  );
}

/* ---------- Quoted ---------- */
const SLIP: [string, string][] = [['Weight', '2.4 kg'], ['Destination', 'Lagos, Nigeria'], ['Service', 'Express · tracked'], ['Insurance', 'Included']];
function Quoted() {
  const ref = useRef<HTMLDivElement>(null);
  useClock(ref, 7, React.useCallback((t: number) => {
    const R = ref.current; if (!R) return;
    R.querySelectorAll<HTMLElement>('.qs-ln').forEach((l, i) => { const k = seg(t, 0.4 + i * 0.45, 0.3); l.style.clipPath = `inset(0 ${((1 - k) * 100).toFixed(1)}% 0 0)`; });
    const tot = Math.round(140 + 45 * eio(seg(t, 2.4, 0.9))) /* R10: counts 140 → 185, never shows AED 0 */, e = R.querySelector('.qs-tot b'); if (e && e.textContent !== 'AED ' + tot) e.textContent = 'AED ' + tot;
    const s = seg(t, 3.5, 0.22), st = R.querySelector<HTMLElement>('.qs-stamp'); if (st) { st.style.opacity = s > 0 ? String(1 - seg(t, 6.4, 0.5)) : '0'; st.style.transform = `rotate(-12deg) scale(${(s < 1 ? 1.8 - 0.8 * s : 1).toFixed(3)})`; }
    const sl = R.querySelector<HTMLElement>('.qs'); if (sl) sl.style.transform = `translateY(${(-(1 - eio(seg(t, 0, 0.5))) * 30 + seg(t, 6.4, 0.5) * 10).toFixed(1)}px)`, (sl.style.opacity = String(1 - seg(t, 6.4, 0.5)));
  }, []));
  return (
    <div className="nwq" ref={ref} aria-hidden="true">
      <span className="qs-slot" />
      <div className="qs">
        <b className="qs-h">SHIPPING QUOTE</b>
        {SLIP.map(([k, v]) => (
          <span key={k} className="qs-ln"><small>{k}</small><span>{v}</span></span>
        ))}
        <span className="qs-tot"><small>Total</small><b>AED 140</b></span>
        <em className="qs-stamp">CONFIRMED</em>
      </div>
    </div>
  );
}

/* ---------- Regions ---------- */
function Regions() {
  const ref = useRef<HTMLDivElement>(null), cv = useRef<HTMLCanvasElement>(null);
  const counts = REG.map((r) => (data()?.countries || []).filter((c) => c.region === r.id && c.name !== 'UAE').length);
  useClock(ref, 12, React.useCallback((t: number) => {
    const c = cv.current, Gl = glob(); if (!c || !Gl) return; const x = c.getContext('2d'); if (!x) return;
    const N = c.width, Rr = N / 2 - 6, C0 = N / 2, Dg = Math.PI / 180, i = Math.floor(t / 3) % 4, f = (t % 3) / 3;
    const from = REG[(i + 3) % 4].lon, to = REG[i].lon, lon = from + (to - from) * eio(f / 0.4), lc = lon * Dg, p0 = 18 * Dg;
    x.clearRect(0, 0, N, N);
    const g = x.createRadialGradient(C0 - Rr * 0.4, C0 - Rr * 0.45, Rr * 0.1, C0, C0, Rr); g.addColorStop(0, '#45474C'); g.addColorStop(1, '#202124'); x.fillStyle = g; x.beginPath(); x.arc(C0, C0, Rr, 0, 7); x.fill();
    const draw = (arr: number[], hi: boolean) => { for (let k = 0; k < arr.length; k += 2) { const L = arr[k] * Dg - lc, B = arr[k + 1] * Dg, cb = Math.cos(B); const z = Math.sin(p0) * Math.sin(B) + Math.cos(p0) * cb * Math.cos(L); if (z <= 0) continue; const px = C0 + Rr * cb * Math.sin(L), py = C0 - Rr * (Math.cos(p0) * Math.sin(B) - Math.sin(p0) * cb * Math.cos(L)); x.globalAlpha = 0.25 + z * 0.75; x.fillStyle = hi ? '#F7C032' : 'rgba(242,243,244,.55)'; const s = hi ? 3 : 2.2; x.fillRect(px - s / 2, py - s / 2, s, s); } x.globalAlpha = 1; };
    draw(Gl.land, false); draw(Gl.hi, true);
    const rim = x.createRadialGradient(C0, C0, Rr * 0.82, C0, C0, Rr); rim.addColorStop(0, 'rgba(0,0,0,0)'); rim.addColorStop(1, 'rgba(0,0,0,.35)'); x.fillStyle = rim; x.beginPath(); x.arc(C0, C0, Rr, 0, 7); x.fill();
    ref.current?.querySelectorAll('.rg-l li').forEach((li, j) => li.classList.toggle('on', j === i));
  }, []));
  return (
    <div className="nwr" ref={ref} aria-hidden="true">
      <canvas ref={cv} width={220} height={220} />
      <ol className="rg-l">{REG.map((r, j) => <li key={r.id}><b>{r.name}</b><small>{counts[j]} countries</small></li>)}</ol>
    </div>
  );
}

export default function WorldwideBoxes() {
  return (
    <div className="nwb-g">
      <Box k="TRACKED" t="Every box, every step" d="Tracking number sent with your order."><Tracked /></Box>
      <Box k="PACKED" t="Securely, by hand" d="Screens boxed flat, batteries packed to air-freight rules."><Packed /></Box>
      <Box k="QUOTED" t="Before it ships" d="Shipping cost confirmed with your order total."><Quoted /></Box>
      <Box k="REGIONS" t="Four, and growing" d="Middle East · Africa · Europe · Asia."><Regions /></Box>
    </div>
  );
}

/** Reviewer's idea: click a country on the network map → a small card with its details and a pre-filled quote. */
type Ctry = { name: string; region: string; x: number; y: number };
const REGION: Record<string, string> = { me: 'Middle East', af: 'Africa', eu: 'Europe', as: 'Asia' };
/** the map tells us which country was clicked; the detail section below the map opens for it */
export function CountryCard() {
  useEffect(() => { const on = (e: MessageEvent) => { if (e.data && e.data.type === 'se-country') window.dispatchEvent(new CustomEvent('se:country', { detail: e.data })); }; window.addEventListener('message', on); return () => window.removeEventListener('message', on); }, []);
  return null;
}

/** owner (19 Nov): "you should be able to click any country, and it takes you to a detailed section dedicated to it" */
export function CountryDetail() {
  const [c, setC] = useState<Ctry | null>(null), ref = useRef<HTMLElement>(null);
  useEffect(() => {
    const on = (e: Event) => { setC((e as CustomEvent).detail as Ctry); window.setTimeout(() => { const el = ref.current; if (!el) return; const y = el.getBoundingClientRect().top + window.scrollY - 90; const w = window as unknown as { seJumpTo?: (y: number, ms: number) => void }; if (w.seJumpTo) w.seJumpTo(y, 700); else window.scrollTo({ top: y, behavior: 'smooth' }); }, 60); };
    window.addEventListener('se:country', on); return () => window.removeEventListener('se:country', on);
  }, []);
  if (!c) return <section ref={ref} className="cdt-anchor" aria-hidden="true" />;
  const T = (s: string) => (window.seI18n ? window.seI18n.t(s) : s);
  const N = T(c.name), eta = T(ETA[c.region] || 'Ask us'), msg = 'Hi Sam Electronics, I would like a shipping quote to ' + c.name + '. Parts and quantity: …';
  const cats: [string, string, string][] = FAMILIES.filter((f) => f.solo).slice(0, 4).map((f) => [f.cats.join(','), f.name, f.solo as string]); // R36 F1: the one family list
  const steps: [string, string][] = [['Quote', 'Send your list: we price it and confirm shipping the same day.'], ['Payment', 'Confirm and pay; the invoice comes with your order.'], ['Packed in Deira', 'Screens boxed flat, batteries packed to air-freight rules.'], ['Tracked', 'A tracking number for every box, door to door.'], ['Delivered', 'Invoice and packing list inside for customs.']];
  return (
    <section ref={ref} className="cdt" aria-label={N} key={c.name}>
      <button type="button" className="cdt-x" aria-label={T('Close')} onClick={() => setC(null)}>×</button>
      <div className="cdt-head">
        <span className="cdt-k">{T('SHIPPING TO')} · {T(REGION[c.region] || '')}</span>
        <h3 className="cdt-h">{N}</h3>
        <p className="cdt-p">{T('Parts leave our shelves in Deira, packed and invoiced for export, and arrive tracked at your door.')}</p>
      </div>
      <div className="cdt-stats">
        <span><small>{T('Typical delivery')}</small><b>{eta}</b></span>
        <span><small>{T('From')}</small><b>{T('Deira, Dubai')}</b></span>
        <span><small>{T('Tracking')}</small><b>{T('Every box')}</b></span>
        <span><small>{T('Paperwork')}</small><b>{T('Invoice + packing list')}</b></span>
      </div>
      <ol className="cdt-steps">{steps.map(([h, d], i) => <li key={h} style={{ ['--i' as string]: i } as React.CSSProperties}><i>{String(i + 1).padStart(2, '0')}</i><b>{T(h)}</b><span>{T(d)}</span></li>)}</ol>
      <div className="cdt-cats">
        <span className="cdt-k">{T('WHAT SHOPS ORDER MOST')}</span>
        <div>{cats.map(([id, n, img]) => <a key={id} href={'/shop?cat=' + id.split(',')[0]}><img src={'/assets/pose/' + img + '-480.webp'} alt="" loading="lazy" decoding="async" /><b>{T(n)}</b></a>)}</div>
      </div>
      <div className="cdt-acts">
        <button type="button" className="cdt-btn y" onClick={() => window.dispatchEvent(new CustomEvent('se:chatwith', { detail: { text: msg, subject: 'Shipping quote: ' + c.name } }))}>{T('Get a quote for')} {N}</button>
        <a className="cdt-btn" href="/shop">{T('Browse the shop')}</a>
      </div>
    </section>
  );
}
