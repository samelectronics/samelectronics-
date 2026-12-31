'use client';
/**
 * R16 · rule 2 + rule 3 (owner: "the circles show cheap layers of a so-called pulse, the moving light is flat colour or a
 * weird colour with highlighted areas around it, cartoonish; yellow circuits can't have a white light; every circuit,
 * every pulse, every moving energy light checked and made professional").
 *
 * One effect for EVERY circuit on the site (the hero's own board, the side circuits SectionLife draws on each section,
 * and any other SVG whose traces run the sePulse animation). It upgrades them in place, so every section gets the same
 * look and nothing is styled twice:
 *  · the moving light becomes a comet: a bright head, a body and a tail that fade out, and a soft halo, all moving as
 *    one (each layer is the same path with its own dash, its start shifted so all the heads line up);
 *    yellow energy on graphite and white backgrounds, graphite energy on yellow, never white;
 *  · pads become real pads: a solid core with depth (light from the top left) and a thin rim, no translucent ring;
 *    the pad where a pulse arrives lights up for a moment exactly when the head reaches it, then settles.
 * Only stroke-dashoffset and opacity animate (no filters), so it stays light on phones. Reduced motion: pads only.
 */
import { useEffect } from 'react';

const NS = 'http://www.w3.org/2000/svg';
const PULSE = /^sePulse(Rev)?$/;

type Tone = 'y' | 'g'; // y = yellow energy (graphite or white surface), g = graphite energy (yellow surface)

/** the colour the original pulse was drawn in tells us the surface: graphite strokes sit on yellow */
function toneOf(stroke: string): Tone {
  const m = stroke.match(/\d+(\.\d+)?/g); if (!m) return 'y';
  const [r, g, b] = m.map(Number); return r < 90 && g < 90 && b < 90 ? 'g' : 'y';
}

function defs(svg: SVGSVGElement) {
  if (svg.querySelector(':scope > defs[data-fx]')) return;
  const d = document.createElementNS(NS, 'defs'); d.setAttribute('data-fx', '1');
  // light from the top left; the core stays brand yellow, the edge a deeper yellow, never gold or amber
  d.innerHTML = '<radialGradient id="seFxPadY" cx=".38" cy=".34" r=".72"><stop offset="0" stop-color="#FFE38F"/><stop offset=".55" stop-color="#F7C032"/><stop offset="1" stop-color="#E9B52E"/></radialGradient>'
    + '<radialGradient id="seFxPadG" cx=".38" cy=".34" r=".72"><stop offset="0" stop-color="#6A6C70"/><stop offset=".55" stop-color="#3D3E3F"/><stop offset="1" stop-color="#26282B"/></radialGradient>';
  svg.prepend(d);
}

const timing = (el: Element) => {
  const cs = getComputedStyle(el), name = cs.animationName.split(',')[0].trim();
  if (!PULSE.test(name)) return null;
  const sec = (v: string) => { const x = v.split(',')[0].trim(); return x.endsWith('ms') ? parseFloat(x) / 1000 : parseFloat(x) || 0; };
  return { name, dur: sec(cs.animationDuration), delay: sec(cs.animationDelay), rev: name.endsWith('Rev') };
};

/** one layer of the comet: the same trace, a dash of length L (of 1000), its start shifted so its head meets the others */
function layer(src: SVGPathElement, L: number, w: number, color: string, op: number, t: { name: string; dur: number; delay: number; rev: boolean }) {
  const p = document.createElementNS(NS, 'path');
  p.setAttribute('d', src.getAttribute('d') || ''); p.setAttribute('pathLength', '1000');
  p.setAttribute('fill', 'none'); p.setAttribute('stroke', color); p.setAttribute('stroke-width', String(w));
  p.setAttribute('stroke-linecap', 'round'); p.setAttribute('stroke-linejoin', 'round'); p.setAttribute('class', 'se-fx-c');
  p.dataset.fx = 'layer'; // never upgraded again (it runs the same animation as the trace it copies)
  // forward pulses run head-first along the path; a longer dash has to start that much earlier for the heads to meet
  // (reversed pulses lead with the start of their dash, so their heads already meet: no shift)
  const head = 48, shift = t.rev ? 0 : ((L - head) / 1000) * t.dur;
  p.style.strokeDasharray = L + ' ' + (1000 - L); p.style.opacity = String(op);
  p.style.animation = `${t.name} ${t.dur}s ${(t.delay + shift).toFixed(3)}s linear infinite`;
  return p;
}

