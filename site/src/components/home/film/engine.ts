// R43 · the Home films. Real pieces of the Shop (photographed by scripts/film/shoot.mjs) and the real part pictures stand
// as separate objects in real 3D (CSS perspective) in front of a studio wall. One message per scene, a clear margin on
// every side, one kind of cut. `draw(t)` places everything for one moment, so the film can be paused, rewound and tested.
export type Film = { draw: (t: number) => void; dur: number; closeStart: number; closeLen: number; hold: () => void; destroy: () => void; scenes: { id: string; t0: number; d: number }[] };
type Tone = 'g' | 'w' | 'y';
type Scene = { id: string; d: number; tone: Tone; at: (l: number) => void; el: HTMLElement };

const cl = (v: number) => (v < 0 ? 0 : v > 1 ? 1 : v);
const K = (t: number, a: number, d: number) => cl((t - a) / d);
const out = (k: number) => (k >= 1 ? 1 : 1 - Math.pow(2, -10 * k));
const io = (k: number) => (k < 0.5 ? 4 * k * k * k : 1 - Math.pow(-2 * k + 2, 3) / 2);
const spring = (k: number) => 1 + 2.2 * Math.pow(k - 1, 3) + 1.2 * Math.pow(k - 1, 2);
const mix = (a: number, b: number, k: number) => a + (b - a) * k;
const CUT = 0.6;

const T = (s: string) => { const w = window as unknown as { seI18n?: { t: (s: string) => string } }; return w.seI18n ? w.seI18n.t(s) : s; };
const add = (cls: string, to: HTMLElement, tag = 'div') => { const e = document.createElement(tag); e.className = cls; to.appendChild(e); return e; };
const pic = (src: string, cls: string, to: HTMLElement) => { const e = add(cls, to, 'img') as HTMLImageElement; e.alt = ''; e.decoding = 'async'; e.draggable = false; e.src = src; return e; };
const css = (e: HTMLElement, tf: string, op = 1) => { e.style.transform = tf; const o = op.toFixed(3); if (e.dataset.o !== o) { e.dataset.o = o; e.style.opacity = o; } };

