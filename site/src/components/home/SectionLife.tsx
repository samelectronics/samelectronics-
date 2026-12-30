'use client';
// Owner (27 Oct), two site-wide rules, applied to every home section after the hero and the teardown:
//  1. ENTRY: each section plays an entrance like the hero's (eyebrow, title, text, then its cards one after another,
//     rising in). It replays every time the section comes back into view (scroll away and back = it plays again).
//  2. CIRCUITS: each section gets its OWN branching circuit traces in its side gutters (never across the page, never
//     under text), with a light running along them, coloured for the section (yellow on graphite, graphite on fog/yellow).
import { useEffect } from 'react';
import { registerGutter, type EnergyTone } from '@/lib/energy';

const SKIP = new Set(['top', 'teardown']);
let seed = 1;
const rnd = () => ((seed = (seed * 16807) % 2147483647) / 2147483647);

function tone(sec: HTMLElement): 'dark' | 'light' | 'yel' {
  const els = [sec, ...Array.from(sec.children).slice(0, 3)] as HTMLElement[];
  for (const e of els) {
    const cs = getComputedStyle(e), s = cs.backgroundColor + ' ' + cs.backgroundImage;
    // owner R18 #35: only a solid brand-yellow surface is a yellow section; a faint yellow light (rgba) on graphite is not
    if (/rgb\(247, 192, 50\)/.test(s)) return 'yel';
    const m = cs.backgroundColor.match(/\d+/g);
    if (m && cs.backgroundColor !== 'rgba(0, 0, 0, 0)') { const l = (+m[0] * 0.3 + +m[1] * 0.59 + +m[2] * 0.11); return l < 110 ? 'dark' : 'light'; }
    const g = cs.backgroundImage.match(/rgb\((\d+), (\d+), (\d+)\)/); if (g) { const l = (+g[1] * 0.3 + +g[2] * 0.59 + +g[3] * 0.11); return l < 110 ? 'dark' : 'light'; }
  }
  return sec.getAttribute('data-tone') === 'dark' ? 'dark' : 'light';
}

/** the content's left/right edge inside the section (the gutters are what is left) */
function contentEdges(sec: HTMLElement) {
  const sr = sec.getBoundingClientRect(); let l = sr.width, r = 0;
  sec.querySelectorAll('h1,h2,h3,p,button,a,img,canvas,input,[class*="card"],[data-reveal]').forEach((e) => { if (e.classList.contains('se-gut')) return; /* a circuit drawing is not content: the live board lost its side circuits to its own corner circuit */ const b = (e as HTMLElement).getBoundingClientRect(); if (b.width < 4 || b.height < 4 || b.width > sr.width * 0.97) return; l = Math.min(l, b.left - sr.left); r = Math.max(r, b.right - sr.left); });
  return { l, r: sr.width - r, w: sr.width, h: sr.height };
}

