/* The hero iPad film (R41). A canvas film with one grammar: solid brand floods, filled type that slides and locks, one kind of cut
 * (a diagonal blade at the hero's own slant), and the real Shop from stills taken at the iPad's own size (public/assets/film/en, /ar).
 * API: window.SEIpadAd.create(canvas, { visible, logo }) -> { draw(t), dur, closeStart, closeLen, hold, warm } */
(function () {
  const Y = '#F7C032', G = '#26282B', WHITE = '#FFFFFF';
  const cl = (v) => (v < 0 ? 0 : v > 1 ? 1 : v), K = (t, a, d) => cl((t - a) / d), lerp = (a, b, k) => a + (b - a) * k;
  const sm = (a, b, v) => { const k = cl((v - a) / (b - a)); return k * k * (3 - 2 * k); };
  const eo3 = (k) => 1 - Math.pow(1 - cl(k), 3), eo5 = (k) => 1 - Math.pow(1 - cl(k), 5);
  const eio = (k) => { k = cl(k); return k < 0.5 ? 4 * k * k * k : 1 - Math.pow(-2 * k + 2, 3) / 2; };
  const back = (k) => { k = cl(k); const c1 = 1.5, c3 = c1 + 1; return 1 + c3 * Math.pow(k - 1, 3) + c1 * Math.pow(k - 1, 2); };
  const hash = (n) => { const s = Math.sin(n * 127.1 + 311.7) * 43758.5453; return s - Math.floor(s); };
  const F = { sg: '"Space Grotesk","IBM Plex Sans Arabic","Noto Sans",sans-serif', jb: '"JetBrains Mono","IBM Plex Sans Arabic",monospace', in: 'Inter,"IBM Plex Sans Arabic","Noto Sans",system-ui,sans-serif' };
  const RTL = () => /^(ar|fa|ur)/.test(document.documentElement.lang || '');
  const T = (s) => (window.seI18n && window.seI18n.t ? window.seI18n.t(s) : s);
  const UP = (s) => { try { return s.toLocaleUpperCase(document.documentElement.lang || 'en'); } catch (e) { return s.toUpperCase(); } };
  const JOINED = /[֐-ࣿऀ-෿฀-໿ሀ-፿぀-ヿ一-鿿가-힯]/;
  const units = (s) => (JOINED.test(s) ? s.split(/(\s+)/).filter((p) => p.trim()) : Array.from(s));
  const BR = ['apple', 'samsung', 'xiaomi', 'huawei', 'google', 'oppo', 'honor', 'vivo', 'redmi', 'poco', 'oneplus', 'realme', 'infinix', 'tecno', 'nokia'];
  const BRC = { apple: '#A6ABB2', samsung: '#1428A0', xiaomi: '#FF6900', huawei: '#CF0A2C', google: '#4285F4', oppo: '#1D9B56', honor: '#0A8CE9', vivo: '#415FFF', redmi: '#FF6900', poco: '#FFD500', oneplus: '#F5010C', realme: '#FFC915', infinix: '#00A859', tecno: '#1E6BFF', nokia: '#2F6BFF' };
  const ALLG = [['OR', 'Original'], ['CO', 'Compatible'], ['ST', 'Standard'], ['AQ', 'AAA'], ['AA', 'AA'], ['OL', 'OLED Soft'], ['OB', 'OLED Big'], ['OS', 'OLED Small'], ['IN', 'Incell'], ['OT', 'Other']];
  const MAKERS = [['sp', 'Service Pack'], ['oem', 'OEM'], ['ro', 'Repaired OLED'], ['gx', 'GX'], ['zy', 'ZY'], ['yk', 'YK'], ['tw', 'Taiwan']];

  function create(cv, opts) {
    const main = cv.getContext('2d'); let x = main;
    const W = cv.width, H = cv.height, u = W / 100;
    // R33 G15: on the Home hero the phone overlaps the iPad's right edge, so every centred line and every fitted width uses
    // the part of the screen you can really see (the page reports it at most once a second); 1 = the whole screen
    let vfL = false, vfC = 1, vfT = -1e9; const VF = () => { const n = performance.now(); if (opts && typeof opts.visible === 'function' && n - vfT > 1000) { vfT = n; const v = +opts.visible(), m = Math.abs(v); vfL = v < 0 && m > 0.6; vfC = m > 0.6 && m < 1 ? m : 1; } return vfC; };
    const CX = () => { const f = VF(); return vfL ? W - W * f / 2 : W * f / 2; };
    const img = (src) => { const im = new Image(); im.decoding = 'async'; im.src = src; return im; };
    const ok = (im) => im && im.complete && im.naturalWidth;
    const logo = img((opts && opts.logo) || '/assets/se-logo-512.webp');
    const brands = {}; BR.forEach((b) => { brands[b] = img('/assets/brands/' + b + '.svg'); });
    const mk = (w, h) => { const c = document.createElement('canvas'); c.width = w; c.height = h; return c; };
    const bufA = mk(W, H), bufB = mk(W, H), bufC = mk(W, H), bufP = mk(W, H), bufR = mk(W, H), snap = mk(W, H);
    const SAM = ['07', '08', '10', '11', '16', '17'].map((n) => img('/assets/samsoom/sam-' + n + '.webp'));
    const hx = (c) => { const n = parseInt(c.slice(1), 16); return ((n >> 16) & 255) + ',' + ((n >> 8) & 255) + ',' + (n & 255); };

    // ---------- live facts (read from the data the Shop reads, so they update themselves) ----------
    const facts = () => { const c = window.SE_CATALOG || {}; return { brands: Math.max(BR.length, (c.brands && c.brands.length) || 0), models: (c.models && c.models.length) || 0 }; };

    // ---------- the Shop's real tag colours (read from its own stylesheet) ----------
    const tagCache = {};
    const readVar = (cls, v, fallback) => { if (tagCache[cls + v]) return tagCache[cls + v]; const e = document.createElement('span'); e.className = cls; e.style.cssText = 'position:absolute;left:-999px;top:-999px;visibility:hidden'; document.body.appendChild(e); const r = getComputedStyle(e).getPropertyValue(v).trim() || fallback; e.remove(); return (tagCache[cls + v] = r); };
    const gradeCol = (c) => ({ c: readVar('tq q-' + c, '--qc', '#E8A200'), d: readVar('tq q-' + c, '--qd', '#FFCB3D'), i: readVar('tq q-' + c, '--qi', '#FFFFFF') });
    const makerCol = (k) => readVar('tmk k-' + k, '--kc', '#64748B');
    // R33 G15 (owner: "quality and manufacturer tags must match the shop's"): the tags are drawn the way the Shop draws them, measured
    // from its stylesheet at 19 px tall: a grade is a flat tag (radius 5) in its own colour with a small diamond and plain-case Inter 700;
    // a maker is a white pill with a soft ring and a glowing dot in the maker's colour. Every size scales from the tag height h.
    const cssCache = {}, clear = (c) => !c || /rgba\(0, 0, 0, 0\)|transparent/.test(c);
    const cssOf = (cls) => { if (cssCache[cls]) return cssCache[cls]; const e = document.createElement('span'); e.className = cls; e.textContent = 'x'; e.style.cssText = 'position:absolute;left:-999px;top:-999px;visibility:hidden'; document.body.appendChild(e); const st = getComputedStyle(e), r = { bg: st.backgroundColor, col: st.color }; e.remove(); return (cssCache[cls] = r); };
    const gradeTag = (X, Yy, h, c, name, al) => {
      const st = cssOf('tq q-' + c), gc = gradeCol(c), bg = clear(st.bg) ? gc.c : st.bg, fg = clear(st.col) ? gc.i : st.col, q = h / 19, fs = 10.5 * q, w = 28 * q + width(name, fs, 700, false, F.in), x0 = al === 'center' ? X - w / 2 : X;
      x.fillStyle = bg; rr(x0, Yy - h / 2, w, h, 5 * q); x.fill();
      const rt = RTL(); x.save(); x.fillStyle = fg; x.translate(rt ? x0 + w - 9 * q : x0 + 9 * q, Yy); x.rotate(0.785); x.fillRect(-3 * q, -3 * q, 6 * q, 6 * q); x.restore();
      txt(name, fs, fg, rt ? x0 + w - 18 * q : x0 + 18 * q, Yy + 0.4 * q, { al: rt ? 'right' : 'left', w: 700, ff: F.in }); return w; };
    const makerTag = (X, Yy, h, k, name, al) => {
      const c = makerCol(k), q = h / 19, fs = 10.5 * q, w = 29 * q + width(name, fs, 700, false, F.in), x0 = al === 'center' ? X - w / 2 : X, rt = RTL(), dx = rt ? x0 + w - 10.5 * q : x0 + 10.5 * q;
      x.fillStyle = '#FFFFFF'; rr(x0, Yy - h / 2, w, h, h / 2); x.fill();
      x.save(); x.globalAlpha *= 0.42; x.strokeStyle = c; x.lineWidth = 1.5 * q; rr(x0 + 0.75 * q, Yy - h / 2 + 0.75 * q, w - 1.5 * q, h - 1.5 * q, h / 2 - 0.75 * q); x.stroke(); x.restore();
      x.save(); x.globalAlpha *= 0.18; x.fillStyle = c; x.beginPath(); x.arc(dx, Yy, 5.5 * q, 0, 6.283); x.fill(); x.restore();
      x.save(); x.shadowColor = c; x.shadowBlur = 5 * q; x.fillStyle = c; x.beginPath(); x.arc(dx, Yy, 3.5 * q, 0, 6.283); x.fill(); x.restore();
      txt(name, fs, c, rt ? x0 + w - 20 * q : x0 + 20 * q, Yy + 0.4 * q, { al: rt ? 'right' : 'left', w: 700, ff: F.in }); return w; };

    // ---------- drawing helpers ----------
    const rr = (X, Yy, w, h, r) => { x.beginPath(); x.moveTo(X + r, Yy); x.arcTo(X + w, Yy, X + w, Yy + h, r); x.arcTo(X + w, Yy + h, X, Yy + h, r); x.arcTo(X, Yy + h, X, Yy, r); x.arcTo(X, Yy, X + w, Yy, r); x.closePath(); };
    const glow = (cx, cy, r, rgb, a) => { const g = x.createRadialGradient(cx, cy, 0, cx, cy, r); g.addColorStop(0, 'rgba(' + rgb + ',' + a + ')'); g.addColorStop(0.5, 'rgba(' + rgb + ',' + a * 0.3 + ')'); g.addColorStop(1, 'rgba(' + rgb + ',0)'); x.fillStyle = g; x.fillRect(cx - r, cy - r, r * 2, r * 2); };
    const txt = (s, size, col, X, Yy, o) => { o = o || {}; x.save(); x.font = (o.w || 800) + ' ' + size + 'px ' + (o.ff || (o.mono ? F.jb : F.sg)); x.fillStyle = col; x.textAlign = o.al || 'center'; x.textBaseline = o.bl || 'middle'; x.direction = o.d || (RTL() ? 'rtl' : 'ltr'); if (o.track !== undefined && 'letterSpacing' in x) x.letterSpacing = o.track * size + 'px'; if (o.a !== undefined) x.globalAlpha *= o.a; x.fillText(s, X, Yy); x.restore(); };
    const wCache = new Map(); const width = (s, size, wt, mono, ff) => { const wk = s + '|' + size + '|' + wt + '|' + (mono ? 1 : 0) + (ff || ''); const hit = wCache.get(wk); if (hit !== undefined) return hit; if (wCache.size > 4000) wCache.clear(); x.save(); x.font = (wt || 800) + ' ' + size + 'px ' + (ff || (mono ? F.jb : F.sg)); const w = x.measureText(s).width; x.restore(); wCache.set(wk, w); return w; };
    const fitSize = (s, size, maxW, wt) => { maxW *= VF(); const w = width(s, size, wt); return w > maxW ? size * maxW / w : size; };
    const mono = (s, X, Yy, col, o) => txt(s, (o && o.size) || 2.9 * u, col, X, Yy, Object.assign({ mono: true, w: 600, track: 0.14 }, o || {}));
    const ctr = (v, k) => Math.round(v * eo5(k)).toLocaleString('en-US');

    // the circle field: soft glowing rings scattered across the page that fade out toward the middle
    const TONE = { g: { rgb: '247,192,50', ring: 'rgba(247,192,50,.55)', add: true }, y: { rgb: '255,255,255', ring: 'rgba(38,40,43,.38)', add: false }, w: { rgb: '247,192,50', ring: 'rgba(38,40,43,.22)', add: false } };
    // R40 H26: the Home hero's own material behind every scene: deep solid colour, fine carbon grain in the top corner that
    // dissolves diagonally, one broad quiet light (measured from the owner's picture; never stripes)
    const matCache = {};
    const paint = (tone) => {
      let c = matCache[tone];
      if (!c) { c = matCache[tone] = mk(W, H); const q = c.getContext('2d'), rt = RTL();
        let g = q.createLinearGradient(rt ? W : 0, 0, rt ? 0 : W, H);
        (tone === 'g' ? [[0, '#404144'], [.5, '#26282B'], [1, '#1A1B1D']] : tone === 'y' ? [[0, Y], [.45, Y], [1, '#F4B829']] : [[0, '#FFFFFF'], [.55, '#F6F7F8'], [1, '#ECEEF1']]).forEach(([o, k]) => g.addColorStop(o, k)); q.fillStyle = g; q.fillRect(0, 0, W, H);
        const gr = mk(W, H), k = gr.getContext('2d'), st = Math.max(3, Math.round(W / 240)); k.fillStyle = tone === 'w' ? 'rgba(38,40,43,.05)' : 'rgba(255,255,255,.07)';
        if (tone === 'y') for (let yy = 0; yy < H; yy += st * 1.4) k.fillRect(0, yy, W, Math.max(1, st * .35)); else for (let yy = 0, r = 0; yy < H; yy += st, r++) for (let xx = (r % 2) * st; xx < W; xx += st * 2) k.fillRect(xx, yy, st, st);
        k.globalCompositeOperation = 'destination-in'; g = k.createLinearGradient(rt ? W : 0, 0, rt ? 0 : W, H); g.addColorStop(0, '#000'); g.addColorStop(.55, 'rgba(0,0,0,' + (tone === 'y' ? .6 : 0) + ')'); g.addColorStop(1, 'rgba(0,0,0,' + (tone === 'y' ? .4 : 0) + ')'); k.fillStyle = g; k.fillRect(0, 0, W, H); q.drawImage(gr, 0, 0);
        const m = tone === 'g' ? .06 : tone === 'y' ? .08 : .6; g = q.createLinearGradient(rt ? W : 0, 0, rt ? W * .12 : W * .88, H * .62); [[0, 0], [.2, 0], [.4, 1], [.62, 0], [1, 0]].forEach(([o, a]) => g.addColorStop(o, 'rgba(255,255,255,' + a * m + ')')); q.fillStyle = g; q.fillRect(0, 0, W, H); }
      x.drawImage(c, 0, 0);
    };
    // film grain, one small tile reused (cheap), shifted every frame
    let GR = null; const grain = () => { if (!GR) { const c = mk(160, 160), q = c.getContext('2d'), d = q.createImageData(160, 160); for (let i = 0; i < d.data.length; i += 4) { const v = Math.random() * 255; d.data[i] = d.data[i + 1] = d.data[i + 2] = v; d.data[i + 3] = 255; } q.putImageData(d, 0, 0); GR = x.createPattern(c, 'repeat'); }
      x.save(); x.setTransform(1, 0, 0, 1, 0, 0); x.globalAlpha = 0.045; x.globalCompositeOperation = 'overlay'; x.translate(-Math.random() * 160, -Math.random() * 160); x.fillStyle = GR; x.fillRect(0, 0, W + 160, H + 160); x.restore(); };
    // a brand logo tinted once per colour
    const tints = {};
    const tinted = (name, col) => { const k = name + col; if (tints[k]) return tints[k]; const im = brands[name]; if (!ok(im)) return null; const w = 360, h = Math.max(8, Math.round(w * (im.naturalHeight || 100) / (im.naturalWidth || 300))), c = mk(w, h), g = c.getContext('2d'); g.drawImage(im, 0, 0, w, h); g.globalCompositeOperation = 'source-in'; g.fillStyle = col; g.fillRect(0, 0, w, h); return (tints[k] = c); };
    const logoAt = (cx, cy, s, a) => { if (!ok(logo)) return; x.save(); x.globalAlpha *= cl(a === undefined ? 1 : a); x.drawImage(logo, cx - s / 2, cy - s / 2, s, s); x.restore(); };
    // lettering: per letter for Latin scripts, per word for joined scripts; each letter rises out of a mask
    const rise = (s, size, col, cx, cy, k0, per, dur, wt, track) => {
      const us = units(s), word = us.length > 0 && JOINED.test(s), rt = RTL() && word, sp = word ? 0 : (track || 0) * size; x.save(); x.font = (wt || 800) + ' ' + size + 'px ' + F.sg; const gap = word ? x.measureText(' ').width : 0, ws = us.map((q) => x.measureText(q).width + sp), tot = ws.reduce((a, b) => a + b, 0) + gap * (us.length - 1); x.restore();
      let px = rt ? cx + tot / 2 : cx - tot / 2; // Arabic, Farsi and Urdu words are laid out from the right
      us.forEach((q, i) => { const k = eo5(cl((k0 - i * per) / dur)), X = rt ? px - ws[i] : px; if (k > 0) { x.save(); x.beginPath(); x.rect(X - size, cy - size * 0.9, ws[i] + size * 2, size * 1.8); x.clip(); txt(q, size, col, X + ws[i] / 2 - sp / 2, cy + (1 - k) * size * 0.95, { a: cl(k * 2) }); x.restore(); } px += rt ? -(ws[i] + gap) : ws[i] + gap; });
    };
    // ---------- R41 (owner: "no proper professional studio-like cinema planning… I want this to be boom pam!") ----------
    // One grammar for the whole film: solid brand floods, huge filled type that slides and locks, one cut (a diagonal blade at the
    // hero's own slant), and the REAL Shop, photographed at the iPad's own size, with a camera and an ordinary mouse pointer.
    const SL = 0.3, WHT = '#FFFFFF', ink = (tone) => (tone === 'g' ? '#FFFFFF' : G), hot = (tone) => (tone === 'g' ? Y : G);
    const DR = () => (RTL() ? -1 : 1), VW = () => W * VF();
    const cover = (im, X, Yy, w, h) => { const k = Math.min(w / im.naturalWidth, h / im.naturalHeight), a = im.naturalWidth * k, b = im.naturalHeight * k; x.drawImage(im, X - a / 2, Yy - b / 2, a, b); };
    // the region on the far side of a slanted edge that starts at E on the top line
    const slant = (E, from) => { x.beginPath(); if (from > 0) { x.moveTo(E, 0); x.lineTo(E - SL * H, H); x.lineTo(W * 3, H); x.lineTo(W * 3, 0); } else { x.moveTo(E, 0); x.lineTo(E - SL * H, H); x.lineTo(-W * 2, H); x.lineTo(-W * 2, 0); } x.closePath(); };
    const flood = (c0, c1) => { const g = x.createLinearGradient(RTL() ? W : 0, 0, RTL() ? 0 : W, H); g.addColorStop(0, c0); g.addColorStop(1, c1); x.fillStyle = g; x.fillRect(-W, -H, W * 3, H * 3); };
    // the camera lands on every scene (a short push) and keeps drifting, so nothing is ever still
    const cam = (l, d, f) => { const k = 1 + 0.07 * Math.exp(-l * 8) + 0.025 * cl(l / d); x.save(); x.translate(CX(), H / 2); x.scale(k, k); x.translate(-CX(), -H / 2); f(); x.restore(); };
    // rows of the scene's own word, filled and tinted, filling the whole screen; they slide in from both sides and lock on the beat
    const rows = (s, sz, col, a, l, cy, lock, skip) => { const p = sz * 1.02, n = Math.ceil(H / p / 2) + 1, w = width(s + ' ', sz, 800), m = Math.ceil(W / w) + 2, cx = CX();
      for (let r = -n; r <= n; r++) { if (skip && r === 0) continue; const y = cy + r * p; if (y < -sz || y > H + sz) continue; const sd = r % 2 ? 1 : -1, e = eo5(K(l, 0.02 + Math.abs(r) * 0.035, lock)), off = sd * ((1 - e) * W * 1.1 + l * 3.2 * u);
        for (let i = -m; i <= m; i++) { const X = cx + off + i * w; if (X < -w || X > W + w) continue; txt(s, sz, col, X, y, { a: a * cl(e * 2) * (1 - Math.abs(r) / (n + 2) * 0.55), w: 800 }); } } };
    // a tall word running up the screen behind the picture
    const tower = (s, sz, col, a, l, X, dir, sp) => { x.save(); x.translate(X, H / 2); x.rotate(-Math.PI / 2); const w = width(s + '  ', sz, 800), o = ((l * (sp || 16) * u * dir) % w + w) % w; for (let i = -2 - Math.ceil(H / w); i <= 2 + Math.ceil(H / w); i++) txt(s, sz, col, i * w + o, 0, { a, w: 800 }); x.restore(); };
    // the headline: letters climb out of a mask one after another, then one light crosses the face
    const head = (s, sz, col, cx, cy, l, o) => { o = o || {}; rise(s, sz, col, cx, cy, l, o.per || 0.028, o.dur || 0.34, 800, 0); };
    // a word that is filled from the bottom like a tank: tinted first, then solid colour climbs through it
    const tank = (s, sz, c0, c1, cx, cy, k) => { txt(s, sz, c0, cx, cy, { w: 800 }); if (k <= 0) return; x.save(); x.beginPath(); const y = lerp(cy + sz * 0.55, cy - sz * 0.62, k); x.moveTo(-W, y + sz * 0.1); x.lineTo(W * 2, y - sz * 0.1); x.lineTo(W * 2, cy + sz); x.lineTo(-W, cy + sz); x.closePath(); x.clip(); txt(s, sz, c1, cx, cy, { w: 800 }); x.restore(); };
    const REEL = (opts && opts.reel) || 'ipad';
    const F1 = (s, max, frac) => fitSize(s, max * u, Math.min(frac || 88, REEL !== 'ipad' ? 80 : 100) * u, 800); // the phones' films keep clear of the curved edges
    // the title band of a Shop scene: two diagonal bands shoot across, the words ride on the yellow one, then it leaves
    const band = (l, title, hold) => { const D = DR(), a = eo5(K(l, 0, 0.32)), z = eio(K(l, hold, 0.34)); if (z >= 1) return; const s = UP(title), sz = F1(s, 17, 90), h = sz * 1.75, cy = H * 0.47, off = D * ((1 - a) * -W * 1.6 + z * W * 1.7);
      x.save(); x.fillStyle = 'rgba(26,27,29,' + (0.62 * a * (1 - z)).toFixed(3) + ')'; x.fillRect(0, 0, W, H); x.translate(CX(), cy); x.rotate(-0.12 * D);
      x.save(); x.translate(-off * 0.9, 0); let g = x.createLinearGradient(0, -h, 0, h); g.addColorStop(0, '#3D3E3F'); g.addColorStop(1, '#1A1B1D'); x.fillStyle = g; x.fillRect(-W * 3, -h * 0.86, W * 6, h * 1.72); const tw = width(s + '  ', sz * 0.42, 800); for (let i = -Math.ceil(W * 2 / tw); i <= W * 2 / tw; i++) { txt(s, sz * 0.42, Y, i * tw + ((l * 14 * u) % tw), -h * 0.68, { a: 0.55, w: 800 }); txt(s, sz * 0.42, Y, i * tw - ((l * 14 * u) % tw), h * 0.68, { a: 0.55, w: 800 }); } x.restore();
      x.save(); x.translate(off, 0); g = x.createLinearGradient(0, -h / 2, 0, h / 2); g.addColorStop(0, '#FFD052'); g.addColorStop(0.5, Y); g.addColorStop(1, '#F0B020'); x.shadowColor = 'rgba(0,0,0,.4)'; x.shadowBlur = 5 * u; x.fillStyle = g; x.fillRect(-W * 1.5, -h / 2, W * 3, h); x.shadowColor = 'transparent'; x.restore();
      x.save(); x.beginPath(); x.rect(-W * 1.5, -h / 2, W * 3, h); x.clip(); txt(s, sz, G, off * 1.35 * (z > 0 ? 1 : 1) + (1 - a) * D * -W * 0.3, sz * 0.04, { w: 800 }); x.restore(); x.restore(); };

    // ---------- the real Shop: stills taken at 780 x 1120, 1.6x sharp ----------
    const PW = 780, PH = 1120, SN = ['home', 'drop1', 'drop2', 'res', 'cart', 'cmpd', 'compare', 'trade', 'dev0', 'dev1', 'dev2', 'dev3', 'cz0', 'cz1', 'cz2', 'cz3', 'type'];
    const isAr = () => /^ar/.test(document.documentElement.lang || ''), SETS = {};
    const shots = () => { const k = isAr() ? 'ar' : 'en'; if (!SETS[k]) { SETS[k] = {}; SN.forEach((n) => { SETS[k][n] = img('/assets/film/' + k + '/' + n + '.webp'); }); } return SETS[k]; };
    const PT = { en: { field: [300, 328], go: [690, 328], add0: [154, 626], cmp0: [237, 362], cmp1: [473, 362], cmpbtn: [578, 1000], dev: [196, 389], pick: [583, 364], done: [717, 898], cz: [187, 181], price: [480, 459], brand: [379, 616], show: [651, 914], card: [154, 500], price0: [90, 540] },
      ar: { field: [469, 329], go: [90, 329], add0: [626, 630], cmp0: [543, 358], cmp1: [307, 358], cmpbtn: [240, 995], dev: [632, 390], pick: [198, 364], done: [51, 898], cz: [624, 177], price: [303, 467], brand: [402, 627], show: [98, 914], card: [626, 500], price0: [690, 540] } };
    const P = (n) => PT[isAr() ? 'ar' : 'en'][n];
    const mx = (X) => (isAr() ? PW - X : X);
    const track = (K0, l, ease) => { let a = K0[0], b = K0[0]; for (let i = 0; i < K0.length; i++) { if (K0[i][0] <= l) a = K0[i]; if (K0[i][0] >= l) { b = K0[i]; break; } b = K0[i]; } const k = b[0] > a[0] ? (ease || eio)((l - a[0]) / (b[0] - a[0])) : 1; return a.map((v, i) => (i && typeof v === 'number' ? lerp(v, b[i], k) : v)); };
    let VWR = null; // the current camera: page point -> canvas point
    const view = (K0, l) => { const [, X, Yy, w0] = track(K0, l), w = Math.min(PW, w0), k = W / w, vh = H / k; const sx = Math.max(0, Math.min(PW - w, X - CX() / k)), sy = Math.max(0, Math.min(PH - vh, Yy - vh * 0.46)); VWR = { k, sx, sy, w, vh }; };
    const page = (n, o) => { o = o || {}; const im = shots()[n]; if (!ok(im)) { if (!o.quiet) { x.fillStyle = '#F6F7F8'; x.fillRect(0, 0, W, H); } return; } const q = im.naturalWidth / PW, v = VWR; x.drawImage(im, v.sx * q, v.sy * q, v.w * q, Math.min(v.vh, PH - v.sy) * q, 0, 0, W, Math.min(v.vh, PH - v.sy) * v.k); };
    const area = (X, Yy, w, h) => { const v = VWR; x.beginPath(); x.rect((X - v.sx) * v.k, (Yy - v.sy) * v.k, w * v.k, h * v.k); };
    // an ordinary mouse arrow (the one everyone knows): it dips when it clicks and a small soft ring opens under it
    const mouse = (K0, l, clicks) => { const q = track(K0, l), v = VWR, X = (q[1] - v.sx) * v.k, Yy = (q[2] - v.sy) * v.k, s = 0.36 * u; let press = 0, ring = -1; clicks.forEach((c) => { const d = l - c; press = Math.max(press, Math.exp(-Math.pow(d * 14, 2))); if (d > 0 && d < 0.4) ring = d / 0.4; });
      if (ring >= 0) { x.save(); x.globalAlpha = 0.5 * (1 - ring); x.fillStyle = Y; x.beginPath(); x.arc(X, Yy, (1.5 + 5 * eo3(ring)) * u, 0, 6.283); x.fill(); x.restore(); }
      x.save(); x.translate(X, Yy); const z = 1 - 0.16 * press; x.scale(z * s, z * s); x.beginPath(); [[0, 0], [0, 17], [4, 13.2], [6.7, 19.4], [9.4, 18.2], [6.8, 12.2], [12.2, 12.2]].forEach((p, i) => (i ? x.lineTo(p[0], p[1]) : x.moveTo(p[0], p[1]))); x.closePath(); x.shadowColor = 'rgba(0,0,0,.45)'; x.shadowBlur = 1.4 * u; x.shadowOffsetY = 0.5 * u; x.lineJoin = 'round'; x.lineWidth = 2.6; x.strokeStyle = '#FFFFFF'; x.stroke(); x.shadowColor = 'transparent'; x.fillStyle = '#1A1B1D'; x.fill(); x.restore(); };
    // one page sliding over another like a real screen change
    const fade = (n, k) => { if (k <= 0) return; x.save(); x.globalAlpha *= cl(k); page(n, { quiet: true }); x.restore(); };

    // ---------- pictures the film uses ----------
    const pose = (id) => { const k = 'pose' + id; return (SETS[k] = SETS[k] || img((window.SE_SHOTS && window.SE_SHOTS.url ? window.SE_SHOTS.url(id, 480) : '/assets/pose/' + id + '-480.webp'))); };
    const PARTS = ['apple-sp', 'part-bat', 'part-bcv', 'part-cam', 'part-flx', 'part-glass', 'part-tools', 'samsung-sp'];
    const MODELS = ['apple-iphone-17-pro-max', 'samsung-galaxy-s26-ultra-x', 'apple-iphone-16-pro', 'samsung-s24-ultra', 'apple-iphone-17', 'apple-iphone-15-pro', 'apple-iphone-16-plus'].map((n) => img('/assets/models2x/' + n + '.webp'));
    const minPrice = () => { const a = ((window.SE_DATA || {}).products || []).map((p) => +(p.retail_price || p.price || 0)).filter((v) => v > 0); return a.length ? Math.min.apply(null, a) : 0; };
    const shadow = (X, Yy, w, a) => { x.save(); x.translate(X, Yy); x.scale(1, 0.16); const g = x.createRadialGradient(0, 0, 0, 0, 0, w); g.addColorStop(0, 'rgba(20,21,23,' + a + ')'); g.addColorStop(1, 'rgba(20,21,23,0)'); x.fillStyle = g; x.fillRect(-w, -w, w * 2, w * 2); x.restore(); };

    // ---------- scenes ----------
    const S = [];
    // 1 · the logo. Also the loop that plays while a first visitor picks a language.
    S.push({ id: 'logo', d: 3.6, f: (l, t) => cam(l, 3.6, () => {
      paint('g'); const cx = CX(), cy = H * 0.37, R = 21 * u, D = DR(), hit = l - 0.42;
      tower('SAM ELECTRONICS', 30 * u, Y, 0.07, t, W * 0.16, 1, 9); tower('SAM ELECTRONICS', 30 * u, Y, 0.07, t, W * 0.5, -1, 9); tower('SAM ELECTRONICS', 30 * u, Y, 0.07, t, W * 0.84, 1, 9);
      // yellow blades close in and open again: the logo is standing there when they part
      const o = eio(K(l, 0.2, 0.55)); if (o < 1) { x.save(); slant(lerp(W * 0.5 + SL * H * 0.5, W * 1.5 + SL * H, o), 1); x.fillStyle = Y; x.fill(); slant(lerp(W * 0.5 + SL * H * 0.5, -W * 0.5, o), -1); x.fillStyle = Y; x.fill(); x.restore(); }
      glow(cx, cy, 62 * u, '247,192,50', 0.2 * sm(0.4, 0.9, l) + 0.35 * (hit > 0 ? Math.exp(-hit * 5) : 0));
      if (hit > 0 && hit < 0.8) { const q = eo3(hit / 0.8); x.save(); x.strokeStyle = 'rgba(247,192,50,' + (0.8 * (1 - q)).toFixed(3) + ')'; x.lineWidth = 2.2 * u * (1 - q) + 0.1 * u; x.beginPath(); x.arc(cx, cy, R * (1 + q * 1.9), 0, 6.283); x.stroke(); x.restore(); }
      const k = back(K(l, 0.3, 0.5)); if (k > 0) { x.save(); x.translate(cx, cy); x.scale(k, k); x.rotate((1 - Math.min(1, k)) * -0.7 * D); const g = x.createLinearGradient(0, -R, 0, R); g.addColorStop(0, '#FFD766'); g.addColorStop(1, '#F0B020'); x.fillStyle = g; x.beginPath(); x.arc(0, 0, R * 0.93, 0, 6.283); x.fill(); logoAt(0, 0, 36 * u, 1); x.restore(); }
      const wm = ['SAM', 'ELECTRONICS'], z2 = F1(wm[1], 15, 86), z1 = Math.min(z2 * 1.75, 25 * u); head(wm[0], z1, WHT, cx, H * 0.625, l - 0.62, { per: 0.05 }); head(wm[1], z2, Y, cx, H * 0.625 + z1 * 0.5 + z2 * 0.62, l - 0.78, { per: 0.026 });
      const tag = UP(T('Quality · Warranty · Price')), ts = Math.min(3.4 * u, 82 * u * VF() / Math.max(1, width(tag, 1, 700, true) + tag.length * 0.14)); mono(tag, cx, H * 0.625 + z1 * 0.5 + z2 * 1.55 + 2 * u, WHT, { size: ts, w: 700, a: sm(1.35, 1.7, l) });
    }) });
    // 2 · Quality: the word fills the whole screen, rows slide in from both sides and lock
    S.push({ id: 'quality', d: 1.25, f: (l) => cam(l, 1.25, () => { paint('y'); const s = UP(T('Quality')) + '.', sz = F1(s, 24, 92), cy = H * 0.5; rows(s, sz, G, 0.12, l, cy, 0.42, true); head(s, sz, G, CX(), cy, l - 0.04); }) });
    // 3 · Warranty: the shield is stamped, the word fills up
    S.push({ id: 'warranty', d: 1.35, f: (l) => cam(l, 1.35, () => { paint('w'); const s = UP(T('Warranty')) + '.', sz = F1(s, 22, 92), cx = CX(), cy = H * 0.7, k = back(K(l, 0.04, 0.36)), R = 27 * u, sy = H * 0.38; tower(UP(T('Warranty')), 34 * u, Y, 0.3, l, W * 0.15, 1, 14); tower(UP(T('Warranty')), 34 * u, Y, 0.3, l, W * 0.85, -1, 14);
      if (k > 0) { shadow(cx, sy + R * 1.42, R * 0.9, 0.3); x.save(); x.translate(cx, sy); x.scale(lerp(1.7, 1, Math.min(1, k)), lerp(1.7, 1, Math.min(1, k))); x.globalAlpha = cl(k * 2); x.beginPath(); x.moveTo(0, -R * 1.18); x.bezierCurveTo(R * 0.35, -R * 0.9, R * 0.7, -R * 0.82, R, -R * 0.8); x.bezierCurveTo(R * 1.04, R * 0.3, R * 0.62, R * 0.92, 0, R * 1.24); x.bezierCurveTo(-R * 0.62, R * 0.92, -R * 1.04, R * 0.3, -R, -R * 0.8); x.bezierCurveTo(-R * 0.7, -R * 0.82, -R * 0.35, -R * 0.9, 0, -R * 1.18); x.closePath(); const g = x.createLinearGradient(-R, -R, R, R); g.addColorStop(0, '#46474A'); g.addColorStop(1, '#1A1B1D'); x.fillStyle = g; x.fill();
        const c = eo3(K(l, 0.24, 0.26)); if (c > 0) { x.strokeStyle = Y; x.lineWidth = R * 0.23; x.lineCap = 'round'; x.lineJoin = 'round'; const A = [-R * 0.42, R * 0.04], B = [-R * 0.1, R * 0.36], C = [R * 0.46, -R * 0.32], c1 = cl(c / 0.35), c2 = cl((c - 0.35) / 0.65); x.beginPath(); x.moveTo(A[0], A[1]); x.lineTo(lerp(A[0], B[0], c1), lerp(A[1], B[1], c1)); if (c2 > 0) x.lineTo(lerp(B[0], C[0], c2), lerp(B[1], C[1], c2)); x.stroke(); } x.restore(); }
      x.save(); x.globalAlpha = cl(l / 0.12); tank(s, sz, 'rgba(38,40,43,.16)', G, cx, cy, eio(K(l, 0.16, 0.5))); x.restore(); }) });
    // 4 · Price: the figures roll down to the Shop's real lowest price and stop
    S.push({ id: 'price', d: 1.6, f: (l) => cam(l, 1.6, () => { paint('g'); const s = UP(T('Price')) + '.', sz = F1(s, 30, 92), cx = CX(), k = eo5(K(l, 0.1, 0.95)), m = minPrice(), v = Math.round(lerp(999, m, k)); tower(UP(T('Price')), 36 * u, Y, 0.08, l, W * 0.16, 1, 14); tower(UP(T('Price')), 36 * u, Y, 0.08, l, W * 0.84, -1, 14);
      glow(cx, H * 0.56, 60 * u, '247,192,50', 0.18); head(s, sz, WHT, cx, H * 0.35, l - 0.03); if (m) { const n = 'AED ' + v, ns = F1('AED 999', 30, 92); txt(n, ns, Y, cx, H * 0.58 + (1 - eo5(K(l, 0.06, 0.35))) * 20 * u, { w: 800, a: cl(l / 0.15) }); mono(UP(T('From')), cx, H * 0.58 - ns * 0.74, WHT, { size: 5.4 * u, w: 700, a: sm(0.3, 0.5, l) }); } }) });
    // 5 · Retail on one side of the diagonal, wholesale on the other: one carton against a wall of them
    S.push({ id: 'rw', d: 2.3, f: (l) => { paint('g'); const cx = CX(), a = UP(T('Retail')), b = UP(T('Wholesale')), za = F1(a, 21, 84), zb = F1(b, 21, 88), k = eo5(K(l, 0, 0.5)), ey = H * 0.5, D = DR(), tilt = 15 * u;
      const cut = (up) => { x.beginPath(); const y0 = ey + tilt * D, y1 = ey - tilt * D; x.moveTo(0, y0); x.lineTo(W, y1); x.lineTo(W, up ? 0 : H); x.lineTo(0, up ? 0 : H); x.closePath(); };
      x.save(); x.translate(-W * (1 - k) * D, 0); cut(true); x.clip(); paint('y'); tower(a, 34 * u, WHT, 0.28, l, W * 0.14, 1, 12); const im = pose('apple-sp'), p = back(K(l, 0.18, 0.5)); if (ok(im) && p > 0) { x.save(); x.translate(cx, H * 0.17); x.scale(p, p); cover(im, 0, 0, 62 * u, 62 * u); x.restore(); } head(a, za, G, cx, H * 0.375, l - 0.1); x.restore();
      const k2 = eo5(K(l, 0.42, 0.5)); x.save(); x.translate(W * (1 - k2) * D, 0); cut(false); x.clip(); tower(b, 34 * u, Y, 0.09, l, W * 0.86, -1, 12); head(b, zb, Y, cx, H * 0.63, l - 0.55);
      for (let i = 0; i < 9; i++) { const r = Math.floor(i / 3), c = i % 3, q = back(K(l, 0.7 + i * 0.045, 0.3)), pi = pose('apple-sp'); if (q <= 0 || !ok(pi)) continue; x.save(); x.translate(cx + (c - 1) * 25 * u + (r % 2 ? 3 : -3) * u * 0, H * 0.755 + r * 13 * u); x.scale(q, q); cover(pi, 0, 0, 33 * u, 33 * u); x.restore(); } x.restore(); } });
    // 6 · fifteen brands, fifteen floods of their own colour, white logos, on the beat
    const BD = 0.24; S.push({ id: 'brands', d: BD * BR.length + 0.1, f: (l) => { const i = Math.min(BR.length - 1, Math.floor(l / BD)), D = DR(), one = (j) => { const c = BRC[BR[j]], im = tinted(BR[j], /^(poco|realme)$/.test(BR[j]) ? '#26282B' : '#FFFFFF'); x.fillStyle = BR[j] === 'apple' ? '#3D3E3F' : c; x.fillRect(-W, 0, W * 3, H); const g = x.createLinearGradient(0, 0, W * 0.6, H); g.addColorStop(0, 'rgba(255,255,255,.16)'); g.addColorStop(0.5, 'rgba(255,255,255,0)'); g.addColorStop(1, 'rgba(0,0,0,.2)'); x.fillStyle = g; x.fillRect(-W, 0, W * 3, H); if (!im) return; const ar = im.width / im.height, w = Math.min(70 * u * VF(), Math.sqrt(900 * u * u * ar)), h = w / ar, ll = l - j * BD, z = 1 + 0.16 * Math.exp(-ll * 13); x.save(); x.translate(CX(), H * 0.48); x.save(); x.globalAlpha = 0.09; x.scale(4.6, 4.6); x.drawImage(im, -w / 2 - ll * 6 * u * D, -h / 2, w, h); x.restore(); x.scale(z, z); x.drawImage(im, -w / 2, -h / 2, w, h); x.restore(); };
      const k = eo3(K(l - i * BD, 0, 0.13)); if (i > 0 && k < 1) { one(i - 1); x.save(); slant(lerp(W * 1.02 + SL * H, -W * 0.05, k), 1); x.clip(); one(i); x.restore(); } else one(i); } });
    S.push({ id: 'bcount', d: 1.9, f: (l) => cam(l, 1.9, () => { paint('y'); const n = facts().brands, cx = CX(), z = 62 * u, s = UP(T('Brands')), k = eo5(K(l, 0, 0.6)), sz = F1(s, 20, 88); tower(s, 34 * u, WHT, 0.26, l, W * 0.13, 1, 12); tower(s, 34 * u, WHT, 0.26, l, W * 0.87, -1, 12); txt(String(Math.round(n * k)), z, G, cx, H * 0.235, { w: 800 }); head(s, sz, G, cx, H * 0.45, l - 0.12);
      BR.forEach((b, i) => { const im = tinted(b, G), q = back(K(l, 0.3 + i * 0.03, 0.3)); if (!im || q <= 0) return; const ar = im.width / im.height, w = Math.min(21 * u, Math.sqrt(105 * u * u * ar)), h = w / ar; x.save(); x.translate(cx + (i % 3 - 1) * 27.5 * u, H * 0.6 + Math.floor(i / 3) * 11.4 * u); x.scale(q, q); x.drawImage(im, -w / 2, -h / 2, w, h); x.restore(); }); }) });
    // 7 · the real Shop, searched
    const O = 1.0; // the title band is on screen first
    S.push({ id: 'search', d: 6.3, f: (l) => { const f = P('field'), go = P('go'), ti = l - O - 0.95, i = Math.max(0, Math.min(16, Math.floor(ti / 0.095))), done = l > O + 3.45;
      view([[0, 390, 520, 780], [O, 390, 520, 780], [O + 0.8, mx(248), 380, 550], [O + 2.0, mx(262), 420, 590], [O + 2.7, 390, 520, 780], [O + 3.9, 390, 520, 780], [O + 5.3, mx(226), 500, 500]], l);
      if (!done) { page(i >= 16 && ti > 1.75 ? 'drop2' : i >= 6 ? 'drop1' : 'home'); const st = shots().type; if (ti > 0 && i < 16 && ok(st)) { const v = VWR, q = st.naturalWidth / PW, rh = st.naturalHeight / 17, y0 = isAr() ? 282 : 281; const sx = v.sx; x.drawImage(st, sx * q, i * rh, v.w * q, rh, 0, (y0 - v.sy) * v.k, W, 94 * v.k); } }
      else { const k = eo5(K(l, O + 3.45, 0.5)); page('home'); x.save(); x.translate(0, (1 - k) * H); page('res'); x.restore(); }
      mouse([[0, 620, 980], [O, 620, 980], [O + 0.7, f[0], f[1] + 8], [O + 2.6, f[0] + 30, f[1] + 40], [O + 3.25, go[0], go[1] + 4], [O + 3.8, go[0], go[1] + 4], [O + 4.6, P('card')[0], P('card')[1]], [O + 5.3, P('card')[0] + 10, P('card')[1] + 10]], l, [O + 0.8, O + 3.35]); band(l, T('Search any part'), O - 0.05); } });
    // 8 · add to cart and compare
    S.push({ id: 'compare', d: 6.6, f: (l) => { const a = P('add0'), c0 = P('cmp0'), c1 = P('cmp1'), b = P('cmpbtn'), T1 = O + 0.75, T2 = O + 1.65, T3 = O + 2.25, T4 = O + 3.2;
      view([[0, 390, 520, 780], [O, 390, 520, 780], [O + 0.7, mx(226), 520, 494], [O + 1.2, mx(226), 520, 494], [O + 1.7, mx(230), 440, 500], [O + 2.4, mx(230), 440, 500], [O + 3.1, 390, 760, 780], [O + 3.7, 390, 520, 780], [O + 4.6, 390, 540, 748], [O + 5.6, 390, 540, 740]], l);
      page(l < T1 ? 'res' : l < T3 ? 'cart' : 'cmpd'); if (l >= T2 && l < T3) { x.save(); area(isAr() ? 515 : 43, 292, 222, 366); x.clip(); page('cmpd'); x.restore(); }
      if (l > T4) { const k = eo5(K(l, T4, 0.45)); x.save(); x.fillStyle = 'rgba(26,27,29,' + 0.6 * (1 - k) + ')'; x.translate(0, (1 - k) * H * 0.9); page('compare'); x.restore(); }
      if (l > T1 && l < T1 + 0.75) { const q = K(l, T1, 0.7), v = VWR, X0 = (a[0] - v.sx) * v.k, Y0 = (a[1] - v.sy) * v.k, X1 = isAr() ? W * 0.12 : W * 0.86, im = pose('apple-sp'); if (ok(im)) { const e = eio(q), z = (30 - 22 * e) * u; x.save(); x.globalAlpha = 1 - sm(0.85, 1, q); x.translate(lerp(X0, X1, e), lerp(Y0 - 30 * u, 3 * u, e) - Math.sin(q * 3.14) * 14 * u); x.rotate(e * 0.7); cover(im, 0, 0, z, z); x.restore(); } }
      mouse([[0, 600, 900], [O, 600, 900], [T1 - 0.1, a[0], a[1]], [T1 + 0.3, a[0], a[1]], [T2 - 0.08, c0[0], c0[1]], [T2 + 0.1, c0[0], c0[1]], [T3 - 0.06, c1[0], c1[1]], [T3 + 0.2, c1[0], c1[1]], [T4 - 0.08, b[0], b[1]], [T4 + 0.3, b[0], b[1]], [O + 4.4, mx(620), 560], [O + 5.6, mx(610), 640]], l, [T1, T2, T3, T4]); band(l, T('Compare'), O - 0.05); } });
    // 9 · every grade as a full-width bar in its own colour: the ten of them build the whole screen
    const stack = (l, list, title, colf, dk) => { paint('g'); const n = list.length, T0y = REEL === 'rig' ? 11 * u : 0, /* the phone's camera: the bars start under it, the first colour runs up behind it */ h = (H - T0y) / n, D = DR(), cx = CX(); list.forEach((q, i) => { const c = colf(q), e = eo5(K(l, i * 0.055, 0.38)), sd = (i % 2 ? 1 : -1) * D, z = Math.min(h * 0.6, F1(UP(T(q[1])), 14, 74)), y = T0y + i * h, on = Math.exp(-Math.pow((l - 0.95 - i * 0.07) * 9, 2)); x.save(); x.translate(sd * (1 - e) * W * 1.15, 0); const g = x.createLinearGradient(0, y, 0, y + h); g.addColorStop(0, c.c); g.addColorStop(1, c.c); x.fillStyle = g; x.fillRect(-2, i ? y - 0.5 : 0, W + 4, i ? h + 1 : y + h + 0.5); g.addColorStop; const s = x.createLinearGradient(0, y, 0, y + h); s.addColorStop(0, 'rgba(255,255,255,' + (0.14 + 0.35 * on).toFixed(3) + ')'); s.addColorStop(0.5, 'rgba(255,255,255,' + (0.35 * on).toFixed(3) + ')'); s.addColorStop(1, 'rgba(0,0,0,.14)'); x.fillStyle = s; x.fillRect(-2, y - 0.5, W + 4, h + 1);
        const nm = UP(T(q[1])), w = width(nm, z, 800), dx = z * 0.75, X = cx + (RTL() ? -1 : 1) * dx * 0.5; txt(nm, z, c.i, X, y + h * 0.53, { w: 800 }); dk(q, X - (RTL() ? -1 : 1) * (w / 2 + dx * 0.72), y + h / 2, z * 0.3, c); x.restore(); }); };
    S.push({ id: 'grades', d: 2.8, f: (l) => { stack(l, ALLG, '', ([c]) => { const g = gradeCol(c), st = cssOf('tq q-' + c); return { c: clear(st.bg) ? g.c : st.bg, i: clear(st.col) ? g.i : st.col }; }, (q, X, Yy, r, c) => { x.save(); x.translate(X, Yy); x.rotate(0.785); x.fillStyle = c.i; x.fillRect(-r * 0.75, -r * 0.75, r * 1.5, r * 1.5); x.restore(); }); if (l > 1.75) band(l - 1.75, T('Every grade.'), 1.6); } });
    S.push({ id: 'makers', d: 2.4, f: (l) => { stack(l, MAKERS, '', ([k], ) => { const i = MAKERS.findIndex((m) => m[0] === k); return { c: i % 2 ? '#2B2D30' : '#FFFFFF', i: i % 2 ? '#FFFFFF' : G, d: makerCol(k) }; }, (q, X, Yy, r, c) => { x.save(); x.fillStyle = c.d; x.shadowColor = c.d; x.shadowBlur = 2.4 * u; x.beginPath(); x.arc(X, Yy, r, 0, 6.283); x.fill(); x.restore(); }); if (l > 1.35) band(l - 1.35, T('Every maker.'), 1.6); } });
    // 10 · the same card before and after a trade account is approved: a blade crosses it and the price drops
    S.push({ id: 'trade', d: 4.6, f: (l) => { const c = P('card'), k = eio(K(l, O + 1.1, 0.7)), D = DR(); view([[0, 390, 520, 780], [O, 390, 520, 780], [O + 0.8, c[0], 500, 330], [O + 3.6, c[0], 510, 300]], l); page('res');
      if (k > 0) { const E = D > 0 ? lerp(-W * 0.1, W * 1.1 + SL * H, k) : lerp(W * 1.1 + SL * H, -W * 0.1, k); x.save(); slant(E, -D); x.clip(); page('trade'); x.restore(); if (k < 1) { x.save(); x.beginPath(); x.moveTo(E, 0); x.lineTo(E - SL * H, H); x.lineTo(E - SL * H - 9 * u, H); x.lineTo(E - 9 * u, 0); x.closePath(); x.fillStyle = Y; x.shadowColor = 'rgba(247,192,50,.8)'; x.shadowBlur = 4 * u; x.fill(); x.restore(); } }
      const r = eo5(K(l, O + 0.55, 0.35)), w2 = eo5(K(l, O + 1.6, 0.35)), v = Math.round(lerp(355, 277, eo5(K(l, O + 1.65, 0.8)))), cx = CX(), h = 30 * u, y = H - h * lerp(0, 1, r); x.save(); let g = x.createLinearGradient(0, y, 0, H); const wh = w2 > 0; g.addColorStop(0, '#3D3E3F'); g.addColorStop(1, '#1A1B1D'); x.fillStyle = g; x.shadowColor = 'rgba(0,0,0,.35)'; x.shadowBlur = 5 * u; x.fillRect(0, y, W, h + 2); x.shadowColor = 'transparent';
      if (wh) { x.save(); x.beginPath(); x.rect(D > 0 ? 0 : W * (1 - w2), y, W * w2, h + 2); x.clip(); g = x.createLinearGradient(0, y, 0, H); g.addColorStop(0, '#FFD052'); g.addColorStop(1, '#F0B020'); x.fillStyle = g; x.fillRect(0, y, W, h + 2); x.restore(); }
      const col = w2 > 0.5 ? G : WHT, lab = UP(T(w2 > 0.5 ? 'Wholesale' : 'Retail')); txt(lab, F1(lab, 7, 60), col, cx * 0.92, y + h * 0.28, { w: 800, a: w2 > 0 && w2 < 1 ? Math.abs(w2 - 0.5) * 2 : 1 }); txt('AED ' + v, F1('AED 355', 15, 74), w2 > 0.5 ? G : Y, cx * 0.92, y + h * 0.66, { w: 800 }); x.restore();
      band(l, T('Trade prices'), O - 0.05); } });
    // 11 · Customize
    S.push({ id: 'custom', d: 6.0, f: (l) => { const c = P('cz'), p = P('price'), b = P('brand'), s = P('show'), T1 = O + 0.6, T2 = O + 1.7, T3 = O + 2.7, T4 = O + 3.8; view([[0, 390, 520, 780], [O, 390, 520, 780], [T1, mx(262), 330, 590], [T1 + 0.6, 390, 520, 780], [T2, mx(469), 420, 545], [T2 + 0.4, mx(469), 420, 545], [T3, mx(469), 540, 545], [T3 + 0.4, mx(469), 540, 545], [T4 - 0.2, 390, 600, 780], [T4 + 0.6, 390, 520, 780], [T4 + 1.2, 390, 470, 720]], l);
      if (l < T4) { page('res'); if (l > T1) { const k = eo5(K(l, T1, 0.45)); x.save(); x.translate(0, (1 - k) * H * 0.9); page(l < T2 ? 'cz0' : l < T3 ? 'cz1' : 'cz2'); x.restore(); } if (l > T2 && l < T2 + 0.2) { page('cz0'); fade('cz1', (l - T2) / 0.2); } if (l > T3 && l < T3 + 0.2) { page('cz1'); fade('cz2', (l - T3) / 0.2); } } else { page('cz3'); const k = eio(K(l, T4, 0.4)); if (k < 1) { x.save(); x.translate(0, k * H); page('cz2'); x.restore(); } }
      mouse([[0, 620, 820], [O, 620, 820], [T1 - 0.08, c[0], c[1]], [T1 + 0.25, c[0], c[1]], [T2 - 0.08, p[0], p[1]], [T2 + 0.3, p[0], p[1]], [T3 - 0.08, b[0], b[1]], [T3 + 0.3, b[0], b[1]], [T4 - 0.08, s[0], s[1]], [T4 + 0.3, s[0], s[1]], [T4 + 1.2, 420, 640]], l, [T1, T2, T3, T4]); band(l, T('Customize'), O - 0.05); } });
    // 12 · add your device
    S.push({ id: 'device', d: 5.3, f: (l) => { const d = P('dev'), k0 = P('pick'), dn = P('done'), T1 = O + 0.6, T2 = O + 1.35, T3 = O + 2.1, T4 = O + 2.95; view([[0, 390, 520, 780], [O, 390, 520, 780], [T1, mx(248), 400, 560], [T1 + 0.5, 390, 520, 780], [T2 + 0.3, 390, 480, 780], [T3 - 0.2, mx(556), 400, 390], [T3 + 0.35, mx(556), 400, 390], [T4 - 0.2, 390, 620, 780], [T4 + 0.5, 390, 480, 780], [T4 + 1.2, mx(248), 380, 560]], l);
      if (l < T4) { page('home'); if (l > T1) { const k = eo5(K(l, T1, 0.42)); x.save(); x.translate(0, (1 - k) * H * 0.9); page(l < T2 ? 'dev0' : l < T3 ? 'dev1' : 'dev2'); x.restore(); } } else { page('dev3'); const k = eio(K(l, T4, 0.4)); if (k < 1) { x.save(); x.translate(0, k * H); page('dev2'); x.restore(); } }
      mouse([[0, 600, 820], [O, 600, 820], [T1 - 0.08, d[0], d[1]], [T1 + 0.3, d[0], d[1]], [T3 - 0.08, k0[0], k0[1]], [T3 + 0.25, k0[0], k0[1]], [T4 - 0.08, dn[0], dn[1]], [T4 + 0.25, dn[0], dn[1]], [T4 + 1.1, mx(430), 420]], l, [T1, T3, T4]); band(l, T('Add your device'), O - 0.05); } });
    // 13 · Samsoom, big, in the middle of every language
    const HI = [['Hello!', 1], ['مرحباً!', -1], ['你好！', 1], ['नमस्ते!', -1], ['Привет!', 1], ['¡Hola!', -1], ['Bonjour !', 1], ['سلام!', -1], ['Ciao!', 1], ['Olá!', -1]];
    S.push({ id: 'samsoom', d: 5.0, f: (l, t) => cam(l, 5, () => { paint('y'); const cx = CX(), cy = H * 0.53, z = 19 * u, n = HI.length, per = 0.36;
      for (let r = 0; r < 8; r++) { const s = HI.map((q) => q[0]).slice(r).concat(HI.map((q) => q[0]).slice(0, r)).join('   '), w = width(s, z, 800), o = ((l * (r % 2 ? 11 : -11) * u) % w); txt(s, z, WHT, cx + o, (r + 0.5) * H / 8, { a: 0.3, w: 800, d: 'ltr' }); }
      const e = back(K(l, 0.05, 0.5)), h = 66 * u, i = Math.floor((l - 0.5) / per), sd = i >= 0 && i < n ? HI[i][1] : 0; let lk = 0; for (let j = 0; j < 6; j++) { const q = Math.floor((l - 0.5 - j * 0.05) / per); lk += (q >= 0 && q < n ? HI[q][1] : 0) / 6; } const fr = SAM[l > 0.5 + n * per ? 2 : sd > 0 ? 1 : 0];
      shadow(cx, cy + h * 0.56, 24 * u, 0.42 * cl(e)); if (ok(fr)) { const hh = h * 1.34, ww = hh * fr.naturalWidth / fr.naturalHeight, bob = Math.sin(t * 3.4) * 1.1 * u; x.save(); x.translate(cx + lk * 1.6 * u, cy + (1 - Math.min(1, e)) * H * 0.7 + bob); x.rotate(lk * 0.05); x.drawImage(fr, -ww / 2, -hh / 2, ww, hh); x.restore(); }
      HI.forEach(([s, side], j) => { const t0 = 0.5 + j * per, a = back(K(l, t0, 0.24)) * (1 - sm(t0 + per * 1.7, t0 + per * 2.1, l)); if (a <= 0.01) return; const sz = 8.4 * u, w = width(s, sz, 800) + 9 * u, hh = 15 * u, X = cx + side * 25 * u, Yy = H * (0.2 + (j % 4) * 0.055 + (side > 0 ? 0.02 : 0)), X1 = Math.max(w / 2 + 2 * u, Math.min(VW() - w / 2 - 2 * u + (vfL ? W - VW() : 0), X)); x.save(); x.translate(X1, Yy); x.scale(a, a); x.shadowColor = 'rgba(26,27,29,.35)'; x.shadowBlur = 3 * u; x.shadowOffsetY = u; x.fillStyle = G; rr(-w / 2, -hh / 2, w, hh, hh * 0.42); x.fill(); x.beginPath(); x.moveTo(-side * w * 0.12 - 3 * u, hh / 2 - 0.6 * u); x.lineTo(-side * w * 0.12 + 3 * u, hh / 2 - 0.6 * u); x.lineTo(-side * (w * 0.12 + 5 * u), hh / 2 + 5 * u); x.closePath(); x.fill(); x.shadowColor = 'transparent'; txt(s, sz, WHT, 0, 0.4 * u, { w: 800, d: /[\u0600-\u06FF]/.test(s) ? 'rtl' : 'ltr' }); x.restore(); });
      const s1 = UP(T('Ask Samsoom')), z1 = F1(s1, 15, 88), s2 = '24 ' + UP(T('LANGUAGES')); head(s1, z1, G, cx, H * 0.075, l - 0.15); const kb = eo5(K(l, 3.2, 0.35)); if (kb > 0) { const zb = F1(s2, 10.5, 74); x.save(); x.fillStyle = G; const bh = 19 * u; x.fillRect(DR() > 0 ? -W * (1 - kb) : W * (1 - kb), H - bh, W, bh + 2); x.restore(); txt(s2, zb, Y, cx - (1 - kb) * W * DR(), H - bh * 0.48, { w: 800 }); } }) });
    // 14 · three hits: every part, every model, every grade, each with the real things flying past
    const hitScene = (id, w, tone, things) => S.push({ id, d: 0.95, f: (l) => cam(l, 0.95, () => { paint(tone); const p = UP(T(w)).split(/\s+/), a = p[0], b = p.slice(1).join(' ') || '', cx = CX(), za = F1(a, 26, 88), zb = b ? F1(b, 26, 88) : 0; rows(UP(T(w)), 22 * u, tone === 'g' ? Y : tone === 'y' ? WHT : Y, tone === 'g' ? 0.07 : tone === 'y' ? 0.3 : 0.32, l, H * 0.5, 0.3, false); things(l, cx); if (b) { head(a, za, ink(tone), cx, H * 0.9 - zb * 1.12, l, { dur: 0.26, per: 0.016 }); head(b, zb, hot(tone), cx, H * 0.9 - zb * 0.1, l - 0.06, { dur: 0.26, per: 0.016 }); } else head(a, za, hot(tone), cx, H * 0.84, l, { dur: 0.26 }); }) });
    const fly = (l, cx, list, sz) => { const D = DR(), pos = [[-0.3, 0.17, 0.92], [0.3, 0.13, 0.8], [0, 0.35, 1.28], [-0.32, 0.5, 0.86], [0.33, 0.47, 0.92]]; pos.forEach(([a, b, z], i) => { const im = list[i % list.length], k = eo5(K(l, i * 0.035, 0.36)); if (!ok(im)) return; x.save(); x.translate(cx + a * VW() * 1.02 + (i % 2 ? 1 : -1) * D * (1 - k) * W, H * b + Math.sin(l * 5 + i) * 0.8 * u); x.rotate((1 - k) * (i % 2 ? 0.8 : -0.8)); cover(im, 0, 0, sz * z, sz * z); x.restore(); }); };
    hitScene('part', 'Every part.', 'y', (l, cx) => fly(l, cx, [0, 1, 3, 2, 4].map((i) => pose(PARTS[i])), 50 * u));
    hitScene('model', 'Every model.', 'g', (l, cx) => fly(l, cx, [1, 2, 0, 3, 4].map((i) => MODELS[i]), 40 * u));
    hitScene('grade', 'Every grade.', 'w', (l, cx) => { ALLG.slice(0, 8).forEach(([c, n], i) => { const k = back(K(l, i * 0.03, 0.26)); if (k <= 0) return; x.save(); x.translate(cx + (i % 2 ? 1 : -1) * 21 * u, H * (0.12 + Math.floor(i / 2) * 0.125)); x.scale(k, k); const nm = T(n), h0 = 12 * u, w = 28 * h0 / 19 + width(nm, 10.5 * h0 / 19, 700, false, F.in), h = w > 39 * u ? h0 * 39 * u / w : h0; x.shadowColor = 'rgba(26,27,29,.3)'; x.shadowBlur = 2.6 * u; x.shadowOffsetY = 0.9 * u; gradeTag(0, 0, h, c, nm, 'center'); x.restore(); }); });
    // 15 · the promise: a yellow blade crosses the words and they change colour under it
    const endMsg = (l) => { const A = UP(T('The right part.')), B = UP(T('The first time.')), cx = CX(), wrap = (s) => { const w = s.split(/\s+/); return w.length > 2 ? [w.slice(0, -1).join(' '), w[w.length - 1]] : w; }, L = wrap(A).concat(wrap(B)), zs = L.map((s) => F1(s, 25, 88)), tot = zs.reduce((a, b) => a + b * 1.02, 0); let y = H * 0.46 - tot / 2; const ys = zs.map((z) => { const c = y + z * 0.52; y += z * 1.02; return c; });
      const dr = (c0, c1) => { L.forEach((s, i) => { const k0 = i < wrap(A).length ? i * 0.09 : 0.42 + i * 0.09; head(s, zs[i], i < wrap(A).length ? c0 : c1, cx, ys[i], l - k0); }); mono(UP(T('Trusted since 2003')), cx, H * 0.9, c0, { size: 4 * u, w: 700, a: sm(1.2, 1.5, l) }); };
      paint('g'); dr(WHT, Y); const e = eio(K(l, 1.35, 0.5)); if (e > 0) { const D = DR(), E = D > 0 ? lerp(-W * 0.05, W * 1.05 + SL * H, e) : lerp(W * 1.05 + SL * H, -W * 0.05, e); x.save(); slant(E, -D); x.clip(); paint('y'); dr(G, G); x.restore(); } };
    S.push({ id: 'endmsg', d: 2.7, f: (l) => endMsg(l) });

    const finalLock = (l, t, cta) => { paint('g'); const cx = CX(), cy = H * 0.3, R = 19 * u, k = back(K(l, 0.5, 0.5));
      [0.16, 0.5, 0.84].forEach((q, i) => tower('SAM ELECTRONICS', 30 * u, Y, 0.07, t, W * q, i % 2 ? -1 : 1, 9)); glow(cx, cy, 60 * u, '247,192,50', 0.22 * cl(k) + 0.04 * Math.sin(t * 2.4));
      if (k > 0) { x.save(); x.translate(cx, cy); x.scale(k, k); const g = x.createLinearGradient(0, -R, 0, R); g.addColorStop(0, '#FFD766'); g.addColorStop(1, '#F0B020'); x.fillStyle = g; x.beginPath(); x.arc(0, 0, R * 0.93, 0, 6.283); x.fill(); logoAt(0, 0, R * 1.714, 1); x.restore(); }
      const z2 = F1('ELECTRONICS', 15, 86), z1 = Math.min(z2 * 1.75, 25 * u), y1 = H * 0.535, y2 = y1 + z1 * 0.5 + z2 * 0.62; head('SAM', z1, WHT, cx, y1, l - 0.8, { per: 0.05 }); head('ELECTRONICS', z2, Y, cx, y2, l - 0.95, { per: 0.026 });
      const tag = UP(T('Quality · Warranty · Price')), ts = Math.min(3.4 * u, 82 * u * VF() / Math.max(1, width(tag, 1, 700, true) + tag.length * 0.14)); mono(tag, cx, y2 + z2 * 0.95 + 1.5 * u, WHT, { size: ts, w: 700, a: sm(1.4, 1.8, l) });
      const ba = back(K(l, 1.7, 0.45)); if (ba > 0) { const bl = (cta || T('Open the shop')) + '  ' + (RTL() ? '←' : '→'), bs = F1(bl, 5.4, 60), bw = width(bl, bs, 800) + 15 * u, bh = 14 * u, pr = 1 + 0.018 * Math.sin(t * 5); x.save(); x.translate(cx, H * 0.845); x.scale(ba * pr, ba * pr); const g = x.createLinearGradient(0, -bh / 2, 0, bh / 2); g.addColorStop(0, '#FFD052'); g.addColorStop(1, '#F0B020'); x.fillStyle = g; x.shadowColor = 'rgba(247,192,50,.45)'; x.shadowBlur = 5 * u; rr(-bw / 2, -bh / 2, bw, bh, 3.6 * u); x.fill(); x.shadowColor = 'transparent'; txt(bl, bs, G, 0, 0.3 * u, { w: 800 }); x.restore(); }
    };

    let SHARDS = null;
    const shards = () => { if (SHARDS) return SHARDS; const ix = W * 0.56, iy = H * 0.46, N = 13, R0 = Math.hypot(W, H), A = [];
      for (let i = 0; i < N; i++) A.push((i + 0.35 * (hash(i * 3.1) - 0.5)) / N * 6.2832);
      const rad = (i, ring) => (ring === 0 ? (9 + hash(i * 7.7) * 9) * u : ring === 1 ? (26 + hash(i * 5.3) * 16) * u : R0);
      const pt = (i, ring) => { const a = A[i % N] + (ring ? 0.06 * (hash(i * 9.1 + ring) - 0.5) : 0), r = rad(i % N, ring); return [ix + Math.cos(a) * r, iy + Math.sin(a) * r]; };
      SHARDS = { ix, iy, N, pt, list: [] };
      for (let i = 0; i < N; i++) { SHARDS.list.push({ p: [[ix, iy], pt(i, 0), pt(i + 1, 0)], d: 0 }); SHARDS.list.push({ p: [pt(i, 0), pt(i, 1), pt(i + 1, 1), pt(i + 1, 0)], d: 1 }); SHARDS.list.push({ p: [pt(i, 1), pt(i, 2), pt(i + 1, 2), pt(i + 1, 1)], d: 2 }); }
      SHARDS.list.forEach((sh, j) => { const c = sh.p.reduce((m, q) => [m[0] + q[0] / sh.p.length, m[1] + q[1] / sh.p.length], [0, 0]); sh.c = c; sh.vx = (c[0] - ix) * (0.5 + hash(j * 2.7)) * 0.9; sh.vy = (c[1] - iy) * 0.35 - (6 + hash(j * 4.1) * 10) * u; sh.rot = (hash(j * 6.3) - 0.5) * 2.2; sh.del = sh.d * 0.06 + hash(j * 8.9) * 0.08; });
      return SHARDS; };
    S.push({ id: 'shatter', d: 2.2, f: (l, t) => {
      const pane = paneFor(), D = shards(), brk = 0.55, k = l - brk;
      x.save(); x.translate(W / 2, H / 2); const sc = lerp(1.05, 1, eo5(K(l, brk, 1.3))); x.scale(sc, sc); x.translate(-W / 2, -H / 2); finalLock(Math.max(0, l - brk) * 0.3, t); /* R33 G15: only the dark board shows behind the falling glass; the reveal plays once it has fallen */ x.restore();
      if (k <= 0) { // the impact and the cracks racing out over the closing statement
        x.drawImage(pane, 0, 0); const c = eo5(K(l, 0.08, 0.4)); x.save(); x.lineCap = 'round';
        for (let i = 0; i < D.N; i++) { const p0 = [D.ix, D.iy], p1 = D.pt(i, 0), p2 = D.pt(i, 1), seg = [[p0, p1], [p1, p2]];
          seg.forEach(([A1, B1], j) => { const kk = cl(c * 2 - j); if (kk <= 0) return; x.strokeStyle = 'rgba(38,40,43,.55)'; x.lineWidth = (0.42 - j * 0.15) * u; x.beginPath(); x.moveTo(A1[0], A1[1]); x.lineTo(lerp(A1[0], B1[0], kk), lerp(A1[1], B1[1], kk)); x.stroke(); x.strokeStyle = 'rgba(255,255,255,.7)'; x.lineWidth = 0.14 * u; x.stroke(); });
          if (c > 0.5) { const a = D.pt(i, 0), b2 = D.pt(i + 1, 0); x.strokeStyle = 'rgba(38,40,43,' + (0.4 * (c - 0.5) * 2).toFixed(3) + ')'; x.lineWidth = 0.2 * u; x.beginPath(); x.moveTo(a[0], a[1]); x.lineTo(b2[0], b2[1]); x.stroke(); } }
        glow(D.ix, D.iy, 14 * u, '255,255,255', 0.5 * Math.exp(-l * 9)); x.restore(); return; }
      D.list.forEach((sh) => { const q = Math.max(0, k - sh.del); if (q > 1.5) return; const g = 70 * u, dx = sh.vx * q * 0.9, dy = sh.vy * q + 0.5 * g * q * q, rt = sh.rot * q, a = 1 - sm(0.6, 1.2, q);
        if (a <= 0) return; x.save(); x.globalAlpha = a; x.translate(sh.c[0] + dx, sh.c[1] + dy); x.rotate(rt); x.translate(-sh.c[0], -sh.c[1]);
        x.beginPath(); sh.p.forEach((pp, j) => (j ? x.lineTo(pp[0], pp[1]) : x.moveTo(pp[0], pp[1]))); x.closePath(); x.save(); x.clip(); x.drawImage(pane, 0, 0); x.restore();
        x.strokeStyle = 'rgba(255,255,255,' + (0.55 * a).toFixed(3) + ')'; x.lineWidth = 0.18 * u; x.stroke(); x.restore(); });
    } });
    S.push({ id: 'final', d: 4.4, f: (l, t) => finalLock(l + 0.5, t) });
    let shPane = null; const paneFor = () => { if (shPane) return shPane; shPane = mk(W, H); const old = x; x = shPane.getContext('2d'); endMsg(2.7); x = old; return shPane; };

    const IPAD = S.slice();
    // ---------- the other two films (the teardown's phone and the rig's phone): same grammar, their own story ----------
    if (REEL !== 'ipad') { S.length = 0;
      // a word that owns the screen: it lands, its rows lock behind it; "split" lets the two halves slide apart at the end
      const word = (s0, tone, d, how, part) => ({ id: 'w' + s0 + (part || ''), d, tone, f: (l) => cam(l, d, () => { paint(tone); const wl = UP(T(s0)).split(/\s+/), /* a sentence shared over four beats, whatever the language's word order */ s = part === undefined ? UP(T(s0)) : wl.length >= 4 ? (part < 3 ? wl[part] : wl.slice(3).join(' ')) : wl[Math.min(wl.length - 1, Math.floor(part * wl.length / 4))], sz = F1(s, 34, 92), cx = CX(), cy = H * 0.5; rows(s, Math.min(sz, 26 * u), tone === 'g' ? Y : tone === 'y' ? WHT : Y, tone === 'g' ? 0.08 : 0.3, l, cy, 0.3, true); const D = DR();
        if (how === 'split') { const o = eio(K(l, d - 0.32, 0.32)) * W * 0.9; [[-1, 0, cy], [1, cy, H]].forEach(([sd, a, b]) => { x.save(); x.beginPath(); x.rect(-W, a, W * 3, b - a); x.clip(); txt(s, sz, hot(tone), cx + sd * o + sd * D * (1 - eo5(K(l, 0, 0.3))) * W, cy, { w: 800 }); x.restore(); }); }
        else if (how === 'tank') tank(s, sz, tone === 'g' ? 'rgba(255,255,255,.18)' : 'rgba(38,40,43,.18)', hot(tone), cx, cy, eio(K(l, 0.05, 0.38)));
        else if (how === 'side') { const e = eo5(K(l, 0, 0.34)); txt(s, sz, hot(tone), cx - (1 - e) * W * 1.2 * D, cy, { w: 800, a: cl(l / 0.08) }); }
        else { const e = eo5(K(l, 0, 0.26)); x.save(); x.translate(cx, cy); x.scale(lerp(2.4, 1, e), lerp(2.4, 1, e)); txt(s, sz, hot(tone), 0, 0, { w: 800, a: cl(l / 0.1) }); x.restore(); } }) });
      const count = (c) => { const L = ((window.SE_DATA || {}).products || []); return L.filter((p) => c.indexOf(p.category) >= 0).length; };
      // one family per beat: the real part and its carton crash in, the family's name fills the top, the Shop's own count rolls under it
      const FAM = [['Screens', 'samsung-sp', 'y', ['SCR']], ['Batteries', 'part-bat', 'g', ['BAT']], ['Back covers', 'part-bcv', 'w', ['BCV']], ['Cameras', 'part-cam', 'y', ['CAM']], ['Audio & sensors', 'part-aud', 'g', ['AUD']], ['Flex cables', 'part-flx', 'w', ['FLX']], ['Accessories', 'part-glass', 'y', ['ACC']], ['Tools', 'part-tools', 'g', ['TOL']]];
      const fam = ([n0, id, tone, cats], i) => ({ id: 'f' + i, d: 0.98, tone, f: (l) => cam(l, 0.98, () => { paint(tone); const s = UP(T(n0)), cx = CX(), wd = s.length > 11 ? s.split(/\s+/) : [s], ln = wd.length > 2 ? [wd.slice(0, 2).join(' '), wd.slice(2).join(' ')] : wd, zs = ln.map((q) => F1(q, 27, 88)), D = DR(), n = count(cats); let y = H * 0.155;
        tower(s, 42 * u, tone === 'g' ? Y : tone === 'y' ? WHT : Y, tone === 'g' ? 0.09 : 0.28, l, W * 0.2, 1, 22); tower(s, 42 * u, tone === 'g' ? Y : tone === 'y' ? WHT : Y, tone === 'g' ? 0.09 : 0.28, l, W * 0.8, -1, 22);
        const im = pose(id), k = eo5(K(l, 0.02, 0.4)), mv = i % 3, S0 = 128 * u, cy = H * 0.53; if (ok(im)) { x.save(); if (mv === 0) { x.translate(cx, cy); x.rotate((1 - k) * -1.6 * D); x.scale(lerp(0.3, 1, k), lerp(0.3, 1, k)); } else if (mv === 1) { x.translate(cx + (1 - k) * W * 1.3 * D, cy); x.rotate((1 - k) * 0.5 * D); } else { x.translate(cx, cy - (1 - k) * H * 0.8); x.rotate((1 - k) * -0.35 * D); } const z = 1 + 0.06 * cl(l); x.scale(z, z); cover(im, 0, 0, S0, S0); x.restore(); }
        ln.forEach((q, j) => { y += zs[j] * 0.52; head(q, zs[j], j && tone === 'g' ? Y : ink(tone), cx, y, l - 0.05 - j * 0.07, { dur: 0.28, per: 0.014 }); y += zs[j] * 0.52; });
        const e = eo5(K(l, 0.18, 0.45)), num = n ? String(Math.round(n * e)) : '', lab = UP(T(n ? 'parts' : 'On request')), nz = 25 * u; if (num) { txt(num, nz, hot(tone), cx, H * 0.83, { w: 800, a: cl(l / 0.2) }); txt(lab, F1(lab, 7.5, 60), ink(tone), cx, H * 0.83 + nz * 0.72, { w: 800, a: cl(l / 0.2) }); } else { const lz = F1(lab, 12, 80); txt(lab, lz, hot(tone), cx, H * 0.86, { w: 800, a: cl(e * 2) }); } }) });
      const shelf = { id: 'shelf', d: 1.15, tone: 'y', f: (l) => cam(l, 1.15, () => { paint('y'); const cx = CX(); FAM.forEach(([, id], i) => { const im = pose(id), k = back(K(l, i * 0.05, 0.3)); if (!ok(im) || k <= 0) return; x.save(); x.translate(cx + (i % 2 ? 1 : -1) * 22 * u, H * (0.2 + Math.floor(i / 2) * 0.205)); x.scale(k, k); cover(im, 0, 0, 62 * u, 62 * u); x.restore(); }); }) };
      const deira = { id: 'deira', d: 1.5, tone: 'g', f: (l) => cam(l, 1.5, () => { paint('g'); const a = UP(T('In stock')), b = UP(T('in Deira.')), cx = CX(), za = F1(a, 30, 90), zb = F1(b, 30, 90); rows(b, 26 * u, Y, 0.07, l, H * 0.5, 0.3, false); head(a, za, WHT, cx, H * 0.5 - za * 0.56, l, { dur: 0.3 }); head(b, zb, Y, cx, H * 0.5 + zb * 0.56, l - 0.2, { dur: 0.3 }); }) };
      const lock = (d) => ({ id: 'final', d, tone: 'g', f: (l, t) => finalLock(l + 0.45, t, T('Shop now')) });
      // the rig: four promises, each one ticked and filled like the test beside the phone
      const proofs = { id: 'proofs', d: 3.3, tone: 'g', f: (l) => { paint('g'); const R = ['Tested before it ships', 'Warranty on every grade', 'Price quoted before you pay', 'Packed by hand in Deira'], n = R.length, h = H / n, D = DR(); R.forEach((r, i) => { const t0 = 0.12 + i * 0.55, e = eo5(K(l, i * 0.08, 0.4)), f = eio(K(l, t0 + 0.15, 0.42)), y = i * h; x.save(); x.translate((i % 2 ? 1 : -1) * (1 - e) * W * 1.1, 0); x.fillStyle = i % 2 ? '#2F3134' : '#3D3E3F'; x.fillRect(-2, y, W + 4, h + 1);
          x.save(); x.beginPath(); x.rect(D > 0 ? -2 : W - (W + 4) * f, y, (W + 4) * f, h + 1); x.clip(); const g = x.createLinearGradient(0, y, 0, y + h); g.addColorStop(0, i % 2 ? '#FFFFFF' : '#FFD052'); g.addColorStop(1, i % 2 ? '#E9EBEE' : '#F0B020'); x.fillStyle = g; x.fillRect(-2, y, W + 4, h + 1); x.restore();
          const w = T(r).split(/\s+/), L = []; let ln = ''; const z = 9.4 * u; w.forEach((q) => { const c = ln ? ln + ' ' + q : q; if (width(c, z, 800) > 62 * u && ln) { L.push(ln); ln = q; } else ln = c; }); L.push(ln); const lz = Math.min.apply(null, L.map((q) => fitSize(q, z, 62 * u, 800))), X = D > 0 ? 31 * u : W - 31 * u, on = f > 0.45; L.forEach((q, j) => txt(q, lz, on ? G : WHT, X, y + h / 2 + (j - (L.length - 1) / 2) * lz * 1.08, { al: D > 0 ? 'left' : 'right', w: 800 }));
          const px = D > 0 ? 17 * u : W - 17 * u, py = y + h / 2, rr0 = 8.6 * u, c = eo3(K(l, t0 + 0.32, 0.22)); x.beginPath(); x.arc(px, py, rr0, 0, 6.283); x.fillStyle = on ? G : 'rgba(255,255,255,.14)'; x.fill(); if (c > 0) { x.strokeStyle = Y; x.lineWidth = 2.6 * u; x.lineCap = 'round'; x.lineJoin = 'round'; const A = [px - 3.7 * u, py + 0.3 * u], B = [px - 1 * u, py + 3.2 * u], C = [px + 4 * u, py - 3 * u], c1 = cl(c / 0.35), c2 = cl((c - 0.35) / 0.65); x.beginPath(); x.moveTo(A[0], A[1]); x.lineTo(lerp(A[0], B[0], c1), lerp(A[1], B[1], c1)); if (c2 > 0) x.lineTo(lerp(B[0], C[0], c2), lerp(B[1], C[1], c2)); x.stroke(); } x.restore(); }); } };
      const since = { id: 'since', d: 1.9, tone: 'y', f: (l) => cam(l, 1.9, () => { paint('y'); const now = new Date().getFullYear(), k = eio(K(l, 0.25, 1.0)), v = Math.round(lerp(2003, now, k)), cx = CX(), z = F1('2003', 44, 92); for (let r = -4; r <= 4; r++) { if (!r) continue; const q = v + r; if (q < 2003 || q > now) continue; txt(String(q), z, WHT, cx, H * 0.5 + r * z * 1.02 - ((k * (now - 2003)) % 1) * 0, { w: 800, a: 0.26 }); } txt(String(v), z, G, cx, H * 0.5, { w: 800 });
        const s = UP(T('Trusted since 2003')), sz = F1(s, 9, 84), kb = eo5(K(l, 0.9, 0.35)); x.save(); x.fillStyle = G; x.fillRect(DR() > 0 ? -W * (1 - kb) : W * (1 - kb), H * 0.5 + z * 0.56, W, 20 * u); x.restore(); if (kb > 0) txt(s, sz, Y, cx - (1 - kb) * W * DR(), H * 0.5 + z * 0.56 + 10.4 * u, { w: 800 }); }) };
      const pick = (id) => IPAD.find((q) => q.id === id);
      const list = REEL === 'rig' ? [word('Trusted.', 'g', 0.8, 'side'), word('Tested.', 'y', 0.8, 'tank'), word('Honest.', 'w', 0.8, 'zoom'), proofs, pick('grades'), since, lock(3.4)] : [['g', 0.5, 'zoom'], ['y', 0.45, 'side'], ['w', 0.45, 'zoom'], ['g', 0.85, 'split']].map((q, i) => word('Take any phone apart.', q[0], q[1], q[2], i)).concat(FAM.map(fam), [shelf, deira, lock(3.4)]);
      list.forEach((q) => S.push(q)); FAM.forEach((q) => pose(q[1])); }
    // the phone's status bar (the teardown's phone only), in the ink of the scene under it
    const status = (tone) => { if (REEL !== 'td') return; const d = new Date(), c = tone === 'g' ? '#FFFFFF' : G, m = 19 * u, y = 8.2 * u; txt(String(d.getHours()).padStart(2, '0') + ':' + String(d.getMinutes()).padStart(2, '0'), 3.6 * u, c, m, y, { al: 'left', w: 600, ff: F.in, d: 'ltr' }); x.fillStyle = c; for (let j = 0; j < 4; j++) x.fillRect(W - m - 11.5 * u + j * 1.3 * u, y + 1.1 * u - (j + 1) * 0.55 * u, 0.85 * u, (j + 1) * 0.55 * u); x.save(); x.globalAlpha = 0.45; rr(W - m - 5.4 * u, y - 1.3 * u, 5.2 * u, 2.6 * u, 0.8 * u); x.fill(); x.restore(); rr(W - m - 5.4 * u, y - 1.3 * u, 4 * u, 2.6 * u, 0.8 * u); x.fill(); };

    // ---------- timeline: hard cuts on a blade ----------
    const TR = 0.36, NOCUT = { bcount: 1, shatter: 1, final: 1 }; let TOT = 0, warmed = false; S.forEach((s) => { s.t0 = TOT; TOT += s.d; });
    const sceneAt = (t) => { let i = 0; while (i < S.length - 1 && t >= S[i].t0 + S[i].d) i++; return i; };
    const run = (s, l, t) => { x.save(); try { s.f(l, t); } finally { x.restore(); } };
    // the Shop pictures are fetched a few seconds in (they are not needed before the search scene)
    const warm = () => { if (warmed) return; warmed = true; shots(); PARTS.forEach(pose); };
    function draw(t) {
      t = ((t % TOT) + TOT) % TOT; const i = sceneAt(t), s = S[i], l = t - s.t0, prev = i > 0 ? S[i - 1] : null; if (REEL === 'ipad' && t > 4) warm();
      x = main; x.setTransform(1, 0, 0, 1, 0, 0); x.globalAlpha = 1; x.clearRect(0, 0, W, H);
      if (s.id === 'shatter') paneFor();
      if (prev && !NOCUT[s.id] && l < TR) { // two blades cross the frame; the new scene is already standing behind the last one
        const D = DR(), at = (q) => { const k = eio(cl(q)); return D > 0 ? lerp(W * 1.08 + SL * H, -W * 0.72, k) : lerp(-W * 0.08, W * 1.72 + SL * H, k); }, bw = 34 * u * D, E = at(l / TR);
        run(prev, prev.d + l, t); const A = (prev.tone || 0) % 2;
        x.save(); slant(E + bw * 1.6, D); x.clip(); run(s, l * 0.4, t); x.restore();
        [[E, E + bw, i % 2 ? Y : '#3D3E3F'], [E + bw, E + bw * 1.62, i % 2 ? '#26282B' : Y]].forEach(([a, b, c]) => { x.fillStyle = c; x.beginPath(); x.moveTo(a, 0); x.lineTo(b, 0); x.lineTo(b - SL * H, H); x.lineTo(a - SL * H, H); x.closePath(); x.fill(); });
      } else run(s, prev && !NOCUT[s.id] ? l - TR * 0.6 : l, t);
      if (i === S.length - 1) { const k = sm(s.d - 0.35, s.d, l); if (k > 0) { x.globalAlpha = k; paint('g'); x.globalAlpha = 1; } }
      status(l < TR * 0.5 && prev ? prev.tone : s.tone); grain();
    }
    return { draw, warm, hold: () => {}, dur: TOT, logoT: S[S.length - 1].t0 + 0.1, setLib: () => {}, closeStart: 0, closeLen: S[0].d, scenes: S.map((s) => ({ id: s.id, t0: s.t0, d: s.d })) };
  }
  window.SEIpadAd = { create };
  // the teardown's phone (reel 'td') and the rig's phone (reel 'rig')
  window.SETdAd = { create: (cv, o) => create(cv, Object.assign({}, o, { reel: (o && o.reel) || 'td' })) };
})();