export function createFilm(host: HTMLElement, opts: { visible?: () => number }): Film {
  const root = add('fl', host); root.setAttribute('aria-hidden', 'true'); root.setAttribute('data-no-i18n', '');
  const lang = document.documentElement.lang || 'en', rtl = document.documentElement.dir === 'rtl', D = rtl ? -1 : 1;
  // pictures come in three sizes; the one nearest to its real size on this screen is used, so small screens stay smooth
  const px = host.getBoundingClientRect().width * Math.min(3, window.devicePixelRatio || 1), size = (full: number, share: number) => { const need = px * share; return full * 0.3 >= need * 0.85 ? '-s' : full * 0.55 >= need * 0.85 ? '-m' : ''; };
  const sm = (base: string, full: number, share: number) => base + size(full, share) + '.webp';
  // the hero is scaled after layout (differently on a laptop, a tablet and a phone); 3D layers are drawn before that scaling, so
  // the film is laid out at the size you really see and scaled back: words and pictures stay sharp everywhere
  let ratio = 1; const measure = () => { const z = (host as unknown as { currentCSSZoom?: number }).currentCSSZoom || 1, r = host.offsetWidth ? host.getBoundingClientRect().width / (host.offsetWidth * z) : 1; if (!(r > 0.2 && r < 5) || Math.abs(r / ratio - 1) < 0.05) return; ratio = r; ver++;
    const on = Math.abs(r - 1) > 0.05; root.style.inset = on ? '0 auto auto 0' : ''; root.style.width = root.style.height = on ? r * 100 + '%' : ''; root.style.transformOrigin = '0 0'; root.style.transform = on ? `scale(${1 / r})` : ''; root.style.borderRadius = on ? '0' : ''; };
  root.dir = rtl ? 'rtl' : 'ltr';
  let ver = 0; // goes up when the size, the visible share or the fonts change: only then is anything measured again (never per frame)
  document.fonts?.ready.then(() => { ver++; });
  const A = '/assets/film/' + (/^ar/.test(lang) ? 'ar' : 'en') + '/p-', S: Scene[] = [];

  // the circuits are really there: raised on the studio wall and path traced (scripts/palletfilm/blender/wall.py, the same
  // numbers); here only the light runs on them, a spark with a fading tail that lights each pad when it arrives
  type Route = [string, number, [number, number, number][]]; // path, line width, pads [x, y, where on the path 0..1]
  const R = (d: string, x: number, y: number): Route => [d, .82, [[x, y, 1]]];
  const EDGE: Route[] = [R('M-4 70H10L16 76H30', 30, 76), R('M104 58H92L82 68H72', 72, 68), R('M88 -4V4L95 11V40', 95, 40), R('M-4 104H6L14 112H28', 28, 112), R('M78 146V134L72 128V118', 72, 118),
    R('M-4 74H8L14 80H26', 26, 80), R('M104 62H94L84 72H75', 75, 72), R('M84 -4V6L91.5 13.500V30', 91.5, 30), R('M104 96H90L84 102H72', 72, 102), R('M74 146V136L68 130V121', 68, 121), R('M-4 122H1L5 126V137', 5, 137)];
  const wallPic = (n: string, share: number, to: HTMLElement) => pic('/assets/film/walls/' + n + (px * share > 700 ? '' : '-s') + '.webp', 'fl-wp', to);
  const TAIL: [number, number][] = [[20, .16], [14, .22], [9, .3], [5, .45], [2, .8]];
  const tone = (e: Element) => (e.closest('.t-w') ? 'w' : e.closest('.t-y') ? 'y' : 'g');
  const board = (svg: SVGElement, set: Route[]) => { const NS = 'http://www.w3.org/2000/svg', mk = (n: string, at: Record<string, string | number>, to: Element) => { const e = document.createElementNS(NS, n) as SVGElement; for (const k in at) e.setAttribute(k, String(at[k])); to.appendChild(e); return e; };
    const gs = set.map(([d, w, ps]) => { const g = mk('g', {}, svg), base = mk('path', { d, class: 'b', 'stroke-width': w }, g) as SVGPathElement, len = base.getTotalLength(), pts: DOMPoint[] = []; for (let i = 0; i <= 80; i++) pts.push(base.getPointAtLength(len * i / 80));
      const tail = TAIL.map(([n, o]) => ({ n, e: mk('path', { d, class: 'e', 'stroke-width': w * 1.25, 'stroke-opacity': o, 'stroke-dasharray': `${n} ${len * 2 + 60}` }, g) })), pads = ps.map(([x, y, at]) => ({ at, h: mk('circle', { cx: x, cy: y, r: 8, class: 'h', fill: 'url(#flg-' + tone(svg) + ')' }, g), p: mk('circle', { cx: x, cy: y, r: 1.15, class: 'p' }, g) }));
      return { len, pts, tail, pads, hd: mk('circle', { r: 4.6, class: 'h', fill: 'url(#flg-' + tone(svg) + ')', cx: 0, cy: 0 }, g), hc: mk('circle', { r: .62, class: 'k', cx: 0, cy: 0 }, g) }; });
    // q[i] = how far along its route each spark is, 0..1 (a little more, so the tail leaves too); outside that it is dark
    return (q: number[], glow: number[][]) => gs.forEach((g, i) => { const x = q[i] * g.len, on = q[i] > 0 && x < g.len + 22; g.tail.forEach(({ n, e }) => { e.style.visibility = on ? '' : 'hidden'; if (on) e.setAttribute('stroke-dashoffset', (n - x).toFixed(2)); });
      const h = on && q[i] <= 1, P = g.pts[Math.min(80, Math.max(0, Math.round(q[i] * 80)))]; [g.hd, g.hc].forEach((c) => { c.style.visibility = h ? '' : 'hidden'; if (h) c.setAttribute('transform', `translate(${P.x.toFixed(2)} ${P.y.toFixed(2)})`); });
      g.pads.forEach((p, j) => { const v = glow[i][j]; p.h.style.opacity = Math.min(1, v).toFixed(2); p.p.style.opacity = Math.min(1, v * 1.4).toFixed(2); }); }); };
  const svgIn = (to: HTMLElement, w = 100) => { to.innerHTML = `<svg viewBox="0 0 ${w} 142" preserveAspectRatio="xMidYMid slice"><defs>${['g', 'w', 'y'].map((t) => `<radialGradient id="flg-${t}"><stop offset="0" stop-color="${t === 'y' ? '#26282B' : '#F7C032'}" stop-opacity="${t === 'y' ? .4 : .75}"/><stop offset="1" stop-color="${t === 'y' ? '#26282B' : '#F7C032'}" stop-opacity="0"/></radialGradient>`).join('')}</defs></svg>`; return to.firstChild as SVGElement; };
  const wires = (el: HTMLElement, tn: Tone, n: number) => { const bg = add('fl-bg', el); wallPic(tn, 1, bg); const w = add('fl-wires', bg), draw = board(svgIn(w), EDGE), order = [0, 1, 2, 3, 4, 5, 6, 7, 8, 9, 10];
    // the sparks come in from every edge towards the thing in the middle, two or three at a time, and each pad stays warm after
    return (l: number) => { const q = order.map((i) => { const a = l - .15 - ((i * 3 + n * 2) % 11) * .17; return a < 0 ? -1 : (a % 2.1) / .72; }); draw(q, q.map((x) => [x >= 1 ? .3 + Math.exp(-(x - 1) * 1.7) * .7 : x > 0 ? .22 : 0]));
      bg.style.transform = `scale(${(1.09 - out(K(l, 0, 1.6)) * .05 - l * .004).toFixed(4)}) translate3d(${((n % 2 ? 1 : -1) * (.9 - l * .3)).toFixed(3)}%,${(-.8 + l * .16).toFixed(3)}%,0)`; }; };
  // the ring that runs over the floor when something heavy lands
  const wave = (to: HTMLElement) => { const w = add('fl-wave', to); return (l: number) => { const k = K(l, 0, 0.7); css(w, `translate(-50%,-50%) scale(${0.25 + out(k) * 0.95})`, k > 0 && k < 1 ? (1 - k) * 0.9 : 0); }; };
  // a sentence that lives in the dictionary as one piece is laid on two lines, split where the two halves are closest in length
  const two = (s: string): [string, string] => { const w = T(s).split(/\s+/); if (w.length < 2) return [T(s), '']; let b = 1, bd = 1e9; for (let i = 1; i < w.length; i++) { const d = Math.abs(w.slice(0, i).join(' ').length - w.slice(i).join(' ').length); if (d < bd) { bd = d; b = i; } } return [w.slice(0, b).join(' '), w.slice(b).join(' ')]; };

  const scene = (id: string, d: number, tone: Tone, build: (el: HTMLElement) => (l: number) => void) => {
    const el = add('fl-sc t-' + tone, root); el.dataset.s = id; const w = id === 'punch' ? () => {} : wires(el, tone, S.length), at = build(el);
    S.push({ id, d, tone, el, at: (l) => { w(l); at(l); } });
  };
  // the headline: bold shaded letters that roll in like the reels of a counter, faded copies of the word running ahead of it.
  // Three ways: every other word up and down (rise), words land from the camera (slam), one whole line down and the other up
  // (slide); the second line then fills with its colour from the reading side
  const head = (el: HTMLElement, a: string, b = '', base = 13.2, kind: 'rise' | 'slam' | 'slide' = 'rise') => {
    const h = add('fl-h k-' + kind, el), ws: HTMLElement[] = []; let l2: HTMLElement[] = [];
    h.style.fontSize = base + 'cqw'; [a, b].filter(Boolean).forEach((s, i) => { const ln = add('fl-ln' + (i ? ' two' : ''), h); T(s).split(/\s+/).forEach((w) => { const m = add('fl-m', ln, 'span'), x = add('fl-w', m, 'span'); x.textContent = w; x.dataset.w = w; ws.push(x); if (i) l2.push(x); ln.append(' '); }); });
    const lns = [...h.children] as HTMLElement[];
    // each line stays on one line in every language: a longer sentence is set a little smaller, never past the margin
    let done = -1; const fit = () => { if (done === ver) return; done = ver; const w = h.clientWidth; if (!w) { done = -1; return; } h.style.fontSize = base + 'cqw'; h.style.whiteSpace = 'nowrap'; const need = Math.max(...[...h.children].map((q) => (q as HTMLElement).scrollWidth)), k = Math.min(1, w / need); if (k < 1) h.style.fontSize = (base * Math.max(0.62, k * 0.99)).toFixed(2) + 'cqw'; if (k < 0.62) h.style.whiteSpace = ''; };
    const roll = (x: HTMLElement, k: number, dir: number) => { const g = k < 1 ? String(dir) : ''; if (x.dataset.g !== g) x.dataset.g = g; x.style.transform = k < 1 ? `translateY(${((1 - k) * dir * 3.3).toFixed(3)}em)` : ''; };
    return (l: number) => { fit();
      if (kind === 'slam') ws.forEach((x, i) => { const k = K(l, 0.1 + i * 0.13, 0.3), e = 1 - Math.pow(1 - k, 3); css(x, `scale(${mix(1.22, 1, e)})`, Math.min(1, k * 1.6)); });
      else if (kind === 'slide') lns.forEach((n, j) => [...n.querySelectorAll<HTMLElement>('.fl-w')].forEach((x, i) => roll(x, out(K(l, 0.08 + j * 0.1 + i * 0.05, 0.95)), j ? 1 : -1)));
      else ws.forEach((x, i) => roll(x, out(K(l, 0.08 + i * 0.1, 0.9)), i % 2 ? -1 : 1));
      l2.forEach((x, i) => { x.style.setProperty('--f', (100 - io(K(l, 0.55 + i * 0.16, 0.6)) * 100).toFixed(1) + '%'); });
    };
  };
  const arrow = (el: HTMLElement) => { const m = add('fl-mouse', el); m.innerHTML = '<i></i><svg viewBox="0 0 24 24"><path d="M4 2v17.2l4.6-4.1 2.9 6.7 3.2-1.4-2.9-6.6h6.2z" fill="#fff" stroke="#26282B" stroke-width="1.4" stroke-linejoin="round"/></svg>';
    const ring = m.firstChild as HTMLElement;
    return (l: number, from: [number, number], to: [number, number], t0: number, click: number) => { const k = io(K(l, t0, 0.8)), p = Math.exp(-Math.pow((l - click) * 11, 2)), r = K(l, click, 0.5);
      css(m, `translate3d(${mix(from[0], to[0], k) * 0.84}cqw,${mix(from[1], to[1], k) * 0.72}cqw,22cqw) scale(${1 - p * 0.18})`, K(l, t0, 0.2)); css(ring, `translate(-50%,-50%) scale(${0.2 + r * 1.3})`, r > 0 && r < 1 ? (1 - r) * 0.7 : 0); }; };
  const emblem = (el: HTMLElement) => { const w = add('fl-em', el); add('fl-halo', w); const c = add('fl-coin', w); pic('/assets/se-logo-' + (px * .42 > 330 ? 512 : px * .42 > 150 ? 320 : 128) + '.webp', '', c); const s = add('fl-sweep', c);
    return (l: number) => { const k = out(K(l, 0.05, 1.1)); css(w, `translateZ(${(1 - k) * -90}cqw) rotateY(${(1 - k) * -56 * D + Math.sin(l * 0.9) * 5}deg) rotateX(${Math.cos(l * 0.8) * 3}deg)`); s.style.transform = `translateX(${mix(-160, 160, io(K(l, 0.9, 1.1)))}%) skewX(-18deg)`; }; };

  /* 1 · the logo */
  scene('logo', 2.8, 'g', (el) => { const e = emblem(el), n = add('fl-name', el), m = add('fl-w', add('fl-m', n, 'span'), 'span'), s = add('fl-sub', el); m.textContent = 'Sam Electronics'; m.dir = 'ltr'; s.textContent = T('Quality · Warranty · Price');
    return (l) => { e(l); m.style.transform = `translateY(${(1 - out(K(l, 0.55, 0.8))) * 112}%)`; css(s, '', K(l, 1, 0.5)); }; });

  /* 1b · quality, warranty, price, each alone: the camera glides along one wall and one circuit; the word stands in a reel of
     its own faded copies that runs up, then down; the spark reaches its pad and the word lights up */
  scene('punch', 5.6, 'g', (el) => { el.classList.add('fl-run'); const wall = add('fl-wall', el), sv = add('fl-long', wall); const I = [0, 1, 2], at = I.map((i) => (58.485 + i * 104.97) / 326.91);
    wallPic('long', 3, sv); const sp = add('fl-ls', sv), M = 'M-6 100' + I.map((i) => `H${26 + i * 100}L${32 + i * 100} 94H${68 + i * 100}L${74 + i * 100} 100`).join('') + 'H306';
    const draw = board(svgIn(sp, 300), [[M, .82, I.map((i) => [50 + i * 100, 94, at[i]] as [number, number, number])], ...I.map((i) => [`M${-6 + i * 100} 104.5H${28 + i * 100}L${34 + i * 100} 98.5H${44 + i * 100}`, .82, [[44 + i * 100, 98.5, 1]]] as Route), ...I.map((i) => [`M${56 + i * 100} 98.5H${66 + i * 100}L${72 + i * 100} 104.5H${92 + i * 100}`, .82, [[56 + i * 100, 98.5, 0], [92 + i * 100, 104.5, 1]]] as Route)]);
    const ws = ['Quality', 'Warranty', 'Price'].map((w, i) => { const b = add('fl-pw', wall), g = add('fl-pg', b, 'i'), c = add('fl-pc', b), t = T(w); [-2, -1, 0, 1, 2].forEach((n) => { const x = add('fl-pd n' + Math.abs(n), c, 'span'); x.textContent = t; x.style.setProperty('--n', String(n)); }); const f = add('fl-pf', c, 'span'); f.textContent = t; b.style.setProperty('--i', String(i)); return { b, c, d: c.children[2] as HTMLElement, f, g }; }); let done = -1;
    const hit = [0.75, 2.3, 3.85], pos = (l: number) => (l < hit[0] ? at[0] * io(K(l, 0, hit[0])) : l < hit[1] ? mix(at[0], at[1], io(K(l, hit[0] + .55, 1))) : l < hit[2] ? mix(at[1], at[2], io(K(l, hit[1] + .55, 1))) : mix(at[2], 1.06, io(K(l, hit[2] + .8, 1.1))));
    return (l) => { if (done !== ver && ws[0].b.clientWidth) { done = ver; const w = ws[0].b.clientWidth, k = Math.min(1, ...ws.map(({ b, d }) => { b.style.fontSize = '19cqw'; return w / d.offsetWidth; })); ws.forEach(({ b }) => { b.style.fontSize = (19 * k).toFixed(2) + 'cqw'; }); }
      const cam = io(K(l, hit[0] + .5, 1.02)) + io(K(l, hit[1] + .5, 1.02)); wall.style.transform = `translate3d(${(-cam * 100 - l * .5) * D}cqw,0,0)`;
      const lit = hit.map((h) => (l > h ? .4 + Math.exp(-(l - h) * 3) * .6 : 0)); draw([pos(l), ...hit.map((h) => (l > h - .5 ? (l - h + .5) / .5 : -1)), ...hit.map((h) => (l > h ? (l - h) / .8 : -1))], [lit, ...lit.map((v) => [v * .8]), ...hit.map((h, i) => [lit[i] * .8, l > h + .8 ? .7 : 0])]);
      ws.forEach(({ b, c, f, g }, i) => { const u = l - hit[i], dir = i % 2 ? -1 : 1, k = out(K(l, i ? hit[i] - .95 : 0, 1.15)), q = io(K(u, -.06, .5)); css(b, '', K(l, i ? hit[i] - .95 : 0, .25)); c.style.transform = `translateY(${((1 - k) * dir * 2.6 - Math.max(0, u) * dir * .035).toFixed(4)}em)`; f.style.setProperty('--q', (q * 130 - 15).toFixed(1) + '%'); css(g, '', q * (.55 + Math.exp(-Math.max(0, u) * 2.4) * .45)); }); }; });

  /* 2 · find it: the real search field and its real results */
  scene('find', 4.8, 'w', (el) => { const h = head(el, 'Find it', 'in seconds.', 13.2, 'rise'), z = add('fl-zone', el), g = add('fl-3d fl-find', z), f = add('fl-field', g); pic(sm(A + 'field', 1152, .84), '', f);
    const ty = add('fl-type', f, 'span'), word = 'iPhone 14'; ty.dir = 'ltr'; const list = add('fl-list', g), rows = [0, 1, 2, 3].map((i) => { const r = add('fl-row', list); pic(sm(A + 'row' + i, 1044, .8), '', r); return r; }), m = arrow(g);
    return (l) => { h(l); const k = out(K(l, 0.25, 1)); css(g, `translateY(${(1 - k) * 60}cqw) rotateX(${mix(38, 7, k)}deg) rotateY(${(-9 + l * 2.2) * D}deg)`, K(l, 0.2, 0.3));
      const tx = word.slice(0, Math.floor(K(l, 0.9, 0.75) * word.length)); if (ty.textContent !== tx) ty.textContent = tx; ty.classList.toggle('on', l < 1.9);
      const o = out(K(l, 1.6, 0.6)); css(list, `rotateX(${(1 - o) * -80}deg)`, K(l, 1.55, 0.15)); rows.forEach((r, i) => { const q = out(K(l, 1.75 + i * 0.09, 0.6)); css(r, `translateY(${(1 - q) * 40}%)`, q); });
      rows[0].classList.toggle('on', l > 3.45); m(l, [92, 112], [rtl ? 34 : 62, 33], 2.6, 3.55); }; });

  /* 3 · the same screen in three real qualities, turning in front of the camera */
  scene('choose', 5, 'y', (el) => { const h = head(el, 'One screen.', 'Three prices.', 13.2, 'slide'), z = add('fl-zone', el), g = add('fl-3d fl-ring', z), cs = [0, 1, 2].map((i) => { const c = add('fl-card', g); pic(sm(A + 'card' + i, 564, .52), '', c); add('fl-dim', c); return c; });
    return (l) => { h(l); const k = out(K(l, 0.25, 1.1)), pos = io(K(l, 2, 0.7)) + io(K(l, 3.5, 0.7)); css(g, `translateY(${(1 - k) * 90}cqw) rotateX(${mix(30, 4, k)}deg) rotateY(${Math.sin(l * 0.8) * 3}deg)`, K(l, 0.2, 0.3));
      cs.forEach((c, i) => { let o = i - pos; if (o > 1.5) o -= 3; if (o < -1.5) o += 3; const a = Math.min(1, Math.abs(o)); css(c, `translateX(${o * 52 * D}%) translateZ(${-a * 42}cqw) rotateY(${-o * 34 * D}deg)`); c.style.zIndex = String(10 - Math.round(a * 9)); (c.lastChild as HTMLElement).style.opacity = String(a * 0.5); }); }; });

  /* 3b · every grade, with the same labels as in the Shop: the screen turns, and its label turns with it */
  scene('grades', 4.8, 'w', (el) => { const h = head(el, 'Every grade.', 'Clearly marked.', 13.2, 'slam'), z = add('fl-zone', el), gl = add('fl-glow', z); add('fl-ps', z); const p = add('fl-part gr', z), im = pic(sm('/assets/film/parts/solo-scr-apple', 690, 1), '', p);
    const ts = ([['Original', 'OR', 'Service Pack'], ['Incell', 'IN', 'ZY'], ['AAA', 'AQ', 'GX']]).map(([n, q, mk]) => { const t = add('fl-tags', p), a = add('fl-tag q-' + q, t, 'span'), b = add('fl-tag mk', t, 'span'); a.textContent = T(n); b.textContent = mk; b.dir = 'ltr'; return { a, b }; });
    return (l) => { h(l); const k = out(K(l, 0.25, 0.8)), at = [0.55, 1.95, 3.35], tn = io(K(l, 1.65, 0.6)) + io(K(l, 3.05, 0.6)); css(im, `translate3d(0,${(1 - k) * 60 + Math.sin(l * 1.6) * 1.2}%,${Math.sin((tn % 1) * Math.PI) * -26}cqw) rotateY(${((1 - k) * -140 + tn * 360 - 12 + ((l * 5) % 60)) * D}deg)`, K(l, 0.2, 0.12)); css(gl, '', K(l, 0.3, 0.6) * (0.75 + at.reduce((m, t) => m + (l > t ? Math.exp(-(l - t) * 5) : 0), 0) * 0.5));
      ts.forEach(({ a, b }, i) => { const u = l - at[i], q = i < 2 ? K(u, 1.1, 0.2) : 0; [a, b].forEach((x, j) => { const n = spring(K(u, j * 0.1, 0.4)); css(x, `scale(${0.5 + n * 0.5}) translateY(${(1 - n) * 60 - q * 60}%)`, u - j * 0.1 > 0 ? Math.min(K(u, j * 0.1, 0.1), 1 - q) : 0); }); }); }; });

  /* 4 · compare */
  scene('compare', 4.2, 'y', (el) => { const h = head(el, 'Side by side.', 'Then decide.', 13.2, 'slide'), z = add('fl-zone', el), g = add('fl-3d fl-cmp', z), w = add('fl-crop', g); pic(sm(A + 'cmp', 1170, 1.05), '', w);
    return (l) => { h(l); const k = out(K(l, 0.25, 1.1)); css(g, `translateY(${(1 - k) * 90}cqw) rotateX(${mix(46, 9, k)}deg) rotateY(${mix(14, -8, K(l, 0.2, 4.6)) * D}deg)`, K(l, 0.2, 0.3)); }; });

  /* 4b · customize: the real panel, two real clicks, and the count that drops with them */
  scene('custom', 5.2, 'g', (el) => { const [x1, x2] = two('Customize everything'), h = head(el, x1, x2), z = add('fl-zone', el), g = add('fl-3d fl-cz', z), im = [0, 1, 2].map((i) => pic(sm(A + 'cz' + i, 800, .84), '', g)), m = arrow(g), m2 = arrow(g), n = add('fl-n', z), nb = add('', n, 'b'), ns = add('', n, 'span'); ns.textContent = T('parts');
    return (l) => { h(l); const k = out(K(l, 0.25, 1)); css(g, `translateY(${(1 - k) * 90}cqw) rotateX(${mix(38, 7, k)}deg) rotateY(${(9 - l * 2.4) * D}deg)`, K(l, 0.2, 0.3)); css(im[1], '', K(l, 2, 0.2)); css(im[2], '', K(l, 3.35, 0.2));
      const v = String(Math.round(139 - 57 * io(K(l, 2, 0.6)) - 60 * io(K(l, 3.35, 0.6)))); if (nb.textContent !== v) nb.textContent = v; css(n, `translateY(${(1 - out(K(l, 0.7, 0.6))) * 60}%)`, K(l, 0.7, 0.2));
      const s = l < 2.4; m(s ? l : 0, [104, 120], [rtl ? 54 : 47, 45], 1.1, 1.95); m2(s ? 0 : l, [rtl ? 54 : 47, 45], [rtl ? 73 : 27, 78], 2.4, 3.3); }; });

  /* 4c · every maker */
  scene('makers', 4, 'w', (el) => { const h = head(el, 'Every maker.', 'Every model.', 13.2, 'slide'), z = add('fl-zone', el), g = add('fl-3d fl-mk', z), cs = 'apple samsung xiaomi huawei google oppo honor vivo redmi poco oneplus realme infinix tecno nokia'.split(' ').map((b) => { const c = add('fl-lg', g); pic('/assets/brands/' + b + '.svg', 'b-' + b, c); return c; });
    return (l) => { h(l); css(g, `rotateX(${mix(24, 6, out(K(l, 0.2, 1.4)))}deg) rotateY(${(-12 + l * 4) * D}deg)`); cs.forEach((c, i) => { const k = out(K(l, 0.3 + ((i % 3) + Math.floor(i / 3)) * 0.12, 0.6)); css(c, `translateZ(${(1 - k) * 90}cqw) rotateY(${(1 - k) * 80 * D}deg)`, Math.min(1, k * 1.6)); }); }; });

  /* 4d · add your phone */
  scene('device', 4.4, 'y', (el) => { const h = head(el, 'Add your phone.', 'See what fits.', 13.2, 'rise'), z = add('fl-zone', el), g = add('fl-3d fl-dev', z), rs = ['dev0', 'dev1o', 'dev2', 'dev3'].map((n) => { const r = add('fl-row', g); pic(sm(A + n, 579, .8), '', r); return r; }), on = pic(sm(A + 'dev1', 579, .8), 'fl-on', rs[1]), m = arrow(g);
    return (l) => { h(l); const k = out(K(l, 0.25, 1)), c = spring(K(l, 2.55, 0.4)); css(g, `rotateX(${mix(36, 7, k)}deg) rotateY(${(-9 + l * 2.4) * D}deg)`, K(l, 0.2, 0.2)); rs.forEach((r, i) => { const q = out(K(l, 0.3 + i * 0.12, 0.7)), hit = i === 1 ? K(l, 2.5, 0.05) * c : 0; css(r, `translate3d(${(1 - q) * 110 * D}%,0,${hit * 7}cqw)`); }); css(on, '', K(l, 2.5, 0.12)); m(l, [96, 112], [rtl ? 6 : 86, 36], 1.6, 2.45); }; });

  /* 5 · the parts themselves */
  scene('parts', 5.8, 'w', (el) => { const h = head(el, 'Every part', 'tested first.'), z = add('fl-zone', el), list: [string, string][] = [['solo-scr-apple', 'Screens'], ['solo-bat-samsung', 'Batteries'], ['solo-bcv-samsung', 'Back covers'], ['solo-cam-apple', 'Cameras']];
    const ps = list.map(([id, n]) => { const p = add('fl-part', z); add('fl-ps', p); const im = pic(sm('/assets/film/parts/' + id, 690, 1), '', p), b = add('fl-pn', p); b.textContent = T(n); return { p, im, b, wv: wave(p) }; });
    return (l) => { h(l); ps.forEach(({ p, im, b, wv }, i) => { wv(l - 0.3 - i * 1.32 - 0.35); const a = 0.3 + i * 1.32, k = out(K(l, a, 0.8)), q = i < 3 ? io(K(l, a + 1.17, 0.42)) : 0, u = l - a; css(p, '', l > a && q < 1 ? 1 : 0);
      css(im, `translate3d(${((1 - k) * 80 - q * 95) * D}%, ${Math.sin(u * 1.6) * 1.4}%, ${(1 - k) * -73}cqw) rotateY(${((1 - k) * -80 + q * 60 + u * 5) * D}deg)`); css(p.firstChild as HTMLElement, `translateX(${((1 - k) * 80 - q * 95) * D}%)`, Math.min(k, 1 - q)); css(b, `translateY(${(1 - k) * 60}%)`, Math.min(K(u, 0.25, 0.3), 1 - q)); }); }; });

  /* 6 · one part, or a pallet: one screen, then the real loaded pallet rolls in */
  scene('bulk', 5, 'y', (el) => { const h = head(el, 'One part,', 'or a pallet.', 13.2, 'slide'), z = add('fl-zone', el), p = add('fl-part one', z), im = pic(sm('/assets/film/parts/solo-scr-apple', 690, 1), '', p), pl = pic('/assets/pallet/photo-' + (px > 620 ? 1200 : 700) + '.webp', 'fl-pallet', z), lb = add('fl-pn', z); lb.textContent = T('Retail & wholesale');
    return (l) => { h(l); const k = out(K(l, 0.25, 0.9)), q = io(K(l, 1.35, 0.7)), b = out(K(l, 1.6, 1.3)); css(p, `translateX(${-q * 110 * D}cqw)`, q < 1 ? 1 : 0); css(im, `translateY(${(1 - k) * 60}cqw) rotateY(${((1 - k) * -60 - 10 + l * 7) * D}deg)`, K(l, 0.2, 0.15)); css(pl, `translate3d(${(1 - b) * 105 * D}cqw,0,0) scale(${1 + Math.max(0, l - 1.6) * 0.012})`, l > 1.6 ? 1 : 0); css(lb, `translateY(${(1 - out(K(l, 2.5, 0.6))) * 60}%)`, K(l, 2.5, 0.3)); }; });

  /* 7 · order */
  scene('order', 4.6, 'g', (el) => { const h = head(el, 'Order on', 'WhatsApp.', 13.2, 'slide'), z = add('fl-zone', el), g = add('fl-3d fl-cart', z), a = add('fl-ci', g), b = add('fl-cf', g); pic(sm(A + 'item', 1146, .84), '', a); pic(sm(A + 'foot', 1290, .84), '', b); const m = arrow(g);
    return (l) => { h(l); const k = out(K(l, 0.25, 1)), k2 = spring(K(l, 0.75, 0.7)), pr = Math.exp(-Math.pow((l - 3.1) * 9, 2)); css(g, `rotateX(${mix(34, 6, k)}deg) rotateY(${(9 - l * 2.6) * D}deg)`); css(a, `translateY(${(1 - k) * 80}cqw)`, K(l, 0.2, 0.3)); css(b, `translateY(${(1 - k2) * 90}cqw) scale(${1 - pr * 0.02})`, K(l, 0.75, 0.2)); m(l, [96, 118], [rtl ? 34 : 60, 68], 2.1, 3.1); }; });

  /* 7b · Samsoom answers in the visitor's own language: he looks at each message as it lands */
  scene('samsoom', 6, 'w', (el) => { const h = head(el, 'Ask Samsoom', 'In 24 languages.'), z = add('fl-zone', el); add('fl-ps', z); const wv = wave(z), sa = add('fl-sam', z), im = ['10', '07', '08'].map((n) => pic('/assets/samsoom/sam-' + n + '.webp', '', sa));
    const bs = ([['أهلاً! أنا سمسوم', 0], ['¡Hola! Soy Samsoom', 1], ['你好！我是 Samsoom', 0], ['नमस्ते! मैं Samsoom हूँ', 1], ['Привет! Я Samsoom', 0], ['Bonjour ! Moi, c’est Samsoom', 1]] as [string, number][]).map(([s, side]) => { const b = add('fl-bub ' + (side ? 'r' : 'l'), z); b.textContent = s; b.dir = 'auto'; return { b, side }; });
    return (l) => { h(l); const k = out(K(l, 0.2, 0.7)), i = Math.max(-1, Math.min(bs.length - 1, Math.floor((l - 0.9) / 0.8))), look = i < 0 || l > 5.7 ? 0 : bs[i].side ? 2 : 1; wv(l - 0.5);
      css(sa, `translateY(${(1 - k) * 90 + Math.sin(l * 2.4) * 1.2}%) rotate(${Math.sin(l * 1.7) * 2}deg)`, K(l, 0.15, 0.15)); im.forEach((x, j) => css(x, '', j === look ? 1 : 0));
      bs.forEach(({ b, side }, j) => { const u = l - 0.9 - j * 0.8, s = spring(K(u, 0, 0.35)), o = j === bs.length - 1 ? 0 : K(u, 0.72, 0.16); css(b, `translateY(${o * -40}%) scale(${0.3 + s * 0.7})`, u > 0 ? Math.min(K(u, 0, 0.08), 1 - o) : 0); b.style.transformOrigin = side ? '20% 130%' : '80% 130%'; }); }; });

  /* 7c · trusted since 2003: the years run up to today */
  scene('since', 3.4, 'y', (el) => { const [x1, x2] = two('Trusted since 2003'), h = head(el, x1, x2), z = add('fl-zone', el), g = add('fl-3d fl-yr', z), n = add('fl-yn', g), b = add('', add('fl-yb', g), 'i'), now = new Date().getFullYear(); n.dir = 'ltr';
    return (l) => { h(l); const k = out(K(l, 0.2, 0.7)), q = io(K(l, 0.6, 1.5)), v = String(Math.round(mix(2003, now, q))); if (n.textContent !== v) n.textContent = v; css(g, `translateZ(${(1 - k) * 80 + Math.exp(-Math.pow((l - 2.15) * 8, 2)) * 9}cqw) rotateY(${(10 - l * 5) * D}deg)`, K(l, 0.15, 0.15)); b.style.transform = `scaleX(${q})`; }; });

  /* 8 · the close */
  scene('close', 3.8, 'g', (el) => { const e = emblem(el), h = head(el, 'Every part.', 'One shop.', 13.2, 'slam'); el.classList.add('fl-end'); return (l) => { e(l); h(l - 0.35); }; });

  const blade = add('fl-blade', root);
  let t0 = 0; const scenes = S.map((s) => { const r = { id: s.id, t0, d: s.d }; t0 += s.d; return r; }), dur = t0;
  let vT = 0, v = 0; const seen = () => { const n = performance.now(); if (vT && n - vT < 1000) return; vT = n; measure(); const q = opts.visible ? Math.abs(opts.visible()) : 1, f = q > 0.6 && q < 1 ? q : 1; if (f !== v) { v = f; ver++; root.style.setProperty('--v', String(f)); } };
  const draw = (t: number) => { seen(); t = ((t % dur) + dur) % dur; let i = S.length - 1; while (i > 0 && t < scenes[i].t0) i--; const l = t - scenes[i].t0, prev = l < CUT && t > CUT ? i - 1 : -1;
    if (prev < 0 && blade.style.visibility !== 'hidden') blade.style.visibility = 'hidden';
    S.forEach((s, j) => { const on = j === i || j === prev; if (s.el.classList.contains('on') !== on) s.el.classList.toggle('on', on); if (!on) return; s.el.style.zIndex = j === i ? '2' : '1';
      if (j === prev) { s.at(s.d + l); s.el.style.clipPath = 'none'; s.el.style.transform = `scale(${1 + io(l / CUT) * 0.14})`; return; }
      const push = out(K(l, 0, 0.9)); s.el.style.transform = push >= 1 ? '' : `scale(${1 + (1 - push) * 0.1})`;
      s.at(l); const k = prev >= 0 ? io(l / CUT) : 1; if (k >= 1) s.el.style.clipPath = 'none'; else { const e = mix(-45, 100, k); s.el.style.clipPath = rtl ? `polygon(${100 - e - 45}% 0, 100% 0, 100% 100%, ${100 - e}% 100%)` : `polygon(0 0, ${e + 45}% 0, ${e}% 100%, 0 100%)`; blade.style.visibility = 'visible'; blade.style.background = s.tone === 'y' ? '#26282B' : '#F7C032'; const w = 2.6 * Math.sin(k * Math.PI) + .4, a = e + 45; blade.style.clipPath = rtl ? `polygon(${100 - a - w}% 0, ${100 - a}% 0, ${100 - e}% 100%, ${100 - e - w}% 100%)` : `polygon(${a}% 0, ${a + w}% 0, ${e + w}% 100%, ${e}% 100%)`; } }); };
  return { draw, dur, closeStart: 0, closeLen: S[0].d, hold: () => {}, destroy: () => root.remove(), scenes };
}
