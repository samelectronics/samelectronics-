// Converted from design/project/Sam Electronics Home v3.dc.html (12 Oct 2026); maintained by hand since.
// Home v3 section "Hero". Renders against the home page's values (`v`, from HomeV3's logic class).
'use client';
import HeroEnergy from '../HeroEnergy';
import HeroUpCirc, { type UpGeo } from '../HeroUpCirc';
import HeroKinetic from '../HeroKinetic';
import PalletDrop from '../PalletDrop';
import React from 'react';
import { type Vals, cssToObj, cx, s, t } from '@/dc/runtime';
import SEBrandLogo from '../../dc/SEBrandLogo';
import HeroSearch from '../HeroSearch';
import ShopTicker from '../ShopTicker';
import HeroIpadAd from '../HeroIpadAd';
import SEPart from '../../dc/SEPart';

// R13 (owner: phone/tablet need safe spacing, nothing may touch): on phones the devices sit a fixed safe gap under the
// text block, wherever the text ends (it changes with the language and the screen width), so they never touch.
const S_TAB = 0.8, S_PH = 0.75; // R32: the device numbers, the same as --rs in styles/resize.css
function usePhoneHeroLayout() {
  // R25 #16 tablet: the floating Samsoom button lifts just enough to clear the brand belt's buttons while they are on screen
  React.useEffect(() => {
    let raf = 0, lift = 0;
    const run = () => { raf = 0;
      const acts = document.querySelector('.hb-acts')?.parentElement, fab = document.querySelector('button[data-tour="samsoom"]');
      if (!acts || !fab) return; const a = acts.getBoundingClientRect(), f = fab.getBoundingClientRect();
      const top = f.top + lift, bottom = f.bottom + lift; let need = 0;
      if (a.bottom > top - 8 && a.top < bottom + 8 && a.right > f.left - 8 && a.left < f.right + 8) need = Math.round(bottom - a.top + 14);
      if (need !== lift) { lift = need; document.documentElement.style.setProperty('--fab-lift', lift + 'px'); } };
    const go = () => { if (!raf) raf = requestAnimationFrame(run); };
    go(); const t = window.setTimeout(go, 1500); addEventListener('scroll', go, { passive: true }); addEventListener('resize', go);
    return () => { clearTimeout(t); cancelAnimationFrame(raf); removeEventListener('scroll', go); removeEventListener('resize', go); document.documentElement.style.removeProperty('--fab-lift'); };
  }, []);
  // R28 · A19 (owner: "no 2D phone anywhere"): once the page is idle, the iPad and the phone get real 3D bodies
  // (public/se-dev-3d.js), never turned or swaying (R33 G1); until then (and without WebGL) the CSS frames stay, so the first paint is never slower
  React.useEffect(() => { let dead = false; const stops: (() => void)[] = [];
    const go = () => { if (dead) return; const ip = document.querySelector<HTMLElement>('#top [data-ipad]'), ph = document.querySelector<HTMLElement>('#top .se-reel[data-hero-dev]'); if (!ip || !ph) return;
      import(/* webpackIgnore: true */ new URL('/se-dev-3d.js', location.href).href).then(async (m) => {
        // R36 D2 (owner: "the circuits next to the iPad and the phone/tablet positions are broken; the comments PDF has
        // screenshots of how they looked"): the 3D bodies keep the exact 23 Nov composition: the iPad's -3deg and the phone's
        // +4deg lean, about the same foot, so nothing jumps when they mount and the traces still meet the iPad's edge.
        // R36 D3 ("a very very soft float, a shadow that moves with it, as if flying"): a slow rise of a few pixels, each
        // device on its own breath, its contact shadow tightening and fading as it lifts. Still no turning or swinging.
        const sh = (k: string) => document.querySelector<HTMLElement>(`#top [data-dev-sh="${k}"]`) || undefined;
        if (dead) return; stops.push(await m.mountDevice3D(ip, { yaw: 0, pitch: 0, roll: -3, sway: 0, wobble: 0, float: 6, period: 7.5, shadow: sh('ipad'), depth: 13, color: 0xcfd2d6, phase: 0 }));
        if (dead) return; stops.push(await m.mountDevice3D(ph, { yaw: 0, pitch: 0, roll: 4, sway: 0, wobble: 0, float: 8, period: 6.2, shadow: sh('phone'), depth: 20, color: 0xd6d8db, phase: 1.7, keys: [[1, 112, 56], [-1, 96, 30], [-1, 140, 46], [-1, 196, 46]] }));
        if (dead) stops.forEach((f) => f()); }).catch(() => {}); };
    const w = window as unknown as { requestIdleCallback?: (f: () => void, o?: { timeout: number }) => number };
    const t = window.setTimeout(() => (w.requestIdleCallback ? w.requestIdleCallback(go, { timeout: 2500 }) : go()), 2200);
    return () => { dead = true; clearTimeout(t); stops.forEach((f) => f()); }; }, []);
  const [up, setUp] = React.useState<UpGeo | null>(null);
  React.useEffect(() => {
    const top = document.getElementById('top'), txt = top?.querySelector<HTMLElement>('[data-hero-text]');
    if (!top || !txt) return;
    // R32: the upright board's live geometry in screen px (HeroUpCirc); devY in scene units, z = the scene's zoom
    const geo = (devY: number, z: number, Kd: number, S: number) => {
      const sc = top.querySelector<HTMLElement>('[data-hero-scene]'); if (!sc) return;
      const sr = sc.getBoundingClientRect(), tr = txt.getBoundingClientRect(), ip = top.querySelector('[data-ipad]')?.getBoundingClientRect();
      const g: UpGeo = { TR: Math.round(tr.right - sr.left), W: Math.round(top.getBoundingClientRect().width), H: Math.round(parseFloat(top.style.getPropertyValue('--hd-scene')) * z), S, z,
        M: Math.round(tr.left - sr.left), T0: Math.round(tr.top - sr.top), TE: Math.round(tr.bottom - sr.top),
        d1: Math.round((devY + 60 * Kd) * z), d2: Math.round((devY + 380 * Kd) * z), devL: Math.round((ip?.left ?? 0) - sr.left) };
      setUp((o) => (o && JSON.stringify(o) === JSON.stringify(g) ? o : g));
    };
    const set = () => {
      // R24 #23 (owner: tablet must read like the laptop, nothing tiny): an upright tablet stacks like the phone, text on top at
      // a readable size and the iPad + phone centred under it; a sideways tablet keeps the laptop composition (it fits there)
      // R32 (owner: "sideways = the laptop layout, upright = its own look")
      const tabP = window.innerWidth > 720 && window.innerWidth < 1240 && window.innerHeight > window.innerWidth;
      top.toggleAttribute('data-tabp', tabP);
      // R32 rules (styles/resize.css): one number S per upright device, tablet .8, phone .75. The hero text starts 43px x S under
      // the bar and 80px x (vw / 1440) from the side, as on the laptop. Upright tablet: the text block sits in the 1440 stage
      // (zoom zz), so it is drawn at zoom S / zz and its own px are screen px / S.
      const hb = document.querySelector('header')?.getBoundingClientRect().bottom || 100;
      if (tabP) { const z0 = top.getBoundingClientRect().width / 1440 || 0.57;
        top.style.setProperty('--hd-tz', String(S_TAB / z0)); top.style.setProperty('--hd-tl', (80 * z0) / S_TAB + 'px'); top.style.setProperty('--hd-tt', (hb + 43 * S_TAB) / S_TAB + 'px');
        // the text column is the full width between the two side margins (5.5% each, the laptop's 80 of 1440); the headline keeps
        // the laptop's proportion to its column (86px in 640) so it fills the same share of the line
        const tw = (window.innerWidth * 0.89) / S_TAB; top.style.setProperty('--hd-tw', tw + 'px'); top.style.setProperty('--hd-h1', (86 * tw) / 640 + 'px'); }
      else if (window.innerWidth <= 720) top.style.setProperty('--hd-tt', hb + 43 * S_PH + 'px');
      else top.style.removeProperty('--hd-tt');
      if (tabP) {
        top.style.removeProperty('--hd-shift');
        const zz = top.getBoundingClientRect().width / 1440 || 0.57;
        const end = (txt.getBoundingClientRect().bottom - top.getBoundingClientRect().top) / zz;
        // R27e (owner: "iPad and phone devices: proper sizes"): on a tablet the pair is drawn 1.4x (CSS, grown from its top
        // centre), so the scene, the yellow band and the brand rail make room for the taller pair
        const K = 1.4, devY = end + 96, scene = devY + 571 * K + 70 + 100; // R32: +100 at the foot for the bus, as on the laptop
        top.style.setProperty('--hd-y', devY - 178 + 'px'); top.style.setProperty('--hd-scene', scene + 'px'); top.style.setProperty('--hd-rail', scene - 860 + 'px');
        top.style.setProperty('--hd-h', Math.ceil((scene + 172 * 1.5) * zz) + 'px'); top.style.setProperty('--hd-d1', devY + 60 * K + 'px'); top.style.setProperty('--hd-d2', devY + 380 * K + 'px');
        top.setAttribute('data-up', ''); geo(devY, zz, K, S_TAB);
        return;
      }
      if (window.innerWidth > 720 && window.innerWidth < 1240) { // iPad (and a sideways phone, R32): the 1440px stage is scaled down, so the text would start under the taller header; the stage moves down just enough
        const cur = parseFloat(top.style.getPropertyValue('--hd-shift')) || 0;
        const stage = txt.offsetParent as HTMLElement | null, z = stage ? stage.getBoundingClientRect().width / 1440 : 1; // layout position, so the entrance animation cannot skew it
        const hb = document.querySelector('header')?.getBoundingClientRect().bottom || 96; // R32: from the bar's real height (iPad 96 -> 112, as before)
        const need = Math.max(0, Math.round(hb + 16 - txt.offsetTop * z));
        if (need !== cur) { top.style.setProperty('--hd-shift', need + 'px'); top.style.setProperty('--hd-shift-s', need / (z || 1) + 'px'); } // R32: the stage's own top is drawn at the stage scale
      } else { top.style.removeProperty('--hd-shift'); top.style.removeProperty('--hd-shift-s'); }
      if (window.innerWidth > 720) { top.removeAttribute('data-up'); setUp(null); ['--hd-y', '--hd-h', '--hd-scene', '--hd-rail', '--hd-d1', '--hd-d2'].forEach((k) => top.style.removeProperty(k)); return; }
      const end = (txt.getBoundingClientRect().bottom - top.getBoundingClientRect().top) / 0.5; // in scene px
      const devY = end + 84, scene = devY + 540 + 80 + 100; // R32: +100 at the foot for the bus, as on the laptop // 42px safe gap above the devices, 40px under them
      top.style.setProperty('--hd-y', devY - 178 + 'px'); top.style.setProperty('--hd-scene', scene + 'px'); top.style.setProperty('--hd-rail', scene - 860 + 'px');
      top.style.setProperty('--hd-h', Math.ceil((scene + 172 * 1.5) * 0.5) + 'px'); top.style.setProperty('--hd-d1', devY + 60 + 'px'); top.style.setProperty('--hd-d2', devY + 380 + 'px');
      top.setAttribute('data-up', ''); geo(devY, 0.5, 1, S_PH);
    };
    set(); const ro = new ResizeObserver(set); ro.observe(txt); window.addEventListener('resize', set);
    const late = window.setTimeout(set, 1800); // after the entrance animation, so the measured text box is the final one
    return () => { ro.disconnect(); window.removeEventListener('resize', set); clearTimeout(late); };
  }, []);
  return up;
}