const NS = 'http://www.w3.org/2000/svg';
// R10 U2 (owner: "no 2 cm stubs, no lumps"): ONE generator, drawn like the hero. Down each side's empty gutter: a few
// traces enter from the section's edge, run DOWN the gutter, bend inward with 45° chamfers, one more joins them halfway
// (with a junction node), and each ends in a pad. Never closer than 18px to any content; same 2px stroke as the hero; a
// light pulse runs along every trace continuously (infinite loop, never restarting). Gutters under 48px get nothing.
function lanes(gw: number, H: number, side: 1 | -1, s0: number) {
  // R10 (owner, 3 Nov: "clumps look messy; use them like the hero, creatively, no repeating, never reaching the section's
  // edges"): per side ONE tidy bus of 2–3 parallel traces, like the hero's: they come in from the page edge, step inward
  // at 45°, run down together, step back out and end on pads. Sometimes one short solo trace elsewhere on the side.
  // Everything stays inside the section with a 140px margin top and bottom. Seeded per section, so no two look alike.
  seed = s0 * 7919 + 13;
  const W = Math.min(gw - 16, 120), f = (v: number) => v.toFixed(0), X = (x: number) => (side > 0 ? x : W - x);
  const paths: { d: string; len: number }[] = [], pads: [number, number, number][] = [], joints: [number, number][] = [];
  const top = 140, bot = H - 140; if (bot - top < 220) return { W, paths, pads, joints };
  const n = 2 + (rnd() < 0.45 ? 1 : 0), gap = 11, step = 18 + rnd() * 14;
  const run = Math.min(bot - top - 120, 180 + rnd() * 260);
  const y0 = top + rnd() * Math.max(0, bot - top - run - 80);
  const inX = 10 + rnd() * Math.max(6, W - 46 - n * gap - step);
  for (let i = 0; i < n; i++) {
    const yi = y0 + i * gap, xa = inX + (n - 1 - i) * gap, xb = xa + step;
    const yb = yi + step, ye = yb + run - i * gap * 0.6 + i * (60 + rnd() * 70); // R12 (owner): parallel traces never stop at the same height
    const out = rnd() < 0.5; // half of them bend back out to the edge, the rest stop on a pad
    let d = `M${f(X(0))} ${f(yi)} H${f(X(xa))} L${f(X(xb))} ${f(yb)} V${f(ye)}`, len = xa + step * 1.41 + (ye - yb);
    if (out && i === 0) { d += ` L${f(X(xb - step))} ${f(ye + step)} H${f(X(0))}`; len += step * 1.41 + xb; }
    else pads.push([X(xb), ye, i === 0 ? 4.5 : 3.5]);
    paths.push({ d, len });
  }
  // one junction where the first trace takes its 45° turn
  joints.push([X(inX + (n - 1) * gap), y0]);
  // an optional short solo trace well away from the bus
  if (rnd() < 0.55) {
    const lo = y0 > (top + bot) / 2, ys = lo ? top + rnd() * Math.max(0, y0 - top - 200) : y0 + run + 160 + rnd() * Math.max(0, bot - (y0 + run + 160) - 120);
    if (ys > top && ys + 120 < bot) { const xs = 8 + rnd() * Math.max(4, W * 0.35), l = 50 + rnd() * 70;
      paths.push({ d: `M${f(X(0))} ${f(ys)} H${f(X(xs))} L${f(X(xs + 14))} ${f(ys + 14)} V${f(ys + 14 + l)}`, len: xs + 20 + l }); pads.push([X(xs + 14), ys + 14 + l, 3.5]); }
  }
  return { W, paths, pads, joints };
}

function gutter(sec: HTMLElement, gw: number, side: 1 | -1, t: string, s0: number, host?: HTMLElement) {
  if (gw < 48) return;
  const box = host || sec, H = box.getBoundingClientRect().height; if (H < 320) return;
  const { W, paths, pads, joints } = lanes(gw, H, side, s0);
  // Nov (doc 4): one shared energy system draws every gutter circuit (lib/energy): same comet, same speed, one trace after the other,
  // traces extend around their corners on entry. No SVG, no per-trace CSS animation.
  if (getComputedStyle(box).position === 'static') box.style.position = 'relative';
  registerGutter({ host: box, side, W, H: Math.round(H), paths: paths.map((p) => p.d), pads, joints, tone: t as EnergyTone, seed: s0, scrolly: sec.id === 'story' });
}

