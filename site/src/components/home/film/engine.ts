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

  const scene = (id: string, d: number, tone: Tone, build: (el: HTMLElement) => (l: number) => void) => {
    const el = add('fl-sc t-' + tone, root); el.dataset.s = id; add('fl-floor', el);
    S.push({ id, d, tone, el, at: build(el) });
  };
  // the headline: words climb out of a mask one after another; the second line fills with its colour from the reading side
  const head = (el: HTMLElement, a: string, b: string) => {
    const h = add('fl-h', el), ws: HTMLElement[] = []; let l2: HTMLElement[] = [];
    [a, b].forEach((s, i) => { const ln = add('fl-ln' + (i ? ' two' : ''), h); T(s).split(/\s+/).forEach((w) => { const m = add('fl-m', ln, 'span'), x = add('fl-w', m, 'span'); x.textContent = w; ws.push(x); if (i) l2.push(x); ln.append(' '); }); });
    // each line stays on one line in every language: a longer sentence is set a little smaller, never past the margin
    let done = -1; const fit = () => { if (done === ver) return; done = ver; const w = h.clientWidth; if (!w) { done = -1; return; } h.style.fontSize = ''; h.style.whiteSpace = 'nowrap'; const need = Math.max(...[...h.children].map((q) => (q as HTMLElement).scrollWidth)), k = Math.min(1, w / need); if (k < 1) h.style.fontSize = (11.6 * Math.max(0.62, k * 0.99)).toFixed(2) + 'cqw'; if (k < 0.62) h.style.whiteSpace = ''; };
    return (l: number) => { fit();
      ws.forEach((x, i) => { const k = out(K(l, 0.12 + i * 0.075, 0.75)); x.style.transform = `translateY(${(1 - k) * 112}%) rotate(${(1 - k) * 5 * D}deg)`; });
      l2.forEach((x, i) => { x.style.setProperty('--f', (100 - io(K(l, 0.55 + i * 0.16, 0.6)) * 100).toFixed(1) + '%'); });
    };
  };
  const arrow = (el: HTMLElement) => { const m = add('fl-mouse', el); m.innerHTML = '<i></i><svg viewBox="0 0 24 24"><path d="M4 2v17.2l4.6-4.1 2.9 6.7 3.2-1.4-2.9-6.6h6.2z" fill="#fff" stroke="#26282B" stroke-width="1.4" stroke-linejoin="round"/></svg>';
    const ring = m.firstChild as HTMLElement;
    return (l: number, from: [number, number], to: [number, number], t0: number, click: number) => { const k = io(K(l, t0, 0.8)), p = Math.exp(-Math.pow((l - click) * 11, 2)), r = K(l, click, 0.5);
      css(m, `translate3d(${mix(from[0], to[0], k) * 0.84}cqw,${mix(from[1], to[1], k) * 0.72}cqw,22cqw) scale(${1 - p * 0.18})`, K(l, t0, 0.2)); css(ring, `translate(-50%,-50%) scale(${0.2 + r * 1.3})`, r > 0 && r < 1 ? (1 - r) * 0.7 : 0); }; };
  const emblem = (el: HTMLElement) => { const w = add('fl-em', el); add('fl-halo', w); const c = add('fl-coin', w); pic('/assets/se-logo-' + (px * .42 > 330 ? 512 : px * .42 > 150 ? 320 : 128) + '.webp', '', c); const s = add('fl-sweep', c);
    return (l: number) => { const k = out(K(l, 0.05, 1.1)); css(w, `translateZ(${(1 - k) * -140}cqw) rotateY(${(1 - k) * -95 * D + Math.sin(l * 0.9) * 5}deg) rotateX(${Math.cos(l * 0.8) * 3}deg)`, K(l, 0, 0.25)); s.style.transform = `translateX(${mix(-160, 160, io(K(l, 0.9, 1.1)))}%) skewX(-18deg)`; }; };

  /* 1 · the logo */
  scene('logo', 3.1, 'g', (el) => { const e = emblem(el), n = add('fl-name', el), m = add('fl-w', add('fl-m', n, 'span'), 'span'), s = add('fl-sub', el); m.textContent = 'Sam Electronics'; m.dir = 'ltr'; s.textContent = T('Quality · Warranty · Price');
    return (l) => { e(l); m.style.transform = `translateY(${(1 - out(K(l, 0.55, 0.8))) * 112}%)`; css(s, '', K(l, 1, 0.5)); }; });

  /* 2 · find it: the real search field and its real results */
  scene('find', 5.2, 'w', (el) => { const h = head(el, 'Find it', 'in seconds.'), z = add('fl-zone', el), g = add('fl-3d fl-find', z), f = add('fl-field', g); pic(sm(A + 'field', 1152, .84), '', f);
    const ty = add('fl-type', f, 'span'), word = 'iPhone 14'; ty.dir = 'ltr'; const list = add('fl-list', g), rows = [0, 1, 2, 3].map((i) => { const r = add('fl-row', list); pic(sm(A + 'row' + i, 1044, .8), '', r); return r; }), m = arrow(g);
    return (l) => { h(l); const k = out(K(l, 0.25, 1)); css(g, `translateY(${(1 - k) * 60}cqw) rotateX(${mix(38, 7, k)}deg) rotateY(${(-9 + l * 2.2) * D}deg)`, K(l, 0.2, 0.3));
      const tx = word.slice(0, Math.floor(K(l, 0.9, 0.75) * word.length)); if (ty.textContent !== tx) ty.textContent = tx; ty.classList.toggle('on', l < 1.9);
      const o = out(K(l, 1.6, 0.6)); css(list, `rotateX(${(1 - o) * -80}deg)`, K(l, 1.55, 0.15)); rows.forEach((r, i) => { const q = out(K(l, 1.75 + i * 0.09, 0.6)); css(r, `translateY(${(1 - q) * 40}%)`, q); });
      rows[0].classList.toggle('on', l > 3.45); m(l, [92, 112], [rtl ? 34 : 62, 33], 2.6, 3.55); }; });

  /* 3 · the same screen in three real qualities, turning in front of the camera */
  scene('choose', 5.4, 'g', (el) => { const h = head(el, 'One screen.', 'Three prices.'), z = add('fl-zone', el), g = add('fl-3d fl-ring', z), cs = [0, 1, 2].map((i) => { const c = add('fl-card', g); pic(sm(A + 'card' + i, 564, .52), '', c); add('fl-dim', c); return c; });
    return (l) => { h(l); const k = out(K(l, 0.25, 1.1)), pos = io(K(l, 2, 0.7)) + io(K(l, 3.5, 0.7)); css(g, `translateY(${(1 - k) * 90}cqw) rotateX(${mix(30, 4, k)}deg) rotateY(${Math.sin(l * 0.8) * 3}deg)`, K(l, 0.2, 0.3));
      cs.forEach((c, i) => { let o = i - pos; if (o > 1.5) o -= 3; if (o < -1.5) o += 3; const a = Math.min(1, Math.abs(o)); css(c, `translateX(${o * 52 * D}%) translateZ(${-a * 42}cqw) rotateY(${-o * 34 * D}deg)`); c.style.zIndex = String(10 - Math.round(a * 9)); (c.lastChild as HTMLElement).style.opacity = String(a * 0.5); }); }; });

  /* 4 · compare */
  scene('compare', 4.8, 'y', (el) => { const h = head(el, 'Side by side.', 'Then decide.'), z = add('fl-zone', el), g = add('fl-3d fl-cmp', z), w = add('fl-crop', g); pic(sm(A + 'cmp', 1170, 1.05), '', w);
    return (l) => { h(l); const k = out(K(l, 0.25, 1.1)); css(g, `translateY(${(1 - k) * 90}cqw) rotateX(${mix(46, 9, k)}deg) rotateY(${mix(14, -8, K(l, 0.2, 4.6)) * D}deg)`, K(l, 0.2, 0.3)); }; });

  /* 5 · the parts themselves */
  scene('parts', 6.4, 'w', (el) => { const h = head(el, 'Every part', 'tested first.'), z = add('fl-zone', el), list: [string, string][] = [['solo-scr-apple', 'Screens'], ['solo-bat-samsung', 'Batteries'], ['solo-bcv-samsung', 'Back covers'], ['solo-cam-apple', 'Cameras']];
    const ps = list.map(([id, n]) => { const p = add('fl-part', z); add('fl-ps', p); const im = pic(sm('/assets/film/parts/' + id, 690, .66), '', p), b = add('fl-pn', p); b.textContent = T(n); return { p, im, b }; });
    return (l) => { h(l); ps.forEach(({ p, im, b }, i) => { const a = 0.35 + i * 1.45, k = out(K(l, a, 0.8)), q = i < 3 ? io(K(l, a + 1.3, 0.45)) : 0, u = l - a; css(p, '', l > a && q < 1 ? 1 : 0);
      css(im, `translate3d(${((1 - k) * 80 - q * 95) * D}%, ${Math.sin(u * 1.6) * 1.4}%, ${(1 - k) * -73}cqw) rotateY(${((1 - k) * -80 + q * 60 + u * 5) * D}deg)`); css(p.firstChild as HTMLElement, `translateX(${((1 - k) * 80 - q * 95) * D}%)`, Math.min(k, 1 - q)); css(b, `translateY(${(1 - k) * 60}%)`, Math.min(K(u, 0.25, 0.3), 1 - q)); }); }; });

  /* 6 · wholesale */
  scene('pallet', 4.2, 'g', (el) => { const h = head(el, 'One part,', 'or a pallet.'), z = add('fl-zone', el), g = add('fl-pal', z); add('fl-ps', g); const im = pic('/assets/pallet/full-' + (px * .84 > 640 ? 1200 : 600) + '.webp', '', g);
    return (l) => { h(l); const k = out(K(l, 0.3, 0.9)); css(g, `scale(${mix(0.94, 1.03, K(l, 0.3, 4))})`, K(l, 0.3, 0.2)); css(im, `translateY(${(1 - k) * -70}cqw)`); }; });

  /* 7 · order */
  scene('order', 5, 'y', (el) => { const h = head(el, 'Order on', 'WhatsApp.'), z = add('fl-zone', el), g = add('fl-3d fl-cart', z), a = add('fl-ci', g), b = add('fl-cf', g); pic(sm(A + 'item', 1146, .84), '', a); pic(sm(A + 'foot', 1290, .84), '', b); const m = arrow(g);
    return (l) => { h(l); const k = out(K(l, 0.25, 1)), k2 = spring(K(l, 0.75, 0.7)), pr = Math.exp(-Math.pow((l - 3.1) * 9, 2)); css(g, `rotateX(${mix(34, 6, k)}deg) rotateY(${(9 - l * 2.6) * D}deg)`); css(a, `translateY(${(1 - k) * 80}cqw)`, K(l, 0.2, 0.3)); css(b, `translateY(${(1 - k2) * 90}cqw) scale(${1 - pr * 0.02})`, K(l, 0.75, 0.2)); m(l, [96, 118], [rtl ? 34 : 60, 68], 2.1, 3.1); }; });

  /* 8 · the close */
  scene('close', 3.8, 'g', (el) => { const e = emblem(el), h = head(el, 'Every part.', 'One shop.'); el.classList.add('fl-end'); return (l) => { e(l); h(l - 0.35); }; });

  let t0 = 0; const scenes = S.map((s) => { const r = { id: s.id, t0, d: s.d }; t0 += s.d; return r; }), dur = t0;
  let vT = 0, v = 0; const seen = () => { const n = performance.now(); if (vT && n - vT < 1000) return; vT = n; measure(); const q = opts.visible ? Math.abs(opts.visible()) : 1, f = q > 0.6 && q < 1 ? q : 1; if (f !== v) { v = f; ver++; root.style.setProperty('--v', String(f)); } };
  const draw = (t: number) => { seen(); t = ((t % dur) + dur) % dur; let i = S.length - 1; while (i > 0 && t < scenes[i].t0) i--; const l = t - scenes[i].t0, prev = l < CUT && t > CUT ? i - 1 : -1;
    S.forEach((s, j) => { const on = j === i || j === prev; if (s.el.classList.contains('on') !== on) s.el.classList.toggle('on', on); if (!on) return; s.el.style.zIndex = j === i ? '2' : '1';
      if (j === prev) { s.at(s.d + l); s.el.style.clipPath = 'none'; return; }
      s.at(l); const k = prev >= 0 ? io(l / CUT) : 1; if (k >= 1) s.el.style.clipPath = 'none'; else { const e = mix(-45, 100, k); s.el.style.clipPath = rtl ? `polygon(${100 - e - 45}% 0, 100% 0, 100% 100%, ${100 - e}% 100%)` : `polygon(0 0, ${e + 45}% 0, ${e}% 100%, 0 100%)`; } }); };
  return { draw, dur, closeStart: 0, closeLen: S[0].d, hold: () => {}, destroy: () => root.remove(), scenes };
}