export default function Hero({ v }: { v: Vals }) {
  const up = usePhoneHeroLayout();
  return (
    <section
      id="top"
      data-tone="dark"
      data-screen-label="01 Hero"
      data-in={v.bootOn ? undefined : ''} /* R6 §03: the power-on entrance starts when the loading screen hands over */
      onMouseMove={(e) => { // R6 §03 (reviewer's idea): a very soft light follows the cursor over the hero background
        const g = (e.currentTarget as HTMLElement).querySelector<HTMLElement>('[data-hero-glow]'), r = e.currentTarget.getBoundingClientRect(), z = Number(v.z) || 1;
        const x = (e.clientX - r.left) / z; if (g) { g.style.opacity = String(Math.max(0, Math.min(1, (r.bottom - e.clientY) / 170))); /* R16 rule 5: fades out before the hero's bottom edge, never cut */ const gx = document.documentElement.dir === 'rtl' ? 1440 - x : x, gy = (e.clientY - r.top) / z; /* R12 (owner: slow to follow): moved on the GPU with a short ease, so it keeps up */ g.style.transform = `translate3d(${(gx - Number(v.glowX || 0)).toFixed(0)}px, ${(gy - Number(v.glowY || 0)).toFixed(0)}px, 0)`; }
      }}
      style={cssToObj(`position:relative;width:100%;height:${s(v.heroH)}px;overflow:hidden;background:#1A1B1D`)}
    >
      {'\n  '}
      <div ref={v.heroRef} style={cssToObj(`position:absolute;left:0;top:0;width:1440px;height:1030px;zoom:${s(v.z)};color:#FFFFFF`)}>
        {'\n    '}
        <div data-hero-scene="" style={{ position: 'absolute', left: '0', top: '0', width: '1440px', height: '860px', overflow: 'hidden' }}>
          {'\n      '}
          <div
            style={{ position: 'absolute', inset: '0', background: 'linear-gradient(135deg,#3D3E3F 0%,#26282B 48%,#1A1B1D 100%)' /* R6 §03 D: the pre-14 Oct contrast, restored */ }}
          ></div>
          <HeroKinetic />
          {'\n      '}
          <div
            style={{
              position: 'absolute',
              inset: '0',
              opacity: '.6',
              backgroundImage:
                'linear-gradient(45deg,rgba(255,255,255,.03) 25%,transparent 25%,transparent 75%,rgba(255,255,255,.03) 75%),linear-gradient(45deg,rgba(255,255,255,.03) 25%,transparent 25%,transparent 75%,rgba(255,255,255,.03) 75%)',
              backgroundSize: '6px 6px',
              backgroundPosition: '0 0,3px 3px',
              WebkitMaskImage: 'linear-gradient(90deg,#000,transparent 55%)',
              maskImage: 'linear-gradient(90deg,#000,transparent 55%)',
            }}
          ></div>
          {'\n      '}
          <div
            style={{
              position: 'absolute',
              left: '360px',
              top: '-260px',
              width: '240px',
              height: '1400px',
              transform: 'rotate(28deg)',
              background: 'linear-gradient(90deg,transparent,rgba(255,255,255,.05),transparent)',
              pointerEvents: 'none',
            }}
          ></div>
          {'\n      '}
          <div
            data-hero-glow=""
            style={cssToObj(
              `position:absolute;left:${s(v.glowX)}px;top:${s(v.glowY)}px;width:680px;height:680px;margin:-340px 0 0 -340px;border-radius:50%;background:radial-gradient(closest-side,rgba(255,219,110,.26),rgba(247,192,50,.13) 42%,rgba(247,192,50,.05) 70%,rgba(247,192,50,0));pointer-events:none;will-change:transform,opacity;transition:transform .12s ease-out,opacity .25s linear`,
            )}
          ></div>
          {'\n      '}
          <div
            style={{
              position: 'absolute',
              inset: '0',
              clipPath: 'polygon(1000px 0,1440px 0,1440px 860px,740px 860px)',
              background: '#F7C032',
            }}
          >
            {'\n        '}
            <div
              style={{
                position: 'absolute',
                left: '760px',
                top: '60px',
                width: '760px',
                height: '720px',
                borderRadius: '50%',
                background: 'radial-gradient(closest-side,#F7C032 0%,rgba(247,192,50,.8) 35%,rgba(247,192,50,0) 100%)',
              }}
            ></div>
            {'\n        '}
            <div
              style={{
                position: 'absolute',
                inset: '0',
                backgroundImage: 'repeating-linear-gradient(0deg,rgba(255,255,255,.07) 0 1px,transparent 1px 4px)',
              }}
            ></div>
            {'\n      '}
          </div>
          {'\n      '}
          <svg
            viewBox="0 0 1440 860"
            width="1440"
            height="860"
            style={{ position: 'absolute', left: '0', top: '0', pointerEvents: 'none' }}
            fill="none"
            strokeLinecap="round"
            strokeLinejoin="round"
          >
            {'\n        '}
            <g clipPath="url(#seDarkSide)" stroke="rgba(247,192,50,.50)" strokeWidth="2">
              <path d="M36 78 V112 L22 126 V560 L36 574" pathLength="1" className="hero-board-trace no-draw"></path>
              <path d="M760 600 H790 L810 580 H910" pathLength="1" className="hero-board-trace"></path>
            </g>
            {'\n        '}
            <g clipPath="url(#seDarkSide)" stroke="rgba(247,192,50,.45)">
              {'\n          '}
              <path d="M760 640 V660 L780 680 H910" pathLength="1" className="hero-board-trace" strokeWidth="2"></path>
              {'\n          '}
              <path d="M760 104 V150 L790 180 H820 L860 220 H910" pathLength="1" className="hero-board-trace" strokeWidth="2"></path>
              {'\n          '}
              <path d="M790 300 H810 L830 280 V250 L850 230 H910" pathLength="1" className="hero-board-trace" strokeWidth="1.5"></path>
              {'\n          '}
              <path d="M760 420 H780 L800 400 H910" pathLength="1" className="hero-board-trace" strokeWidth="1"></path>
              {'\n          '}
              <path d="M0 810 H140 L170 780 H430 L460 810 H620 L650 780 H700" pathLength="1" className="hero-board-trace" strokeWidth="2.5"></path>
              {'\n          '}
              <path d="M0 822 H136 L166 792 H300" pathLength="1" className="hero-board-trace" strokeWidth="1"></path>
              {'\n          '}
              <path d="M260 860 V836 L280 816" pathLength="1" className="hero-board-trace" strokeWidth="1"></path>
              <path d="M540 860 V840 L560 820 H600" pathLength="1" className="hero-board-trace" strokeWidth="1"></path>
              {'\n          '}
              <path d="M0 250 H18 L30 262 V440" pathLength="1" className="hero-board-trace no-draw" strokeWidth="1.5"></path>
              <path d="M0 470 H12 V690 L30 708 V740" pathLength="1" className="hero-board-trace" strokeWidth="1"></path>
              {'\n          '}
              <path d="M820 60 H880 L910 30" pathLength="1" className="hero-board-trace" strokeWidth="4" stroke="rgba(247,192,50,.15)"></path>
              {'\n        '}
            </g>
            {'\n        '}
            <g stroke="rgba(61,62,63,.26)">
              {'\n          '}
              <path d="M1440 120 H1340 L1300 160 H1236" pathLength="1" className="hero-board-trace" strokeWidth="2.5"></path>
              {'\n          '}
              <path d="M1440 170 H1406 L1392 184" pathLength="1" className="hero-board-trace" strokeWidth="2"></path>
              <path d="M1440 182 H1410 L1400 192" pathLength="1" className="hero-board-trace" strokeWidth="1"></path>
              {'\n          '}
              <path d="M1440 400 H1416 L1400 416 V470" pathLength="1" className="hero-board-trace" strokeWidth="2"></path>
              {'\n          '}
              <path d="M1030 806 L1014 822 V860" pathLength="1" className="hero-board-trace" strokeWidth="2.5"></path>
              <path d="M1300 812 L1314 826 V860" pathLength="1" className="hero-board-trace" strokeWidth="2.5"></path>
              {'\n          '}
              <path d="M1440 620 H1420 L1404 636 V700" pathLength="1" className="hero-board-trace" strokeWidth="1"></path>
              <path d="M1020 0 V98 L1048 126 H1240" pathLength="1" className="hero-board-trace" strokeWidth="1.5"></path>
              {'\n          '}
              <path d="M1440 100 H1340" pathLength="1" className="hero-board-trace" strokeWidth="1"></path>
              <path d="M1440 770 H1380 L1360 790 V860" pathLength="1" className="hero-board-trace" strokeWidth="4" stroke="rgba(26,27,29,.12)"></path>
              {'\n        '}
            </g>
            {'\n        '}
            <defs>
              <clipPath id="seDarkSide">
                <polygon points="0,0 1000,0 740,860 0,860"></polygon>
              </clipPath>
              <clipPath id="seLightSide">
                <polygon points="1000,0 1440,0 1440,860 740,860"></polygon>
              </clipPath>
            </defs>
            <line x1="960" y1="0" x2="660" y2="860" stroke="#F7C032" strokeWidth="16" opacity=".14" style={{ display: 'none' /* R12 (owner): the pulsing shadow on the diagonal is gone */ }}></line>
            <line x1="960" y1="0" x2="660" y2="860" stroke="#F7C032" strokeWidth="7" opacity=".3" style={{ display: 'none' /* R12 (owner): the pulsing shadow on the diagonal is gone */ }}></line
            >
            <line
              x1="960"
              y1="0"
              x2="660"
              y2="860"
              stroke="#F7C032"
              strokeWidth="3"
              style={{ display: 'none' }}
            ></line>
            {'\n        '}
            {/* R33 G1: the traces that run toward the iPad cross the diagonal in graphite and tuck under the iPad */}
            <g clipPath="url(#seLightSide)" stroke="rgba(38,40,43,.55)" strokeWidth="2" fill="none">
              <path d="M760 600 H790 L810 580 H910"></path>
              <path d="M760 640 V660 L780 680 H910"></path>
              <path d="M760 104 V150 L790 180 H820 L860 220 H910" strokeWidth="2"></path>
              <path d="M790 300 H810 L830 280 V250 L850 230 H910" strokeWidth="1.5"></path>
              <path d="M760 420 H780 L800 400 H910" strokeWidth="1"></path>
            </g>
            <g className="hero-board-pads" clipPath="url(#seDarkSide)" fill="#f7c032">
              {'\n          '}
              <circle cx="22" cy="126" r="5"></circle>
              <circle cx="36" cy="574" r="5"></circle>
              {/* R33 G1: traces near the iPad run on under it (no pad ends in open air beside it) */}<circle cx="760" cy="600" r="5"></circle>
                                          <circle cx="760" cy="104" r="4"></circle>
              <circle cx="790" cy="180" r="3.5"></circle>
                                          <circle cx="760" cy="420" r="3.5"></circle>
              <circle cx="170" cy="780" r="4"></circle>
              <circle cx="460" cy="810" r="4"></circle>
              <circle cx="700" cy="780" r="5"></circle>
              <circle cx="300" cy="792" r="3"></circle>
              <circle cx="30" cy="262" r="3.5"></circle>
              <circle cx="30" cy="440" r="4"></circle>
              <circle cx="30" cy="740" r="3.5"></circle>
              {'\n        '}
            </g>
            {'\n        '}
            <g className="hero-board-pads" fill="#26282b">
              {'\n          '}
              <circle cx="1300" cy="160" r="4.5"></circle>
              <circle cx="1392" cy="184" r="4"></circle>
              <circle cx="1400" cy="416" r="4"></circle>
              <circle cx="1030" cy="806" r="4.5"></circle>
              <circle cx="1300" cy="812" r="4.5"></circle>
              <circle cx="1404" cy="636" r="3.5"></circle>
              <circle cx="1048" cy="126" r="3.5"></circle>
              <circle cx="1240" cy="126" r="3.5"></circle>
              <circle cx="1340" cy="100" r="3"></circle>
              <circle cx="1360" cy="790" r="3.5"></circle>
              {'\n        '}
            </g>
            {'\n      '}
          </svg>
          {/* R27c (owner: "phone circuits are reduced as hell and not on the sides"): the laptop drawing is a 1440px stage, so on
              phones it was shrunk to half and only its left part showed. Phones get their own traces down BOTH edges, drawn at the
              laptop's on-screen thickness (4 units in this 0.5x scene = 2px, as on laptop), with pads and stubs into the gaps. */}
          <svg className="hero-ph-circ l" viewBox="0 0 120 1930" width="120" height="1930" aria-hidden="true" fill="none" stroke="rgba(247,192,50,.55)" strokeWidth="4" strokeLinecap="round" strokeLinejoin="round">
            <path d="M0 150 H22 L40 168 V560 L24 576 V840" pathLength="1" className="hero-board-trace" />
            <path d="M0 620 H10 L28 638 V760" pathLength="1" className="hero-board-trace" />
            <path d="M0 900 H30 L52 922 H96" pathLength="1" className="hero-board-trace" />
            <path d="M0 980 H18 L36 998 V1240 L20 1256 V1330" pathLength="1" className="hero-board-trace" />
            <path d="M40 400 H70 L86 384 H110" pathLength="1" className="hero-board-trace" />
            <path d="M24 1110 H60 L76 1126 H104" pathLength="1" className="hero-board-trace" />
            <circle cx="40" cy="168" r="5" fill="#26282B" stroke="rgba(247,192,50,.8)" strokeWidth="3" />
            <circle cx="24" cy="840" r="5" fill="#26282B" stroke="rgba(247,192,50,.8)" strokeWidth="3" />
            <circle cx="28" cy="760" r="5" fill="#26282B" stroke="rgba(247,192,50,.8)" strokeWidth="3" />
            <circle cx="96" cy="922" r="5" fill="#26282B" stroke="rgba(247,192,50,.8)" strokeWidth="3" />
            <circle cx="20" cy="1330" r="5" fill="#26282B" stroke="rgba(247,192,50,.8)" strokeWidth="3" />
            <circle cx="110" cy="384" r="5" fill="#26282B" stroke="rgba(247,192,50,.8)" strokeWidth="3" />
            <circle cx="104" cy="1126" r="5" fill="#26282B" stroke="rgba(247,192,50,.8)" strokeWidth="3" />
          </svg>
          <svg className="hero-ph-circ r" viewBox="0 0 120 1930" width="120" height="1930" aria-hidden="true" fill="none" stroke="rgba(247,192,50,.55)" strokeWidth="4" strokeLinecap="round" strokeLinejoin="round">
            <path d="M 120 260 H 94 L 76 278 V 700 L 92 716 V 880" pathLength="1" className="hero-board-trace" />
            <path d="M 120 1040 H 98 L 80 1058 V 1300" pathLength="1" className="hero-board-trace" />
            <path d="M 60 520 H 86" pathLength="1" className="hero-board-trace" />
            <path d="M 90 760 H 46 L 28 742 H 8" pathLength="1" className="hero-board-trace" />
            <path d="M 106 1180 H 64 L 46 1198 H 20" pathLength="1" className="hero-board-trace" />
            <circle cx="76" cy="278" r="5" fill="#26282B" stroke="rgba(247,192,50,.8)" strokeWidth="3" />
            <circle cx="92" cy="880" r="5" fill="#26282B" stroke="rgba(247,192,50,.8)" strokeWidth="3" />
            <circle cx="80" cy="1300" r="5" fill="#26282B" stroke="rgba(247,192,50,.8)" strokeWidth="3" />
            <circle cx="8" cy="742" r="5" fill="#26282B" stroke="rgba(247,192,50,.8)" strokeWidth="3" />
            <circle cx="20" cy="1198" r="5" fill="#26282B" stroke="rgba(247,192,50,.8)" strokeWidth="3" />
          </svg>
            <HeroEnergy />
            {up ? <HeroUpCirc g={up} /> : null}
          {'\n\n      '}
          {/* R6 Part D: the device group (shadows, light, iPad, phone). In Arabic it changes side as one block and keeps its composition */}
          <div data-hero-group="" style={{ position: 'absolute', inset: '0' }}>
          {/* R16 (owner: "the shadow does a straight-line effect and a 25% cartoon dark grey"): the flat skewed slabs and the two hard
              lines are gone; each device now stands on one soft contact shadow (tight and dark at the foot, wide and warm around it),
              all radial, no straight edges */}
          <div aria-hidden="true" style={{ position: 'absolute', left: '700px', top: '640px', width: '760px', height: '170px', borderRadius: '50%', background: 'radial-gradient(closest-side,rgba(96,62,0,.30),rgba(96,62,0,.12) 55%,rgba(96,62,0,0))', filter: 'blur(10px)' }}></div>
          <div aria-hidden="true" data-dev-sh="ipad" style={{ position: 'absolute', left: '812px', top: '690px', width: '440px', height: '56px', borderRadius: '50%', background: 'radial-gradient(closest-side,rgba(26,27,29,.46),rgba(26,27,29,.16) 60%,rgba(26,27,29,0))', filter: 'blur(7px)' }}></div>
          <div aria-hidden="true" data-dev-sh="phone" style={{ position: 'absolute', left: '1174px', top: '709px', width: '223px', height: '40px', borderRadius: '50%', background: 'radial-gradient(closest-side,rgba(26,27,29,.34),rgba(26,27,29,.12) 52%,rgba(26,27,29,0))', filter: 'blur(9px)' }}></div>
          {'\n\n      '}
          <div
            data-ipad="1"
            data-hero-dev=""
            style={{
              position: 'absolute',
              left: '836px',
              top: '178px',
              width: '384px',
              height: '540px',
              zIndex: '3',
              transform: 'rotate(-3deg)',
              transformOrigin: '50% 100%',
            }}
          >
            {/* R6 §03 D: the frame's chamfer catches a light that slides as the page scrolls */}
            <span className="se-chamfer" aria-hidden="true" style={{ borderRadius: '30px' }} />
            <div
              style={{
                position: 'absolute',
                left: '7px',
                top: '9px',
                right: '-7px',
                bottom: '-9px',
                borderRadius: '32px',
                background: 'linear-gradient(160deg,#9A9FA6,#5E636A 50%,#3D4045)',
              }}
            ></div>
            {'\n        '}
            <div
              style={{
                position: 'absolute',
                inset: '0',
                borderRadius: '32px',
                background: 'linear-gradient(115deg,#FFFFFF 0%,#D2D5D9 7%,#9A9FA6 32%,#E1E3E6 60%,#9DA1A6 100%)',
                boxShadow:
                  'inset 0 1.5px 0 rgba(255,255,255,.95),inset 1.5px 0 0 rgba(255,255,255,.8),inset 0 -1.5px 0 rgba(26,27,29,.35),0 0 0 1px rgba(26,27,29,.2)',
              }}
            >
              {'\n          '}
              <span
                style={{
                  position: 'absolute',
                  right: '64px',
                  top: '-3.5px',
                  width: '46px',
                  height: '4px',
                }}
                className="se-hwb se-hwb-t"
              ></span>
              {'\n          '}
              <div data-hero-screen="" style={{ position: 'absolute', inset: '4px', borderRadius: '28px', background: '#08090A', overflow: 'hidden' }}>
                {/* 14 Oct §05 C/D: the iPad sweeps first (phone 2.7s later, never together); real glass on top */}
                <span className="se-glass" style={{ zIndex: 5 }}></span>
                <span className="se-glass-sweep" style={{ zIndex: 6, animationDelay: '0s', ['--d' as string]: '300px', ['--sw' as string]: v.sweepIp } as React.CSSProperties}></span>
                {/* R12 (owner): the iPad shows our real shop, browsing slowly: pause, scroll, pause, back to the top */}
                <HeroIpadAd />
                <div
                  style={{
                    position: 'absolute',
                    inset: '13px',
                    borderRadius: '16px',
                    background: '#F2F3F4',
                    overflow: 'hidden',
                    color: '#26282B',
                    contain: 'layout paint',
                  }}
                >
                  {'\n              '}
                  <div
                    style={{
                      display: 'flex',
                      justifyContent: 'space-between',
                      alignItems: 'center',
                      height: '22px',
                      padding: '0 14px',
                      fontSize: '11px',
                      fontWeight: '600',
                    }}
                  >
                    <span>{t(v.clock)}</span>
                    <span style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
                      {/* R6 §03 E: signal and wifi flicker now and then; the battery drains, then charges with the bolt */}
                      <span className="ipf-sig" style={{ display: 'flex', alignItems: 'flex-end', gap: '1.5px' }}>
                        <span style={{ width: '3px', height: '4px', background: '#26282B' }}></span>
                        <span style={{ width: '3px', height: '6px', background: '#26282B' }}></span>
                        <span style={{ width: '3px', height: '8px', background: '#26282B' }}></span>
                        <span style={{ width: '3px', height: '10px', background: '#26282B' }}></span>
                      </span>
                      <svg className="ipf-wifi" width="12" height="9" viewBox="0 0 24 18" fill="#26282B" aria-hidden="true"><path d="M12 18l3.5-4.2a5.5 5.5 0 0 0-7 0z" /><path className="w2" d="M12 9.5a10 10 0 0 1 6.4 2.3l2-2.4a13 13 0 0 0-16.8 0l2 2.4A10 10 0 0 1 12 9.5z" /><path className="w3" d="M12 3a16.5 16.5 0 0 1 10.6 3.8l2-2.4A19.6 19.6 0 0 0-0.6 4.4l2 2.4A16.5 16.5 0 0 1 12 3z" /></svg>
                      <span
                        style={{
                          width: '20px',
                          height: '9px',
                          borderRadius: '3px',
                          border: '1.5px solid #26282B',
                          boxSizing: 'border-box',
                          padding: '1px',
                          position: 'relative',
                        }}
                      >
                        <svg className="ipf-bolt" width="7" height="9" viewBox="0 0 10 14" aria-hidden="true"><path d="M6 0 0 8h4l-1 6 6-8H5z" fill="#F7C032" stroke="#26282B" strokeWidth=".8" /></svg>
                        <span className="ipf-batt" style={{ display: 'block', width: '80%', height: '100%', borderRadius: '1px', background: '#26282B' }}></span>
                      </span>
                    </span>
                  </div>
                  {'\n              '}
                  <div
                    style={{
                      display: 'flex',
                      alignItems: 'center',
                      gap: '9px',
                      height: '44px',
                      padding: '0 12px',
                      background: '#FFFFFF',
                      borderBottom: '1px solid rgba(26,27,29,.06)',
                    }}
                  >
                    {'\n                '}
                    <span
                      style={{
                        width: '24px',
                        height: '24px',
                        borderRadius: '50%',
                        overflow: 'hidden',
                        flex: 'none',
                        boxShadow: '0 0 0 1.5px #F7C032',
                      }}
                    >
                      <img src="/assets/se-logo-128.webp" alt="" style={{ width: '100%', height: '100%', display: 'block' }} />
                    </span>
                    {'\n                '}
                    <span style={{ display: 'flex', flexDirection: 'column', gap: '1px' }}>
                      <span style={{ fontFamily: "'Space Grotesk',sans-serif", fontWeight: '700', fontSize: '13px', lineHeight: '1' }}>
                        Live inventory
                      </span>
                      <span
                        style={{
                          display: 'flex',
                          alignItems: 'center',
                          gap: '4px',
                          fontFamily: "'JetBrains Mono',monospace",
                          fontSize: '8px',
                          color: '#2BB673',
                        }}
                      >
                        <span
                          style={{
                            width: '5px',
                            height: '5px',
                            borderRadius: '50%',
                            background: '#2BB673',
                            animation: 'seBlinkDot 1.4s steps(1) infinite',
                          }}
                        ></span>
                        SYNCED · LIVE
                      </span>
                    </span>
                    {'\n                '}
                    <span
                      style={{
                        flex: '1',
                        display: 'flex',
                        alignItems: 'center',
                        gap: '6px',
                        height: '26px',
                        padding: '0 10px',
                        borderRadius: '9px',
                        background: '#F2F3F4',
                        fontSize: '11px',
                        color: '#8C9096',
                      }}
                    >
                      <svg width="11" height="11" viewBox="0 0 24 24" fill="none" stroke="#5E6064" strokeWidth="2.4">
                        <circle cx="11" cy="11" r="7"></circle>
                        <path d="m20 20-3.5-3.5"></path>
                      </svg>
                      {t(v.ipQuery)}
                    </span>
                    {'\n                '}
                    <span data-ipcart="1" style={{ position: 'relative', display: 'flex' }}>
                      <svg width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="#26282B" strokeWidth="2">
                        <path d="M6 2 3 6v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2V6l-3-4z"></path>
                        <path d="M3 6h18"></path>
                        <path d="M16 10a4 4 0 0 1-8 0"></path>
                      </svg>
                      <span
                        style={{
                          position: 'absolute',
                          top: '-6px',
                          right: '-7px',
                          minWidth: '15px',
                          height: '15px',
                          borderRadius: '8px',
                          background: '#F7C032',
                          fontSize: '9px',
                          fontWeight: '700',
                          overflow: 'hidden',
                        }}
                      >
                        <span
                          key={v.ipCartN}
                          style={cssToObj(
                            `display:flex;flex-direction:column;align-items:center;transform:translateY(-15px);animation:${s(v.ipOdo)}`,
                          )}
                        >
                          <span style={{ display: 'block', height: '15px', lineHeight: '15px' }}>{t(v.ipCartP)}</span>
                          <span style={{ display: 'block', height: '15px', lineHeight: '15px' }}>{t(v.ipCartN)}</span>
                        </span>
                      </span>
                    </span>
                    {'\n              '}
                  </div>
                  {'\n              '}
                  <div style={{ display: 'flex', gap: '5px', padding: '9px 12px 8px' }}>
                    {(Array.isArray(v.ipChips) ? v.ipChips : []).map((__it: any, __i: number) => {
                      const v2 = { ...v, c: __it, $index: __i };
                      return ((v: Vals) => (
                        <React.Fragment key={__i}>
                          <span
                            style={cssToObj(
                              `padding:5px 8px;border-radius:7px;background:${s(v.c?.bg)};color:${s(v.c?.ink)};font-size:10px;font-weight:600;box-shadow:0 0 0 1px rgba(26,27,29,.08);transition:background .3s,color .3s;white-space:nowrap`,
                            )}
                          >
                            {t(v.c?.c)}
                          </span>
                        </React.Fragment>
                      ))(v2);
                    })}
                  </div>
                  {'\n              '}
                  <div
                    style={cssToObj(
                      `position:absolute;left:12px;right:12px;bottom:8px;display:flex;align-items:center;gap:8px;height:26px;padding:0 10px;border-radius:9px;background:#26282B;color:#FFFFFF;font-size:10.5px;box-shadow:0 8px 18px rgba(0,0,0,.22);z-index:2;opacity:${s(v.ipToastO)};transform:translateY(${s(v.ipToastY)}px);transition:opacity .35s cubic-bezier(.16,1,.3,1),transform .35s cubic-bezier(.16,1,.3,1)`,
                    )}
                  >
                    <span
                      style={{
                        display: 'grid',
                        placeItems: 'center',
                        width: '16px',
                        height: '16px',
                        flex: 'none',
                        borderRadius: '50%',
                        background: '#F7C032',
                        color: '#26282B',
                        fontSize: '10px',
                        fontWeight: '700',
                      }}
                    >
                      ✓
                    </span>
                    <span style={{ whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>
                      {'Added · '}
                      {t(v.ipToastName)}
                    </span>
                  </div>
                  {'\n              '}
                  <div
                    data-ipgrid="1"
                    style={{
                      position: 'absolute',
                      left: '0',
                      right: '0',
                      top: '106px',
                      bottom: '0',
                      overflow: 'hidden',
                      padding: '0 12px',
                    }}
                  >
                    {'\n                '}
                    <div style={cssToObj(`display:grid;grid-template-columns:1fr 1fr;gap:9px;will-change:transform;animation:${s(v.ipAnim)} infinite`)}>
                      {'\n                  '}
                      {(Array.isArray(v.ipCards) ? v.ipCards : []).map((__it: any, __i: number) => {
                        const v2 = { ...v, p: __it, $index: __i };
                        if (__it && __it.banner)
                          return (
                            <div key={__i} className={'ipb ' + __it.tone + (__it.line ? ' line' : '')} aria-hidden="true">
                              <span className="ipb-t">
                                <small>{__it.k}</small>
                                <b>{__it.h}</b>
                                <em>{__it.l}</em>
                              </span>
                              {__it.img ? <img src={__it.img} alt="" /> : null}
                              <i className="ipb-sweep" />
                            </div>
                          );
                        return ((v: Vals) => (
                          <React.Fragment key={__i}>
                            {'\n                    '}
                            <div
                              data-ipcard="1"
                              data-name={v.p?.title}
                              style={cssToObj(
                                `height:186px;box-sizing:border-box;display:flex;flex-direction:column;gap:5px;padding:6px;border-radius:12px;background:#FFFFFF;box-shadow:${s(v.p?.ring)};transition:box-shadow .3s`,
                              )}
                            >
                              {'\n                      '}
                              <div
                                data-ipimg="1"
                                style={{
                                  position: 'relative',
                                  height: '108px',
                                  borderRadius: '8px',
                                  background: 'radial-gradient(80% 90% at 50% 35%,#FFFFFF,#E7E8EA)',
                                  display: 'grid',
                                  placeItems: 'center',
                                  overflow: 'hidden',
                                }}
                              >
                                {'\n                        '}
                                {v.p?.lib ? (
                                  <>
                                    <span
                                      style={{
                                        position: 'absolute',
                                        left: '50%',
                                        top: '50%',
                                        width: '80px',
                                        height: '80px',
                                        margin: '-40px 0 0 -40px',
                                      }}
                                    >
                                      <img
                                        src={v.p?.img}
                                        alt=""
                                        style={cssToObj(
                                          `position:absolute;left:${s(v.p?.f?.l)}px;top:${s(v.p?.f?.t)}px;width:${s(v.p?.f?.w)}px;height:${s(v.p?.f?.h)}px;display:block;filter:drop-shadow(0 6px 6px rgba(90,74,46,.22))`,
                                        )}
                                      />
                                    </span>
                                  </>
                                ) : null}
                                {v.p?.css ? (
                                  <>
                                    <SEPart kind={v.p?.kind} size={112} shot={v.p?.shot} />
                                  </>
                                ) : null}
                                {'\n                        '}
                                <span
                                  data-ipchip="1"
                                  style={{
                                    position: 'absolute',
                                    left: '5px',
                                    top: '5px',
                                    padding: '2px 5px',
                                    borderRadius: '5px',
                                    background: '#26282B',
                                    color: '#F7C032',
                                    fontFamily: "'JetBrains Mono',monospace",
                                    fontSize: '8px',
                                    fontWeight: '600',
                                    whiteSpace: 'nowrap',
                                  }}
                                >
                                  {t(v.p?.grade)}
                                </span>
                                <span
                                  data-ipplus="1"
                                  style={{
                                    position: 'absolute',
                                    right: '5px',
                                    bottom: '5px',
                                    width: '20px',
                                    height: '20px',
                                    borderRadius: '50%',
                                    background: '#26282B',
                                    color: '#FFFFFF',
                                    display: 'grid',
                                    placeItems: 'center',
                                    fontSize: '14px',
                                    fontWeight: '600',
                                    lineHeight: '1',
                                    boxShadow: '0 2px 6px rgba(26,27,29,.25)',
                                  }}
                                >
                                  +
                                </span>
                                {'\n                      '}
                              </div>
                              {'\n                      '}
                              <span
                                style={{ fontSize: '10.5px', fontWeight: '600', lineHeight: '1.25', height: '26px', overflow: 'hidden' }}
                              >
                                {t(v.p?.title)}
                              </span>
                              {'\n                      '}
                              <span style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                                <span style={{ fontFamily: "'JetBrains Mono',monospace", fontSize: '10.5px', fontWeight: '600' }}>
                                  {t(v.p?.price)}
                                </span>
                                <span style={{ display: 'flex', alignItems: 'center', gap: '4px', fontSize: '8.5px', color: '#5E6064' }}>
                                  <span style={{ display: 'flex', alignItems: 'flex-end', gap: '1.5px' }}>
                                    {(Array.isArray(v.p?.bars) ? v.p?.bars : []).map((__it: any, __i: number) => {
                                      const v2 = { ...v, b: __it, $index: __i };
                                      return ((v: Vals) => (
                                        <React.Fragment key={__i}>
                                          <span
                                            style={cssToObj(`width:2.5px;height:${s(v.b?.h)}px;border-radius:1px;background:${s(v.b?.c)}`)}
                                          ></span>
                                        </React.Fragment>
                                      ))(v2);
                                    })}
                                  </span>
                                  {t(v.p?.stock)}
                                </span>
                              </span>
                              {'\n                    '}
                            </div>
                            {'\n                  '}
                          </React.Fragment>
                        ))(v2);
                      })}
                      {'\n                '}
                    </div>
                    {'\n                \n              '}
                  </div>
                  {'\n            '}
                </div>
                {'\n            '}
                <div
                  style={{
                    position: 'absolute',
                    inset: '0',
                    background: 'linear-gradient(118deg,rgba(255,255,255,.2) 0%,rgba(255,255,255,.04) 28%,rgba(255,255,255,0) 29%)',
                    pointerEvents: 'none',
                  }}
                ></div>
                {'\n            '}
                <span
                  style={{
                    position: 'absolute',
                    left: '50%',
                    top: '5px',
                    width: '6px',
                    height: '6px',
                    marginLeft: '-3px',
                    borderRadius: '50%',
                    background: '#26282B',
                    boxShadow: 'inset 0 0 0 1.5px #3D3E3F',
                  }}
                ></span>
                {'\n          '}
              </div>
              {'\n        '}
            </div>
            {'\n      '}
          </div>
          {'\n\n      '}
          <div
            ref={v.reelCtl?.ref}
            className="se-reel"
            onMouseEnter={v.reelCtl?.enter}
            onMouseLeave={v.reelCtl?.leave}
            onClick={v.reelCtl?.poster}
            role="region"
            aria-label="Phone ads: hover to pause, click for the poster"
            data-hero-dev=""
            style={{
              position: 'absolute',
              left: '1170px',
              top: '292px',
              width: '212px',
              height: '436px',
              zIndex: '4',
              transform: 'rotate(4deg)',
              transformOrigin: '50% 100%',
              cursor: 'pointer',
            }}
          >
            <span className="se-chamfer" aria-hidden="true" style={{ borderRadius: '36px' }} />
            <div
              style={{
                position: 'absolute',
                left: '6px',
                top: '8px',
                right: '-6px',
                bottom: '-8px',
                borderRadius: '38px',
                background: 'linear-gradient(160deg,#9A9FA6,#5E636A 50%,#3D4045)',
              }}
            ></div>
            {'\n        '}
            <div
              style={{
                position: 'absolute',
                inset: '0',
                borderRadius: '38px',
                background: 'linear-gradient(115deg,#FFFFFF 0%,#D2D5D9 7%,#868B92 34%,#D9DCE0 66%,#8E939A 100%)',
                boxShadow:
                  'inset 0 1.5px 0 rgba(255,255,255,.95),inset 1.5px 0 0 rgba(255,255,255,.8),inset 0 -1.5px 0 rgba(26,27,29,.35),0 0 0 1px rgba(26,27,29,.22),0 0 70px rgba(247,192,50,.4)',
              }}
            >
              {'\n          '}
              <span
                style={{
                  position: 'absolute',
                  right: '-3.5px',
                  top: '112px',
                  width: '4px',
                  height: '56px',
                }}
                className="se-hwb se-hwb-r"
              ></span>
              <span
                style={{
                  position: 'absolute',
                  left: '-3.5px',
                  top: '96px',
                  width: '4px',
                  height: '30px',
                }}
                className="se-hwb se-hwb-l"
              ></span>
              {'\n          '}
              <div data-hero-screen="" style={{ position: 'absolute', inset: '3px', borderRadius: '35px', background: '#08090A', overflow: 'hidden' }}>
                {'\n            '}
                <div style={{ position: 'absolute', inset: '7px', borderRadius: '29px', overflow: 'hidden', background: '#26282B' }}>
                  {'\n              '}
                  <div data-se-reel="1" style={{ position: 'absolute', inset: '0', zIndex: '0' }}>
                    {'\n                '}
                    {(Array.isArray(v.reel) ? v.reel : []).map((__it: any, __i: number) => {
                      const v2 = { ...v, a: __it, $index: __i };
                      return ((v: Vals) => (
                        <React.Fragment key={__i}>
                          {'\n                  '}
                          <div
                            data-card={v.a?.kind}
                            style={cssToObj(
                              `position:absolute;left:0;top:0;width:192px;height:416px;overflow:hidden;background:${s(v.a?.bg)};color:${s(v.a?.ink)};animation:${s(v.a?.aCard)}`,
                            )}
                          >
                            {'\n                    '}
                            <span
                              className="se-ad-k"
                              style={cssToObj(
                                `position:absolute;left:9%;top:62px;font-family:'JetBrains Mono',monospace;font-size:8.6px;font-weight:600;letter-spacing:.15em;line-height:1;white-space:nowrap;color:${s(v.a?.kick)};opacity:${s(v.a?.kickO)}`,
                              )}
                            >
                              <span style={cssToObj(`display:block;animation:${s(v.a?.aEb)}`)}>{t(v.a?.k)}</span>
                            </span>
                            {'\n                    '}
                            <div
                              className="se-ad-t"
                              style={{
                                position: 'absolute',
                                left: '9%',
                                top: '77px',
                                display: 'flex',
                                flexDirection: 'column',
                                fontFamily: "'Space Grotesk',sans-serif",
                                fontWeight: '700',
                                fontSize: '20.2px',
                                lineHeight: '1.05',
                                letterSpacing: '-.025em',
                                whiteSpace: 'nowrap',
                              }}
                            >
                              {'\n                      '}
                              <span style={{ display: 'block', overflow: 'hidden', paddingBottom: '2px', marginBottom: '-2px' }}>
                                <span style={cssToObj(`display:block;animation:${s(v.a?.aL1)}`)}>{t(v.a?.l1)}</span>
                              </span>
                              {'\n                      '}
                              <span style={{ display: 'block', overflow: 'hidden', paddingBottom: '2px', marginBottom: '-2px' }}>
                                <span style={cssToObj(`display:block;animation:${s(v.a?.aL2)}`)}>{t(v.a?.l2)}</span>
                              </span>
                              {'\n                    '}
                            </div>
                            {'\n                    '}
                            <span
                              style={cssToObj(
                                `position:absolute;left:${s(v.a?.gL)}px;top:${s(v.a?.gT)}px;width:${s(v.a?.gD)}px;height:${s(v.a?.gD)}px;border-radius:50%;background:${s(v.a?.glow)};animation:${s(v.a?.aFade)};translate:0 ${s(v.a?.dy)}px`,
                              )}
                            ></span>
                            {'\n                    '}
                            <span
                              style={cssToObj(
                                `position:absolute;left:${s(v.a?.sL)}px;top:${s(v.a?.sT)}px;width:${s(v.a?.sW)}px;height:18px;margin-top:-3px;border-radius:50%;background:radial-gradient(closest-side,${s(v.a?.shc)},rgba(0,0,0,0));filter:blur(6px);opacity:.9;animation:${s(v.a?.aFade)};translate:0 ${s(v.a?.dy)}px`,
                              )}
                            ></span>
                            {'\n                    '}
                            <div style={cssToObj(`position:absolute;inset:0;transform-origin:96px 229px;animation:${s(v.a?.aProd)};translate:0 ${s(v.a?.dy)}px`)}>
                              {'\n                      '}
                              <div style={cssToObj(`position:absolute;inset:0;transform-origin:96px 229px;animation:${s(v.a?.aHold)}`)}>
                                {'\n                        '}
                                <div
                                  className="se-idle"
                                  style={{ position: 'absolute', inset: '0', transformOrigin: '96px 229px', transform: 'none' }}
                                >
                                  {'\n                          '}
                                  {v.a?.isLib ? (
                                    <>
                                      {'\n                            '}
                                      <div
                                        style={cssToObj(
                                          `position:absolute;left:${s(v.a?.f?.l)}px;top:${s(v.a?.f?.t)}px;width:${s(v.a?.f?.w)}px;height:${s(v.a?.f?.h)}px;transform:${s(v.a?.straight)};transform-origin:${s(v.a?.so)}`,
                                        )}
                                      >
                                        {'\n                              '}
                                        <img
                                          src={v.a?.img}
                                          alt=""
                                          style={cssToObj(
                                            `position:absolute;inset:0;width:100%;height:100%;display:block;filter:none` /* R12 (owner: two shadows): one shadow only, the soft floor shadow below */,
                                          )}
                                        />
                                        {'\n                              '}
                                        {v.a?.fix ? (
                                          <>
                                            <img className="se-rep-fix" src={v.a.fix} alt="" style={{ animation: v.a.aFix }} />
                                            <span className="se-rep-beam" style={{ animation: v.a.aBeam }} />
                                          </>
                                        ) : null /* owner (27 Oct): cracked → yellow repair sweep → repaired phone boots */}
                                        <span
                                          style={cssToObj(
                                            `position:absolute;inset:0;overflow:hidden;-webkit-mask-image:url('${s(v.a?.img)}');mask-image:url('${s(v.a?.img)}');-webkit-mask-size:100% 100%;mask-size:100% 100%`,
                                          )}
                                        >
                                          <span
                                            style={cssToObj(
                                              `position:absolute;top:-20%;bottom:-20%;left:0;width:45%;background:linear-gradient(100deg,rgba(255,255,255,0),rgba(255,255,255,.5),rgba(255,255,255,0));animation:${s(v.a?.aSheen)}`,
                                            )}
                                          ></span>
                                        </span>
                                        {'\n                            '}
                                      </div>
                                      {'\n                          '}
                                    </>
                                  ) : null}
                                  {'\n                          '}
                                  {v.a?.isCss ? (
                                    <>
                                      <div style={{ position: 'absolute', left: '36px', top: '169px' }}>
                                        <SEPart kind={v.a?.kind} size={120} />
                                      </div>
                                    </>
                                  ) : null}
                                  {'\n                          '}
                                  {v.a?.isScr ? (
                                    <>
                                      <div
                                        style={{
                                          position: 'absolute',
                                          inset: '0',
                                          transformOrigin: '96px 228px',
                                          transform: 'scale(1.107)',
                                        }}
                                      >
                                        {'\n                            '}
                                        <span
                                          style={{
                                            position: 'absolute',
                                            left: '90px',
                                            top: '274px',
                                            width: '12px',
                                            height: '10px',
                                            background: 'linear-gradient(90deg,#9C5A22,#D98E45 45%,#B46A2C)',
                                            borderRadius: '0 0 2px 2px',
                                          }}
                                        ></span>
                                        {'\n                            '}
                                        <span
                                          style={{
                                            position: 'absolute',
                                            left: '87px',
                                            top: '282px',
                                            width: '18px',
                                            height: '8px',
                                            borderRadius: '2px',
                                            background: 'linear-gradient(180deg,#3A3C40,#26282B)',
                                            boxShadow: 'inset 0 0 0 .5px rgba(255,255,255,.18)',
                                          }}
                                        >
                                          <span
                                            style={{
                                              position: 'absolute',
                                              left: '3px',
                                              right: '3px',
                                              top: '2px',
                                              height: '3px',
                                              background: 'repeating-linear-gradient(90deg,#E8C25A 0 1px,transparent 1px 2px)',
                                            }}
                                          ></span>
                                        </span>
                                        {'\n                            '}
                                        <div
                                          style={{
                                            position: 'absolute',
                                            left: '67px',
                                            top: '166px',
                                            width: '58px',
                                            height: '112px',
                                            borderRadius: '9px',
                                            overflow: 'hidden',
                                            background: 'linear-gradient(160deg,#30333A 0%,#0E0F12 42%,#050506 100%)',
                                            boxShadow:
                                              'inset 0 0 0 2.5px #000000,inset 0 0 0 3px rgba(255,255,255,.08),0 0 0 .8px rgba(255,255,255,.22)',
                                          }}
                                        >
                                          {'\n                              '}
                                          <span
                                            style={{
                                              position: 'absolute',
                                              inset: '3px',
                                              borderRadius: '7px',
                                              background:
                                                'radial-gradient(120% 70% at 30% 18%,rgba(255,255,255,.1),rgba(255,255,255,0) 60%)',
                                            }}
                                          ></span>
                                          {'\n                              '}
                                          <span
                                            style={{
                                              position: 'absolute',
                                              left: '50%',
                                              top: '6px',
                                              width: '16px',
                                              height: '4px',
                                              marginLeft: '-8px',
                                              borderRadius: '2px',
                                              background: '#000000',
                                            }}
                                          ></span>
                                          {'\n                              '}
                                          <span
                                            style={cssToObj(
                                              `position:absolute;top:-30%;bottom:-30%;left:0;width:45%;background:linear-gradient(100deg,rgba(255,255,255,0),rgba(255,255,255,.34),rgba(255,255,255,0));animation:${s(v.a?.aSheen)}`,
                                            )}
                                          ></span>
                                          {'\n                            '}
                                        </div>
                                      </div>
                                      {'\n                          '}
                                    </>
                                  ) : null}
                                  {'\n                          '}
                                  {v.a?.isRep ? (
                                    <>
                                      {'\n                            '}
                                      <div
                                        style={cssToObj(
                                          `position:absolute;left:${s(v.a?.rq?.bx)}px;top:${s(v.a?.rq?.by)}px;width:${s(v.a?.rq?.S)}px;height:${s(v.a?.rq?.S)}px`,
                                        )}
                                      >
                                        {'\n                              '}
                                        {v.a?.rq?.hasImg ? (
                                          <>
                                            <img
                                              src={v.a?.rq?.img}
                                              alt=""
                                              style={{
                                                position: 'absolute',
                                                inset: '0',
                                                width: '100%',
                                                height: '100%',
                                                display: 'block',
                                                /* owner (28 Oct): no extra drop-shadow; the render has its own soft floor shadow (the filter doubled it into a dark line) */
                                              }}
                                            />
                                          </>
                                        ) : null}
                                        {'\n                              '}
                                        {v.a?.rq?.noImg ? (
                                          <>
                                            <span
                                              style={cssToObj(
                                                `position:absolute;left:${s(v.a?.rq?.px)}px;top:${s(v.a?.rq?.py)}px;width:${s(v.a?.rq?.pw)}px;height:${s(v.a?.rq?.ph)}px;border-radius:${s(v.a?.rq?.pr)}px;background:#0B0C0D;box-shadow:0 0 0 2px #9A9FA6,0 12px 18px rgba(0,0,0,.45)`,
                                              )}
                                            ></span>
                                          </>
                                        ) : null}
                                        {'\n                              '}
                                        <div
                                          style={cssToObj(
                                            `position:absolute;left:${s(v.a?.rq?.sx)}px;top:${s(v.a?.rq?.sy)}px;width:${s(v.a?.rq?.sw)}px;height:${s(v.a?.rq?.sh)}px;border-radius:${s(v.a?.rq?.sr)}px;overflow:hidden;background:linear-gradient(160deg,#25272C 0%,#0B0C0E 45%,#050506 100%)`,
                                          )}
                                        >
                                          {'\n                                '}
                                          <span
                                            style={{
                                              position: 'absolute',
                                              inset: '0',
                                              background:
                                                'radial-gradient(120% 70% at 30% 18%,rgba(255,255,255,.1),rgba(255,255,255,0) 60%)',
                                            }}
                                          ></span>
                                          {'\n                                '}
                                          <span
                                            style={cssToObj(
                                              `position:absolute;top:-30%;bottom:-30%;left:0;width:45%;background:linear-gradient(100deg,rgba(255,255,255,0),rgba(255,255,255,.3),rgba(255,255,255,0));animation:${s(v.a?.aSheenR)}`,
                                            )}
                                          ></span>
                                          {'\n                                '}
                                          <span
                                            style={cssToObj(
                                              `position:absolute;left:${s(v.a?.rq?.fx)}px;top:${s(v.a?.rq?.fy)}px;width:44px;height:44px;margin:-22px 0 0 -22px;border-radius:50%;background:radial-gradient(closest-side,rgba(255,255,255,.95),rgba(255,255,255,0));opacity:0;animation:${s(v.a?.rq?.flash)}`,
                                            )}
                                          ></span>
                                          {'\n                                '}
                                          <svg
                                            width={v.a?.rq?.sw}
                                            height={v.a?.rq?.sh}
                                            viewBox={v.a?.rq?.vb}
                                            style={{ position: 'absolute', left: '0', top: '0', overflow: 'visible' }}
                                          >
                                            {'\n                                  '}
                                            <g fill="none" stroke="#FFFFFF" strokeLinecap="round" strokeLinejoin="round">
                                              {(Array.isArray(v.a?.rq?.cracks) ? v.a?.rq?.cracks : []).map((__it: any, __i: number) => {
                                                const v2 = { ...v, c: __it, $index: __i };
                                                return ((v: Vals) => (
                                                  <React.Fragment key={__i}>
                                                    <path
                                                      d={v.c?.d}
                                                      pathLength="1"
                                                      strokeWidth={v.c?.w}
                                                      strokeDasharray="1 1"
                                                      style={cssToObj(`stroke-dashoffset:1;animation:${s(v.c?.wa)}`)}
                                                    ></path>
                                                  </React.Fragment>
                                                ))(v2);
                                              })}
                                            </g>
                                            {'\n                                  '}
                                            <g
                                              fill="none"
                                              stroke="#F7C032"
                                              strokeLinecap="round"
                                              strokeLinejoin="round"
                                              style={{ filter: 'drop-shadow(0 0 1.6px #F7C032)' }}
                                            >
                                              {(Array.isArray(v.a?.rq?.cracks) ? v.a?.rq?.cracks : []).map((__it: any, __i: number) => {
                                                const v2 = { ...v, c: __it, $index: __i };
                                                return ((v: Vals) => (
                                                  <React.Fragment key={__i}>
                                                    <path
                                                      d={v.c?.d}
                                                      pathLength="1"
                                                      strokeWidth={v.c?.yw}
                                                      strokeDasharray="1 1"
                                                      style={cssToObj(`stroke-dashoffset:1;animation:${s(v.c?.ya)}`)}
                                                    ></path>
                                                  </React.Fragment>
                                                ))(v2);
                                              })}
                                            </g>
                                            {'\n                                '}
                                          </svg>
                                          {'\n                                '}
                                          <div
                                            style={cssToObj(
                                              `position:absolute;inset:0;display:grid;place-items:center;overflow:hidden;background:radial-gradient(90% 60% at 50% 45%,#34363A,#141517);opacity:0;animation:${s(v.a?.rq?.boot)}`,
                                            )}
                                          >
                                            {'\n                                  '}
                                            <img
                                              src="/assets/se-logo-320.webp"
                                              alt=""
                                              style={cssToObj(
                                                `width:${s(v.a?.rq?.lw)}px;height:${s(v.a?.rq?.lw)}px;border-radius:50%;display:block;box-shadow:0 0 18px rgba(247,192,50,.45);animation:${s(v.a?.rq?.logo)}`,
                                              )}
                                            />
                                            {'\n                                  '}
                                            <span
                                              style={cssToObj(
                                                `position:absolute;top:-10%;bottom:-10%;left:0;width:40%;background:linear-gradient(100deg,rgba(255,255,255,0),rgba(255,255,255,.4),rgba(255,255,255,0));transform:translateX(-120%);animation:${s(v.a?.rq?.sweep)}`,
                                              )}
                                            ></span>
                                            {'\n                                '}
                                          </div>
                                          {'\n                              '}
                                        </div>
                                        {'\n                            '}
                                      </div>
                                      {'\n                          '}
                                    </>
                                  ) : null}
                                  {'\n                        '}
                                </div>
                                {'\n                        '}
                                {v.a?.isWhs ? <PalletDrop style={{ left: '28px', width: '136px', top: '172px' }} /> : null /* owner (27 Oct): the real pallet, cartons dropping on repeat */}
                                {'\n                        '}
                                {v.a?.isWld ? (
                                  <>
                                    <canvas
                                      ref={v.a?.gRef}
                                      width="192"
                                      height="192"
                                      style={{
                                        position: 'absolute',
                                        left: '48px',
                                        top: '180.8px',
                                        width: '96px',
                                        height: '96px',
                                        display: 'block',
                                      }}
                                    ></canvas>
                                  </>
                                ) : null}
                                {'\n                      '}
                              </div>
                              {'\n                    '}
                            </div>
                            {'\n                    '}
                            <div style={cssToObj(`position:absolute;inset:0;animation:${s(v.a?.aBot)}`)}>
                              {'\n                      '}
                              {/* R23 #6: owner: "remove these tags" — the grade chips are gone from the phone ads */}
                              <span
                                style={cssToObj(
                                  `position:absolute;left:9%;top:302px;width:82%;font-size:12.5px;line-height:1.3;color:${s(v.a?.sub)};white-space:pre-line`,
                                )}
                              >
                                {t(v.a?.d)}
                              </span>
                              {'\n                      '}
                              <span
                                style={cssToObj(
                                  `position:absolute;left:9%;top:349px;width:78%;height:33px;box-sizing:border-box;display:flex;align-items:center;justify-content:space-between;gap:8px;padding:0 12px;border-radius:10px;background:${s(v.a?.cta)};color:${s(v.a?.ctaInk)};font-family:Inter,sans-serif;font-weight:600;font-size:11.5px;white-space:nowrap`,
                                )}
                              >
                                {t(v.a?.c)}
                                <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.6">
                                  <path d="M5 12h14M13 6l6 6-6 6"></path>
                                </svg>
                              </span>
                              {'\n                    '}
                            </div>
                            {'\n                  '}
                          </div>
                          {'\n                '}
                        </React.Fragment>
                      ))(v2);
                    })}
                    {'\n                '}
                    <div
                      style={{ position: 'absolute', left: '9%', right: '9%', top: '35px', height: '2px', zIndex: 20, display: 'flex', gap: '3px' }}
                    >
                      {(Array.isArray(v.pgSegs) ? v.pgSegs : []).map((g: any, i: number) => (
                        <span key={i} style={cssToObj(`position:relative;flex:1;height:2px;border-radius:1px;overflow:hidden;animation:${s(v.pgTrack)}`)}>
                          <span style={cssToObj(`position:absolute;inset:0;border-radius:1px;opacity:0;animation:${s(g.a)}`)}></span>
                        </span>
                      ))}
                    </div>
                    {'\n              '}
                  </div>
                  {'\n              '}
                  <span
                    style={{
                      position: 'absolute',
                      left: '50%',
                      top: '9px',
                      width: '46px',
                      height: '13px',
                      marginLeft: '-23px',
                      borderRadius: '7px',
                      zIndex: '30',
                      background: 'linear-gradient(180deg,#1C1D20 0%,#050506 45%,#000000 100%)',
                      boxShadow: 'inset 0 .6px 0 rgba(255,255,255,.16),inset 0 -.5px 0 rgba(255,255,255,.05),0 0 0 .5px rgba(0,0,0,.6)',
                    }}
                  ></span>
                  {/* owner (19 Nov): the phone's own status bar: time, signal, Wi-Fi, battery; no band, the ink follows the ad */}
                  {/* owner (R10): like iOS, every pixel of the time and icons is black over light and white over dark (the
                      screen itself, inverted, through their shapes); smaller, clear of the island */}
                  <span className="hp-sbx t" aria-hidden="true" style={(() => { const u = 'url("data:image/svg+xml,' + encodeURIComponent("<svg xmlns='http://www.w3.org/2000/svg' width='34' height='11'><text x='0' y='9' font-family='-apple-system,Inter,Arial' font-size='9.5' font-weight='600'>" + String(v.clock || '') + '</text></svg>') + '")'; return { WebkitMaskImage: u, maskImage: u }; })()} />
                  <span className="hp-sbx r" aria-hidden="true" />
                  {'\n              '}
                  {/* 14 Oct §05 D: real glass (faint top-left reflection, bezel ring, vignette) replaces the strong top-right gloss */}
                  <span className="se-glass" style={{ zIndex: 31 }}></span>
                  <span className="se-glass-sweep" data-se-sweep="" style={{ zIndex: 32, animationDelay: '0s', ['--d' as string]: '200px', ['--sw' as string]: v.sweepPh } as React.CSSProperties}></span>
                  <span
                    aria-hidden="true"
                    style={{
                      position: 'absolute', left: '50%', bottom: '7px', width: '35%', height: '4px', transform: 'translateX(-50%)', borderRadius: '3px', zIndex: 33,
                      background: 'currentColor', opacity: 0.72, animation: v.sbInk,
                    }}
                  ></span>
                  {'\n            '}
                </div>
                {'\n          '}
              </div>
              {'\n        '}
            </div>
            {'\n      '}
          </div>
          </div>
          {'\n    '}
        </div>
        {'\n\n    '}
        <div
          data-hero-text=""
          style={{
            position: 'absolute',
            left: '80px',
            top: '118px',
            width: '640px',
            zIndex: '4',
            display: 'flex',
            flexDirection: 'column',
            gap: '20px',
          }}
        >
          {'\n      '}
          <span
            style={{
              display: 'flex',
              alignItems: 'center',
              gap: '12px',
              fontFamily: "'JetBrains Mono',monospace",
              fontSize: '12px', /* R16 rule 6: the one small-title size */
              fontWeight: 500,
              letterSpacing: '.18em',
              color: '#D5D7DA',
              whiteSpace: 'nowrap',
            }}
          >
            {/* Home Hero PDF p.1: the extra yellow dash before the eyebrow looked weird, so it is gone */}
            <span style={{ color: '#F7C032', fontWeight: '600' }}>SINCE 2003</span><span aria-hidden="true">·</span><span>WHOLESALE & RETAIL · SHIPPED WORLDWIDE</span>{/* R16 (owner): the site speaks for the company, not one branch, so Al Murar, Deira is gone */}
          </span>
          {'\n      '}
          <h1
            style={{
              margin: '0 0 4px',
              display: 'flex',
              flexDirection: 'column',
              fontFamily: "'Space Grotesk',sans-serif",
              fontWeight: '700',
              fontSize: '86px',
              lineHeight: '.98',
              letterSpacing: '-.045em',
            }}
          >
            <span>Every part.</span>
            <span>Every model.</span>
            <span style={{ color: '#F7C032', textShadow: '0 0 34px rgba(247,192,50,.45)' }}>Every grade.</span>
          </h1>
          {'\n      '}
          <p style={{ margin: '0', fontSize: '18px', lineHeight: '1.5', color: '#D5D7DA', maxWidth: '560px', textWrap: 'pretty' }}>
            Genuine, tested mobile phone parts for repair shops, traders and everyday customers. More than 20 years in Deira.
          </p>
          {'\n      '}
          <HeroSearch
            openFmp={v.openFmpAt}
            examples={(Array.isArray(v.typedWords) ? v.typedWords : []).map((w: any) => String(w.t)) /* R6 §03 A: JS typewriter */}
          />
          {'\n      '}
          <div data-hero-btns="" style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '10px', width: '620px' }}>
            {'\n        '}
            {(Array.isArray(v.heroBtns) ? v.heroBtns : []).map((__it: any, __i: number) => {
              const v2 = { ...v, b: __it, $index: __i };
              return ((v: Vals) => (
                <React.Fragment key={__i}>
                  {'\n          '}
                  <a
                    href={v.b?.href}
                    onClick={v.b?.go}
                    target={v.b?.target}
                    style={cssToObj(
                      `display:flex;align-items:center;gap:12px;height:52px;box-sizing:border-box;padding:0 16px;border-radius:10px;background:${s(v.b?.bg)};border:1.5px solid ${s(v.b?.bd)};color:${s(v.b?.ink)};font-weight:600;font-size:15px;transition:transform .2s,box-shadow .2s,border-color .2s`,
                    )}
                    className={cx(undefined, 'scp-5861bbd1' + (v.b?.iWa ? ' se-wa-pulse se-hb-chat se-hb-wa' : '') + (v.b?.iWc ? ' se-hb-chat se-hb-wc' : ''))}
                  >
                    {'\n            '}
                    <span
                      style={cssToObj(
                        `display:grid;place-items:center;width:30px;height:30px;border-radius:8px;background:${s(v.b?.iconBg)};flex:none`,
                      )}
                    >
                      {'\n              '}
                      {v.b?.iShop ? <svg width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.1" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="M6 2 3 6v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2V6l-3-4z" /><path d="M3 6h18" /><path d="M16 10a4 4 0 0 1-8 0" /></svg> : null}
                      {v.b?.iWc ? <i className="se-ic-wechat" style={{ width: '19px', height: '19px' }} aria-hidden="true" /> : null}
                      {v.b?.iSearch ? (
                        <>
                          <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.3">
                            <circle cx="11" cy="11" r="7"></circle>
                            <path d="m20 20-3.5-3.5"></path>
                          </svg>
                        </>
                      ) : null}
                      {'\n              '}
                      {v.b?.iTag ? (
                        <>
                          <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="#F7C032" strokeWidth="2">
                            <path d="M20.6 13.4 13.4 20.6a2 2 0 0 1-2.8 0L3 13V3h10l7.6 7.6a2 2 0 0 1 0 2.8z"></path>
                            <circle cx="7.5" cy="7.5" r="1.5"></circle>
                          </svg>
                        </>
                      ) : null}
                      {'\n              '}
                      {v.b?.iWrench ? (
                        <>
                          <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="#F7C032" strokeWidth="2">
                            <path d="M14.7 6.3a1 1 0 0 0 0 1.4l1.6 1.6a1 1 0 0 0 1.4 0l3.77-3.77a6 6 0 0 1-7.94 7.94l-6.91 6.91a2.12 2.12 0 0 1-3-3l6.91-6.91a6 6 0 0 1 7.94-7.94l-3.76 3.76z"></path>
                          </svg>
                        </>
                      ) : null}
                      {'\n              '}
                      {v.b?.iChat ? <svg width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="#F7C032" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="M12 3.4c4.8 0 8.6 3.2 8.6 7.3s-3.8 7.3-8.6 7.3c-.95 0-1.85-.13-2.7-.38L5.2 20.4l.85-3.6C4.5 15.4 3.4 13.2 3.4 10.7 3.4 6.6 7.2 3.4 12 3.4z" /><circle cx="9.3" cy="10.7" r="1.15" fill="currentColor" stroke="none" /><circle cx="14.7" cy="10.7" r="1.15" fill="currentColor" stroke="none" /><path d="M8.5 12h.01M12 12h.01M15.5 12h.01" strokeWidth="2.6" /></svg> : null}
                      {v.b?.iWa ? (
                        <>
                          <span
                            style={{
                              display: 'block',
                              width: '16px',
                              height: '16px',
                              background: '#FFFFFF',
                              WebkitMask: 'url(/icons/whatsapp.svg) center / contain no-repeat',
                              mask: 'url(/icons/whatsapp.svg) center / contain no-repeat',
                            }}
                          ></span>
                        </>
                      ) : null}
                      {'\n            '}
                    </span>
                    {'\n            '}
                    <span className={'hb-lb' + (v.b?.shop ? ' hb-shop' : '')} style={{ flex: '1', whiteSpace: 'nowrap' }}>{t(v.b?.label)}</span>{v.b?.shop ? <ShopTicker total={Number(v.totalRaw || 0)} /> : null}
                    {'\n            '}
                    <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.3">
                      <path d="M5 12h14M13 6l6 6-6 6"></path>
                    </svg>
                    {'\n          '}
                  </a>
                  {'\n        '}
                </React.Fragment>
              ))(v2);
            })}
            {'\n      '}
          </div>
          {'\n      '}
          <div style={{ display: 'flex', gap: '22px', alignItems: 'center' }}>
            {'\n        '}
            {(Array.isArray(v.trust) ? v.trust : []).map((__it: any, __i: number) => {
              const v2 = { ...v, t: __it, $index: __i };
              return ((v: Vals) => (
                <React.Fragment key={__i}>
                  <span
                    style={{ display: 'flex', alignItems: 'center', gap: '8px', fontSize: '14px', color: '#D5D7DA', whiteSpace: 'nowrap' }}
                  >
                    <span
                      className="se-tick-dot"
                      style={{
                        animationDelay: __i * 1.8 + 's',
                        display: 'grid',
                        placeItems: 'center',
                        width: '20px',
                        height: '20px',
                        borderRadius: '50%',
                        background: 'rgba(247,192,50,.14)',
                        boxShadow: 'inset 0 0 0 1px rgba(247,192,50,.5)',
                      }}
                    >
                      <svg width="11" height="11" viewBox="0 0 24 24" fill="none" stroke="#F7C032" strokeWidth="3">
                        <path d="M5 12l5 5L20 7"></path>
                      </svg>
                    </span>
                    {t(v.t)}
                  </span>
                </React.Fragment>
              ))(v2);
            })}
            {'\n      '}
          </div>
          {'\n    '}
        </div>
        {'\n\n    '}
        <div
          data-hero-rail=""
          ref={v.railRef}
          style={{
            position: 'absolute',
            left: '0',
            top: '860px',
            width: '1440px',
            height: '170px',
            zIndex: '5',
            display: 'grid',
            gridTemplateColumns: '270px minmax(0,1fr) 420px',
            background: 'linear-gradient(180deg,#2E3033 0%,#1E2022 100%)',
            boxShadow: 'inset 0 1px 0 rgba(255,255,255,.1)',
          }}
        >
          {'\n      '}
          <div style={{ position: 'absolute', left: '0', right: '0', top: '0', height: '2px', overflow: 'hidden' }}>
            <div
              style={{
                width: '40%',
                height: '100%',
                background: 'linear-gradient(90deg,transparent,#F7C032,#F7C032,transparent)',
                animation: 'seRun 3.5s linear infinite',
              }}
            ></div>
          </div>
          {'\n      '}
          <div
            style={{
              display: 'flex',
              flexDirection: 'column',
              justifyContent: 'center',
              gap: '8px',
              padding: '0 24px 0 48px',
              borderRight: '1px solid rgba(255,255,255,.08)',
            }}
          >
            {'\n        '}
            <span
              style={{
                display: 'flex',
                alignItems: 'center',
                gap: '8px',
                fontFamily: "'JetBrains Mono',monospace",
                fontSize: '12px',
                letterSpacing: '.14em',
                color: '#F7C032',
              }}
            >
              <span
                style={{
                  width: '7px',
                  height: '7px',
                  borderRadius: '50%',
                  background: '#F7C032',
                  animation: 'seBlinkDot 1.2s steps(1) infinite',
                }}
              ></span>
              BRAND STOCK · LIVE
            </span>
            {'\n        '}
            <span style={{ fontFamily: "'Space Grotesk',sans-serif", fontWeight: '600', fontSize: '20px', lineHeight: '1.2' }}>
              Parts for every brand you fix.
            </span>
            {'\n        '}
            <span style={{ fontSize: '13px', color: '#C9CBCE' }}><span className="se-hint-hover">Hover a brand · live stock</span><span className="se-hint-touch">Tap a brand · live stock</span></span>
            {'\n      '}
          </div>
          {'\n      '}
          <div
            style={{
              overflow: 'hidden',
              minWidth: '0',
              WebkitMaskImage: 'linear-gradient(90deg,transparent,#000 7%,#000 88%,transparent)',
              maskImage: 'linear-gradient(90deg,transparent,#000 7%,#000 88%,transparent)',
            }}
          >
            {'\n        '}
            <div
              style={cssToObj(
                `display:flex;width:max-content;height:100%;animation:seRail3 43s linear infinite;animation-play-state:${s(v.railPlay)}`,
              )}
            >
              {'\n          '}
              {(Array.isArray(v.rail) ? v.rail : []).map((__it: any, __i: number) => {
                const v2 = { ...v, b: __it, $index: __i };
                return ((v: Vals) => (
                  <React.Fragment key={__i}>
                    {'\n            '}
                    <div
                      data-brand-item=""
                      data-bid={v.b?.id}
                      onMouseEnter={v.b?.enter}
                      onMouseLeave={v.b?.leave}
                      style={{
                        display: 'flex',
                        flexDirection: 'column',
                        justifyContent: 'center',
                        alignItems: 'flex-start',
                        gap: '16px',
                        padding: '0 28px',
                        width: '196px',
                        boxSizing: 'border-box',
                        flex: 'none',
                        cursor: 'pointer',
                        position: 'relative',
                      }}
                      onClick={() => v.openFmpAt && v.openFmpAt(v.b?.id)}
                    >
                      {/* Hero 2 (owner): every brand has its own divider, family or not; all items are the same width */}
                      <span className="se-rail-div" aria-hidden="true" />
                      {'\n              '}
                      <div
                        className="se-rail-logo"
                        style={cssToObj(
                          `width:120px;height:28px;display:flex;align-items:center;justify-content:center;transform:translateY(${s(v.b?.lift)}px);transition:transform .2s`,
                        )}
                      >
                        <SEBrandLogo brand={v.b?.id} color={v.b?.color} h="28" fit="120x28" />
                      </div>
                      {'\n              '}
                      <span style={{ display: 'flex', alignItems: 'center', gap: '9px', whiteSpace: 'nowrap' }}>
                        <span style={{ display: 'flex', alignItems: 'flex-end', gap: '2px' }}>
                          {(Array.isArray(v.b?.bars) ? v.b?.bars : []).map((__it: any, __i: number) => {
                            const v2 = { ...v, x: __it, $index: __i };
                            return ((v: Vals) => (
                              <React.Fragment key={__i}>
                                <span style={cssToObj(`width:4px;height:${s(v.x?.h)}px;border-radius:1px;background:${s(v.x?.c)}`)}></span>
                              </React.Fragment>
                            ))(v2);
                          })}
                        </span>
                        <span style={{ fontFamily: "'JetBrains Mono',monospace", fontSize: '13px', color: '#E4E5E7' }}>
                          <span data-count={v.b?.raw}>0</span>
                          {' in stock'}
                        </span>
                      </span>
                      {'\n            '}
                    </div>
                    {'\n          '}
                  </React.Fragment>
                ))(v2);
              })}
              {'\n        '}
            </div>
            {'\n      '}
          </div>
          {'\n      '}
          <div
            style={{
              display: 'flex',
              flexDirection: 'column',
              justifyContent: 'center',
              gap: '14px',
              padding: '0 48px 0 30px',
              borderLeft: '1px solid rgba(255,255,255,.08)',
            }}
          >
            {'\n        '}
            <span style={{ display: 'flex', alignItems: 'baseline', gap: '12px', whiteSpace: 'nowrap' }}>
              <span
                style={{
                  fontFamily: "'Space Grotesk',sans-serif",
                  fontWeight: '700',
                  fontSize: '38px',
                  letterSpacing: '-.03em',
                  lineHeight: '1',
                  color: '#F7C032',
                  textShadow: '0 0 24px rgba(247,192,50,.4)',
                }}
                data-count={v.totalRaw}
              >
                0
              </span>
              <span style={{ fontSize: '14px', lineHeight: '1.3', color: '#E4E5E7' }}>
                parts in stock
                <br />
                {t(v.brandCount)}
                {' brands · '}
                {t(v.modelCount)}
                {' models'}
              </span>
            </span>
            {'\n        '}
            <div className="hb-acts" style={{ display: 'flex', gap: '8px', minWidth: 0, maxWidth: '100%' }}>
              {'\n          '}
              <button
                onClick={v.openFmp}
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  gap: '8px',
                  height: '36px',
                  padding: '0 14px',
                  borderRadius: '10px',
                  border: '1.5px solid rgba(255,255,255,.4)',
                  background: 'transparent',
                  color: '#FFFFFF',
                  fontSize: '14px',
                  fontWeight: '600',
                  whiteSpace: 'nowrap',
                  cursor: 'pointer',
                  transition: 'border-color .2s',
                }}
                className={cx(undefined, 'scp-71e4b6d9')}
              >
                View all brands
              </button>
              {'\n          '}
              <a
                href="#offer"
                onClick={v.goOffer}
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  gap: '8px',
                  height: '36px',
                  boxSizing: 'border-box',
                  padding: '0 14px',
                  borderRadius: '10px',
                  background: '#F7C032',
                  color: '#26282B',
                  fontSize: '14px',
                  fontWeight: '600',
                  whiteSpace: 'nowrap',
                }}
                className={cx(undefined, 'scp-dfd1e816')}
              >
                Browse all products
                <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.4">
                  <path d="M5 12h14M13 6l6 6-6 6"></path>
                </svg>
              </a>
              {'\n        '}
            </div>
            {'\n      '}
          </div>
          {'\n    '}
        </div>
        {'\n\n    '}
        {v.hasHover ? (
          <>
            {'\n      '}
            <div
              onMouseEnter={v.panelEnter}
              onMouseLeave={v.panelLeave}
              className="se-bpanel"
              style={cssToObj(
                `position:absolute;left:${s(v.panel?.x)}px;top:620px;width:340px;box-sizing:border-box;z-index:7;display:flex;flex-direction:column;gap:12px;padding:18px;border-radius:16px;background:rgba(26,27,29,.94);backdrop-filter:blur(14px);-webkit-backdrop-filter:blur(14px);border:1px solid rgba(247,192,50,.55);box-shadow:0 0 40px rgba(247,192,50,.22),0 24px 48px rgba(0,0,0,.45);animation:seRise .25s cubic-bezier(.2,.8,.2,1)`,
              )}
            >
              {'\n        '}
              {/* owner (27 Oct): one layout for every brand. Row 1: the logo (capped width, never squeezed) and the stock;
                  row 2: the brand's group on its own line, so long logos (OnePlus…) never collide or wrap. */}
              {/* R33 G16 (owner: "should we include an x button on top to close it, so you can keep it opened for the customer
                  to scroll up and read the card"): the card stays open once a brand is hovered; this closes it (Esc too) */}
              <button type="button" className="se-bp-x" aria-label="Close" onClick={v.panelClose}>
                <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round"><path d="M6 6l12 12M18 6L6 18" /></svg>
              </button>
              <div className="se-bp-head">
                <span className="se-bp-logo"><SEBrandLogo brand={v.panel?.id} color="#FFFFFF" h="24" /></span>
                <span className="se-bp-stock">
                  {t(v.panel?.stock)}
                  {' in stock'}
                </span>
              </div>
              {v.panel?.group ? <span className="se-rail-grp se-bp-grp">{v.panel.group}</span> : null /* R6 §04: the brand's group */}
              {'\n        '}
              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '8px' }}>
                <span
                  style={{
                    display: 'flex',
                    flexDirection: 'column',
                    gap: '2px',
                    padding: '8px 10px',
                    borderRadius: '10px',
                    background: 'rgba(255,255,255,.06)',
                  }}
                >
                  <span style={{ fontFamily: "'JetBrains Mono',monospace", fontSize: '11px', letterSpacing: '.1em', color: '#9DA1A6' }}>
                    MODELS
                  </span>
                  <span style={{ fontFamily: "'Space Grotesk',sans-serif", fontWeight: '700', fontSize: '18px' }}>
                    {t(v.panel?.models)}
                  </span>
                </span>
                <span
                  style={{
                    display: 'flex',
                    flexDirection: 'column',
                    gap: '2px',
                    padding: '8px 10px',
                    borderRadius: '10px',
                    background: 'rgba(255,255,255,.06)',
                  }}
                >
                  <span style={{ fontFamily: "'JetBrains Mono',monospace", fontSize: '11px', letterSpacing: '.1em', color: '#9DA1A6' }}>
                    PART LINES
                  </span>
                  <span style={{ fontFamily: "'Space Grotesk',sans-serif", fontWeight: '700', fontSize: '18px' }}>{t(v.panel?.skus)}</span>
                </span>
              </div>
              {'\n        '}
              <div style={{ display: 'flex', flexDirection: 'column', gap: '4px' }}>
                {(Array.isArray(v.panel?.top) ? v.panel?.top : []).map((__it: any, __i: number) => {
                  const v2 = { ...v, t: __it, $index: __i };
                  return ((v: Vals) => (
                    <React.Fragment key={__i}>
                      <span style={{ display: 'flex', justifyContent: 'space-between', fontSize: '13px', color: '#D5D7DA' }}>
                        <span>{t(v.t?.name)}</span>
                        <span style={{ fontFamily: "'JetBrains Mono',monospace" }}>{t(v.t?.n)}</span>
                      </span>
                    </React.Fragment>
                  ))(v2);
                })}
              </div>
              {'\n        '}
              <button
                onClick={v.panel?.go}
                style={{
                  display: 'flex',
                  justifyContent: 'space-between',
                  alignItems: 'center',
                  height: '36px',
                  padding: '0 14px',
                  border: 'none',
                  borderRadius: '10px',
                  background: '#F7C032',
                  color: '#26282B',
                  fontWeight: '600',
                  fontSize: '14px',
                  cursor: 'pointer',
                }}
              >
                <span>
                  {'Find '}
                  {t(v.panel?.name)}
                  {' parts'}
                </span>
                <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.4">
                  <path d="M5 12h14M13 6l6 6-6 6"></path>
                </svg>
              </button>
              {'\n      '}
            </div>
            {'\n    '}
          </>
        ) : null}
        {'\n  '}
      </div>
    </section>
  );
}