function upgradePulse(path: SVGPathElement, svg: SVGSVGElement, reduce: boolean) {
  if (path.dataset.fx) return; const t = timing(path); if (!t || !t.dur) return;
  path.dataset.fx = '1';
  const cs = getComputedStyle(path), tone = toneOf(cs.stroke), w = Math.max(1.6, Math.min(3, parseFloat(cs.strokeWidth) || 2));
  // the wide translucent copies (the "sleeve") are dropped; only the trace itself keeps its place
  const wide = parseFloat(cs.strokeWidth) > 5 || path.classList.contains('se-glowcopy') || path.classList.contains('gl');
  path.style.visibility = 'hidden';
  if (wide || reduce) return;
  const g = document.createElementNS(NS, 'g'); g.setAttribute('class', 'se-fx-pulse se-fx-' + tone); g.setAttribute('aria-hidden', 'true');
  if (path.getAttribute('clip-path')) g.setAttribute('clip-path', path.getAttribute('clip-path') || '');
  const Y = tone === 'y';
  g.append(
    // halo: three soft widths that fade outwards, so it reads as light, never as a hard sleeve
    layer(path, 110, w * 4, Y ? '#F7C032' : '#26282B', 0.05, t),
    layer(path, 90, w * 2.8, Y ? '#F7C032' : '#26282B', 0.08, t),
    layer(path, 70, w * 1.9, Y ? '#FFDB6E' : '#26282B', 0.14, t),
    layer(path, 230, w, Y ? '#F7C032' : '#26282B', 0.22, t),                   // tail
    layer(path, 120, w, Y ? '#F7C032' : '#26282B', 0.55, t),                   // body
    layer(path, 48, w + 0.6, Y ? '#FFDB6E' : '#3D3E3F', 1, t),                 // head: the brightest point (graphite stays graphite on yellow, never black)
  );
  path.after(g);
  // the pad at the end of this trace lights up as the head arrives
  try {
    const len = path.getTotalLength(), end = path.getPointAtLength(t.rev ? 0 : len);
    svg.querySelectorAll<SVGCircleElement>('circle[data-fx-pad]').forEach((c) => {
      const dx = +c.getAttribute('cx')! - end.x, dy = +c.getAttribute('cy')! - end.y;
      if (dx * dx + dy * dy < 64 && !c.dataset.fxHit) {
        c.dataset.fxHit = '1';
        const h = document.createElementNS(NS, 'circle'); h.setAttribute('class', 'se-fx-hit se-fx-' + tone);
        h.setAttribute('cx', c.getAttribute('cx')!); h.setAttribute('cy', c.getAttribute('cy')!); h.setAttribute('r', String(+c.getAttribute('r')! * 2.6));
        h.style.animation = `seFxHit ${t.dur}s ${t.delay}s linear infinite`;
        c.before(h);
      }
    });
  } catch { /* a path with no geometry yet */ }
}

function upgradePads(svg: SVGSVGElement) {
  svg.querySelectorAll<SVGCircleElement>('circle').forEach((c) => {
    if (c.dataset.fxPad || c.classList.contains('se-fx-hit')) return;
    const r = +(c.getAttribute('r') || 0); if (r < 2.5 || r > 7) return;
    const cs = getComputedStyle(c), f = cs.fill; if (!f || f === 'none') return;
    const tone = toneOf(f) === 'g' ? 'g' : 'y';
    c.dataset.fxPad = tone; c.style.fill = tone === 'y' ? 'url(#seFxPadY)' : 'url(#seFxPadG)';
    c.style.stroke = tone === 'y' ? 'rgba(38,40,43,.55)' : 'rgba(247,192,50,.55)'; c.style.strokeWidth = '1.2';
  });
}

// speed (owner: "the site freezes while scrolling"): this used to re-scan EVERY svg path on the page 0.4 s after ANY change
// anywhere, asking the browser for each path's computed style; paths that are not pulses were never marked, so thousands of
// icon paths were re-checked again and again (12 s of work in one scroll through Home). Now each path is checked once
// (a WeakSet, no attribute write), only the nodes that were actually added are looked at, and the work waits for idle time.
const checked = new WeakSet<Element>();
function scan(reduce: boolean, roots: ParentNode[]) {
  const svgs = new Set<SVGSVGElement>();
  const look = (p: SVGPathElement) => { if (checked.has(p) || p.dataset.fx) return; checked.add(p); if (timing(p)) svgs.add(p.ownerSVGElement as SVGSVGElement); };
  roots.forEach((r) => {
    if ((r as Element).tagName === 'path') look(r as SVGPathElement);
    (r as ParentNode).querySelectorAll?.<SVGPathElement>('svg path:not([data-fx])').forEach(look);
  });
  svgs.forEach((svg) => {
    if (!svg || svg.closest('.no-fx')) return;
    defs(svg); upgradePads(svg);
    svg.querySelectorAll<SVGPathElement>('path:not([data-fx])').forEach((p) => upgradePulse(p, svg, reduce));
  });
}

export default function CircuitFx() {
  useEffect(() => {
    const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    const ric = (window as unknown as { requestIdleCallback?: (f: () => void, o?: { timeout: number }) => number }).requestIdleCallback;
    let t = 0, pending: ParentNode[] = [];
    const run = () => { t = 0; const roots = pending; pending = []; try { scan(reduce, roots); } catch (e) { console.warn('[CircuitFx]', e); } };
    const soon = () => { if (!t) t = ric ? ric(run, { timeout: 1500 }) : window.setTimeout(run, 400); };
    pending = [document]; run();
    const mo = new MutationObserver((recs) => {
      for (const r of recs) r.addedNodes.forEach((n) => { if (n.nodeType === 1 && ((n as Element).tagName === 'path' || (n as Element).querySelector?.('path'))) pending.push(n as Element); });
      if (pending.length) soon();
    });
    mo.observe(document.body, { childList: true, subtree: true });
    return () => { mo.disconnect(); };
  }, []);
  return null;
}