// owner (R8): every section gets a quiet material under its content, the way the hero has one: graphite sections a fine
// diamond plate that fades out from one side, a diagonal light streak and a slow drifting yellow LED glow; yellow sections
// fine horizontal scan lines and a soft light; light sections brushed aluminium with a soft light from above. Low enough
// that it reads as material, never as a pattern. Placed under everything (the section is its own stacking context).
const NOTEX = new Set(['finale', 'teardown', 'top']);
function texture(sec: HTMLElement, t: 'dark' | 'light' | 'yel', k: number) {
  if (NOTEX.has(sec.id) || sec.querySelector(':scope > .se-tex')) return;
  const d = document.createElement('div'); d.className = 'se-tex se-tex-' + t + (k % 2 ? ' r' : ''); d.setAttribute('aria-hidden', 'true');
  // R9 (owner): no stripes or half-page panels; a fine grain that fades in from the top, a soft studio light, and a shine that
  // follows the pointer like the hero's (dark: the diamond plate the owner liked + the drifting yellow LED glow)
  d.innerHTML = t === 'dark' ? '<i class="pl"></i><i class="st"></i><i class="led"></i><i class="gr"></i><i class="sh"></i>' : '<i class="gr"></i><i class="lt"></i><i class="sh"></i>';
  if (getComputedStyle(sec).position === 'static') sec.style.position = 'relative';
  sec.style.isolation = 'isolate'; sec.prepend(d);
  // R11 (owner): the footer's moving glow line runs along the top edge of every section
  if (!sec.querySelector(':scope > .se-edge')) { const e = document.createElement('i'); e.className = 'se-edge'; e.setAttribute('aria-hidden', 'true'); e.style.setProperty('--ed', (-(k * 1.7) % 7).toFixed(1) + 's'); sec.prepend(e); }
}

function markEntries(sec: HTMLElement) {
  if (sec.dataset.seLife) return; sec.dataset.seLife = '1';
  // R23 #20 (speed): every read (sizes, computed styles) happens first; the marks are written in one pass at the end, so
  // the browser lays the section out once instead of once per element
  const picked = new Map<HTMLElement, number>();
  const mark = (e: Element | null, i: number) => { if (!e || picked.has(e as HTMLElement) || (e as HTMLElement).dataset.seRise != null || e.closest('[data-own-entry]')) return; const cs = getComputedStyle(e); if (cs.animationName !== 'none' || cs.position === 'fixed' || cs.opacity === '0' || cs.display === 'none' || (cs.position === 'absolute' && !(e as HTMLElement).innerText)) return; /* never wake hidden decor layers */ picked.set(e as HTMLElement, i); };
  const inPicked = (p: Element) => { for (let a: Element | null = p; a; a = a.parentElement) if (picked.has(a as HTMLElement) || (a as HTMLElement).dataset?.seRise != null) return true; return false; };
  const h2 = sec.querySelector('h2'); let i = 0;
  if (h2) { const pre = h2.previousElementSibling; if (pre && (pre as HTMLElement).getBoundingClientRect().height < 60) mark(pre, i++); mark(h2, i++); let n = h2.nextElementSibling, c = 0; while (n && c < 3) { if ((n as HTMLElement).getBoundingClientRect().height < 260) mark(n, i++); n = n.nextElementSibling; c++; } }
  // card groups: 3+ siblings of the same kind, card-sized, not already inside a marked element
  // speed (owner: "website is slow"): each parent is checked once, by its children's signature, instead of filtering the
  // siblings again for every element (that was O(n²) on the big sections and ran for all of them at load)
  const groups = new Set<Element>(), seenP = new Set<Element>(); const all = sec.getElementsByTagName('*');
  for (let x = 0; x < all.length && groups.size < 3; x++) { const p = all[x].parentElement; if (!p || seenP.has(p)) continue; seenP.add(p); if (p.children.length < 3) continue;
    const cnt = new Map<string, Element>(), num = new Map<string, number>(); for (const k of Array.from(p.children)) { const key = k.tagName + '|' + k.className; num.set(key, (num.get(key) || 0) + 1); if (!cnt.has(key)) cnt.set(key, k); }
    let first: Element | null = null; for (const [key, c] of num) if (c >= 3) { first = cnt.get(key) || null; break; } if (!first) continue;
    const b = (first as HTMLElement).getBoundingClientRect(); if (b.width < 90 || b.height < 60 || b.width > 900) continue; if (inPicked(p)) continue; groups.add(p); }
  groups.forEach((p) => { Array.from(p.children).slice(0, 12).forEach((k, j) => mark(k, Math.min(12, i + 1 + j))); });
  picked.forEach((i2, e) => { e.dataset.seRise = ''; e.style.setProperty('--i', String(i2)); });
}

