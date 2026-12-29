'use client';
// Runs the Hero reel only while its screen is visible.
import React, { useEffect, useRef, useState } from 'react';

type Ad = { draw: (t: number) => void; hold?: (b: boolean) => void; dur: number; closeStart?: number; closeLen?: number };
const L = (s: string) => (typeof window !== 'undefined' && window.seI18n ? window.seI18n.t(s) : s);
export default function HeroIpadAd() {
  const root = useRef<HTMLDivElement>(null), cv = useRef<HTMLCanvasElement>(null), vd = useRef<HTMLVideoElement>(null), adRef = useRef<Ad | null>(null), hold = useRef(false), rewind = useRef(false), [paused, setPaused] = useState(false), [show, setShow] = useState(false), showT = useRef(0);
  const flip = (on: boolean) => { hold.current = on; setPaused(on); adRef.current?.hold?.(on); };
  const poke = () => { setShow(true); window.clearTimeout(showT.current); showT.current = window.setTimeout(() => setShow(false), 3500); };
  useEffect(() => {
    const el = root.current, c = cv.current; if (!el || !c) return;
    let seen = false, chk = 0, lastIdle = 0, wait = false, ad: Ad | null = null, raf = 0, vis = false, t0 = 0, iv = 0, W = 0, H = 0, tt = 0;
    const G = window as unknown as { SEIpadAd?: { create: (cv: HTMLCanvasElement, o: object) => Ad }; SETdAd?: { create: (cv: HTMLCanvasElement, o: object) => Ad }; SE_SHOTS?: unknown };
    const size = () => { const d = Math.min(matchMedia('(pointer:coarse)').matches ? 1.5 : 2, window.devicePixelRatio || 1), w = Math.round(el.offsetWidth * d), h = Math.round(el.offsetHeight * d); if (w && h && (w !== W || h !== H)) { W = w; H = h; c.width = w; c.height = h; ad = null; } };
    // R33 G15 (owner: the "SAM ELECTRONICS" intro is cut by the phone): how much of the screen, from the left, is not under
    // the phone that overlaps it, so the film centres its words in what you can really see
    const visible = () => { const r = el.getBoundingClientRect(); if (!r.width) return 1; /* Arabic, Farsi, Urdu: the phone covers the LEFT edge, reported as a negative share */ if (document.documentElement.dir === 'rtl') { const h2 = document.elementsFromPoint(Math.max(0, r.left + 4), Math.max(0, Math.min(innerHeight - 1, r.top + r.height * 0.6))).find((e) => e !== el && !el.contains(e) && !e.contains(el)); if (!h2) return 1; const E = h2.getBoundingClientRect().right; return E > r.left && E < r.left + r.width * 0.4 ? -(r.right - E) / r.width : 1; } const hit = document.elementsFromPoint(Math.min(innerWidth - 1, r.right - 4), Math.max(0, Math.min(innerHeight - 1, r.top + r.height * 0.6))).find((e) => e !== el && !el.contains(e) && !e.contains(el)); if (!hit) return 1; const L = hit.getBoundingClientRect().left; return L > r.left + r.width * 0.6 && L < r.right ? (L - r.left) / r.width : 1; };
    const start = () => { size(); if (ad) return true; if (!W || !(G.SEIpadAd || G.SETdAd) || !G.SE_SHOTS) return false; ad = G.SEIpadAd ? G.SEIpadAd.create(c, { video: vd.current, visible }) : G.SETdAd!.create(c, { reel: 'ipad', video: vd.current }); adRef.current = ad; ad.hold?.(hold.current); return true; };
    // speed: the Shop footage (1.5 MB) is not needed until the film reaches the Shop scene (~27 s), so it starts downloading a few seconds in, not with the page
    // Speed pass: it now starts once the film itself has been playing for ~6 s (the Shop scene is at ~27 s), so it no longer
    // competes with the page, the language prompt and the first pictures
    const loadVid = () => { const v = vd.current; if (v && !v.src) { v.preload = 'auto'; v.src = '/assets/film/shop-desktop.mp4'; v.load(); } };
    if (!start()) iv = window.setInterval(() => { if (start()) window.clearInterval(iv); }, 300);
    const ro = new ResizeObserver(() => { size(); start(); }); ro.observe(el);
    // owner (R12b): "it must always start with the same SAM ELECTRONICS entrance": every time the iPad comes back into view
    // (and on first load) the film starts from 0
    const io = new IntersectionObserver(([e]) => { if (e.isIntersecting && !vis && !seen) { tt = 0; t0 = 0; } if (e.isIntersecting && tt > 0) seen = true; /* R22 #51: the show starts from the top on the first view only; coming back to the hero carries on from the same frame (a restart opened on a black intro frame) */ vis = e.isIntersecting; if (!vis) vd.current?.pause(); }, { threshold: 0.05 }); io.observe(el);
    const loop = (n: number) => { raf = requestAnimationFrame(loop); if ((window as unknown as { __seFast?: boolean }).__seFast) return; if (!vis || document.hidden) { t0 = 0; vd.current?.pause(); return; } if (!ad) return; /* R15 (owner: "when a customer enters it must play from the start, right now it plays randomly"): the clock only starts once the entrance intro has finished and the iPad is really in view */ if (!document.documentElement.classList.contains('se-intro-done')) { t0 = 0; tt = 0; if (n - lastIdle > 250) { lastIdle = n; ad.draw(0); } return; } /* R16 (owner: "keep it playing something until the language is picked; a first visit starts with the logo, then the show"): while no language has been chosen yet the iPad loops only the logo close; the moment one is chosen the film starts from SAM */ if (n - chk > 400) { chk = n; try { wait = !localStorage.getItem('se-lang'); } catch { wait = false; } } if (wait) { const bt = ad.closeStart ?? ad.dur - 2.6, ln = ad.closeLen ?? 2.6; t0 = 0; tt = 0; if (n - lastIdle < 33) return; lastIdle = n; ad.draw(bt + (((n / 1000) % (ln + 0.8)) / (ln + 0.8)) * ln); return; } if (rewind.current) { rewind.current = false; tt = 0; t0 = 0; } if (hold.current) { t0 = n - tt * 1000; ad.draw(tt); return; } if (!t0) t0 = n - tt * 1000; tt = (n - t0) / 1000; if (tt > 6) loadVid(); ad.draw(tt); };
    raf = requestAnimationFrame(loop);
    return () => { cancelAnimationFrame(raf); io.disconnect(); ro.disconnect(); window.clearInterval(iv); };
  }, []);
  return (
    <div className={'hia3 hia5' + (show ? ' ctl-on' : '')} ref={root} onPointerDown={(e) => { if (e.pointerType !== 'mouse') poke(); }}>
      <canvas ref={cv} aria-hidden="true" />
      <div className="h5-ctl" role="group" aria-label={L("Video")}>
        <button type="button" data-sound="tap" aria-label={L(paused ? 'Play' : 'Pause')} onClick={() => flip(!hold.current)} onFocus={poke}>
          {paused ? <svg width="14" height="14" viewBox="0 0 24 24" aria-hidden="true"><path d="M7 4.5v15l12-7.5z" fill="currentColor" /></svg> : <svg width="14" height="14" viewBox="0 0 24 24" aria-hidden="true"><path d="M7 4.5h3.6v15H7zM13.4 4.5H17v15h-3.4z" fill="currentColor" /></svg>}
        </button>
        <button type="button" data-sound="tap" aria-label={L('Replay')} onClick={() => { rewind.current = true; if (hold.current) flip(false); }} onFocus={poke}>
          <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="M3.5 12a8.5 8.5 0 1 0 2.6-6.1" /><path d="M3.5 4.5v4.8h4.8" /></svg>
        </button>
      </div>
      <video ref={vd} className="h5-vid" muted playsInline preload="none" aria-hidden="true" tabIndex={-1} />
      <span className="h3-cam" />
      <span className="h3-home" />
    </div>
  );
}