// owner (28 Oct): the small corner circuits stay only where the owner kept them; every other section is clean
// R8: tall sections that felt bare (What we offer) get a few more clusters down their sides, still only in the empty
// gutters and alternating left / right like the hero: fractions of the section height where each one sits
const OWN = new Set(['finale', 'story']); // these draw their own hero-style circuits

export default function SectionLife() {
  useEffect(() => {
    let io: IntersectionObserver | null = null, eio: IntersectionObserver | null = null, pio: IntersectionObserver | null = null, t1 = 0, t2 = 0;
    const run = () => { try {
      const secs = Array.from(document.querySelectorAll('section[id]')).filter((s) => !SKIP.has(s.id) && !s.parentElement?.closest('section')) as HTMLElement[];
      io = io || new IntersectionObserver((es) => es.forEach((e) => { const el = e.target as HTMLElement; if (e.isIntersecting && e.intersectionRatio > 0.08) el.setAttribute('data-se-vis', ''); else if (!e.isIntersecting) el.removeAttribute('data-se-vis'); }), { threshold: [0, 0.08, 0.2] });
      // owner (28 Oct): each marked element plays its entrance when IT comes into view (not when the section's top edge does),
      // so long sections never finish their entrance off-screen; fully out of view resets it so it plays again next time
      eio = eio || new IntersectionObserver((es) => es.forEach((e) => { const el = e.target as HTMLElement; if (e.isIntersecting && e.intersectionRatio > 0.05) { el.setAttribute('data-se-on', ''); eio!.unobserve(el); } }), { threshold: [0, 0.05, 0.3] }); // owner (16 Nov): each entrance plays ONCE per visit, as soon as it shows (no replays, no waiting)
      // speed: a section is prepared (entrances, texture, gutter circuits) only when it comes within ~1 screen of view,
      // not all of them at load; the hero area stays instant because the first sections are already near
      pio = pio || new IntersectionObserver((es) => es.forEach((e) => { if (!e.isIntersecting) return; const sec = e.target as HTMLElement; pio!.unobserve(sec); later(sec); }), { rootMargin: '900px 0px 900px 0px' });
      secs.forEach((sec, k) => { if (sec.dataset.seQ) { if (sec.dataset.seLife) prep(sec, k); return; } sec.dataset.seQ = '1'; sec.dataset.seK = String(k); pio!.observe(sec); });
    } catch (err) { console.warn('[SectionLife]', err); } };
    // R23 #20 (owner: "still laggy"): a section's preparation measures and marks many elements; a fast scroll or a jump used
    // to prepare several sections inside the same frames. They now queue and run one per idle slot (a section that is
    // already on screen still goes first, within ~120ms).
    const Q: HTMLElement[] = []; let qBusy = false;
    const pump = () => { const idle = (window as unknown as { requestIdleCallback?: (f: (d: { timeRemaining: () => number }) => void, o?: { timeout: number }) => number }).requestIdleCallback;
      const step = () => { const sec = Q.shift(); if (!sec) { qBusy = false; return; } prep(sec, Number(sec.dataset.seK || 0)); if (Q.length) (idle ? idle(step, { timeout: 120 }) : setTimeout(step, 16)); else qBusy = false; };
      if (!qBusy && Q.length) { qBusy = true; if (idle) idle(step, { timeout: 120 }); else setTimeout(step, 16); } };
    const later = (sec: HTMLElement) => { const r = sec.getBoundingClientRect(); if (r.top < innerHeight && r.bottom > 0) Q.unshift(sec); else Q.push(sec); pump(); };
    const prep = (sec: HTMLElement, k: number) => { try {
      {
        const tn = tone(sec); /* read before any write below */ markEntries(sec); io!.observe(sec); texture(sec, tn, k); sec.querySelectorAll('[data-se-rise]').forEach((el) => { if (!(el as HTMLElement).dataset.seObs) { (el as HTMLElement).dataset.seObs = '1'; eio!.observe(el); } });
        // R10 U2: every home section gets the same circuits, only in its empty side gutters (sections with their own
        // hero-style circuits keep theirs: story, finale)
        const host = sec.id === 'quality' ? (sec.querySelector('.bt-pin') as HTMLElement | null) || undefined : sec.id === 'story' ? (sec.querySelector('.st-pin') as HTMLElement | null) || undefined : undefined; /* R33 G23: the story's stage is pinned while you scroll its timeline; its circuits live on the pinned stage so they stay with you, and their pulses run with your scrolling */
        if (window.innerWidth >= 1100 && !OWN.has(sec.id) && !(host || sec).querySelector(':scope > .se-gut')) { const t = tn, e = contentEdges(host || sec);
          const hs = Array.from(sec.id).reduce((a, c) => (a * 31 + c.charCodeAt(0)) % 100000, 7); const g = Math.max(e.l, e.r, sec.id === 'story' ? 80 : 0); /* R15 (owner: "where are the circuits that scroll with you along the timeline?"): the story's album fills the width, so it gets the standard 80 px gutters */ /* owner (17 Nov): both sides always get their circuits (one stray wide element no longer kills the left one) */ gutter(sec, g, 1, t, hs + 101, host); gutter(sec, g, -1, t, hs * 3 + 977, host); }
      }
    } catch (err) { console.warn('[SectionLife]', err); } };
    (window as unknown as { __seLife?: () => void }).__seLife = run;
    // the shine follows the pointer inside whichever section it is over (one listener, at most one write per frame)
    let pend: PointerEvent | null = null, rq = 0, cur: HTMLElement | null = null;
    const mv = (e: PointerEvent) => { pend = e; if (!rq) rq = requestAnimationFrame(() => { rq = 0; const ev = pend; if (!ev) return; const sec = (ev.target as Element | null)?.closest?.('section[id]') as HTMLElement | null; const tex = sec?.querySelector(':scope > .se-tex') as HTMLElement | null;
      if (cur && cur !== tex) cur.classList.remove('lit'); cur = tex; if (!tex || !sec) return; const b = sec.getBoundingClientRect(); tex.style.setProperty('--mx', (ev.clientX - b.left).toFixed(0) + 'px'); tex.style.setProperty('--my', (ev.clientY - b.top).toFixed(0) + 'px'); tex.classList.add('lit'); }); };
    window.addEventListener('pointermove', mv, { passive: true });
    // the sections arrive late (the home page renders in the browser): keep checking for the first 30s; already-done
    // sections are skipped, so each pass is cheap
    let n = 0; t1 = window.setInterval(() => { run(); if (++n > 15) clearInterval(t1); }, 2000); t2 = window.setTimeout(run, 600);
    // Item 20: an entrance must never leave content hidden. If the observer is late (rapid scroll, a jump, a return visit),
    // anything on screen or already scrolled past is shown shortly after scrolling pauses, and a slow backstop repeats it.
    const reveal = () => { const vh = window.innerHeight; document.querySelectorAll('[data-se-rise]:not([data-se-on])').forEach((el) => { const r = (el as HTMLElement).getBoundingClientRect(); if (r.bottom < vh * 0.98 && r.height > 0 || (r.top < vh * 0.9 && r.bottom > 0)) { el.setAttribute('data-se-on', ''); eio && eio.unobserve(el); } }); };
    let st = 0; const onScroll = () => { clearTimeout(st); st = window.setTimeout(reveal, 350); };
    window.addEventListener('scroll', onScroll, { passive: true }); const t3 = window.setInterval(reveal, 4000); /* speed: a safety net only, the IntersectionObserver reveals entries */ window.addEventListener('pageshow', reveal);
    return () => { clearInterval(t1); clearTimeout(t2); clearInterval(t3); clearTimeout(st); window.removeEventListener('scroll', onScroll); window.removeEventListener('pageshow', reveal); io && io.disconnect(); eio && eio.disconnect(); pio && pio.disconnect(); window.removeEventListener('pointermove', mv); cancelAnimationFrame(rq); };
  }, []);
  return null;
}
