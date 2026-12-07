/* The hero iPad's advertisement, storyboard v3 (owner IP pp. 1-4, Dec 2026).
 *
 * One canvas, yellow / graphite / white only. Every scene crossfades smoothly into the next (no diagonal bands, no flashes).
 * Backgrounds are a field of softly glowing circles that fade out toward the middle. Type is proportional: one size for the
 * slogan words, one size for brand logos, one caption style for the real Shop footage.
 *
 *   1  logo        traces draw in from the corners, the logo fades up, SAM ELECTRONICS rises letter by letter
 *   2  slogan      QUALITY. / WARRANTY. / PRICE. / RETAIL & WHOLESALE. (each its own entrance, one type size)
 *   3  brands      eight brands, one at a time, each with its own reveal and a hairline in the brand's colour; then the live count
 *   4  the shop    REAL desktop recordings of the Shop (shop-desktop.mp4, with the pointer): search, compare, cart
 *   5  grades      the real Shop tag colours, read from the Shop's own stylesheet
 *   6  makers      lanes of the real maker tags
 *   7  trade       the same Shop screen as everyone sees it and as an approved trade account sees it, side by side
 *   8  Samsoom     faded multilingual backdrop, same-colour bubbles on different sides, he looks at each one
 *   9  ending      a statement, the yellow flood, the glass breaks, the final lockup with a refined Open the shop
 *
 * API (unchanged): window.SEIpadAd.create(canvas, { video, logo }) -> { draw(t), dur, logoT, closeStart, closeLen }
 */
(function () {
  const Y = '#F7C032', G = '#26282B', WHITE = '#F4F2EE';
  const cl = (v) => (v < 0 ? 0 : v > 1 ? 1 : v), K = (t, a, d) => cl((t - a) / d), lerp = (a, b, k) => a + (b - a) * k;
  const sm = (a, b, v) => { const k = cl((v - a) / (b - a)); return k * k * (3 - 2 * k); };
  const eo3 = (k) => 1 - Math.pow(1 - cl(k), 3), eo5 = (k) => 1 - Math.pow(1 - cl(k), 5);
  const eio = (k) => { k = cl(k); return k < 0.5 ? 4 * k * k * k : 1 - Math.pow(-2 * k + 2, 3) / 2; };
  const back = (k) => { k = cl(k); const c1 = 1.5, c3 = c1 + 1; return 1 + c3 * Math.pow(k - 1, 3) + c1 * Math.pow(k - 1, 2); };
  const hash = (n) => { const s = Math.sin(n * 127.1 + 311.7) * 43758.5453; return s - Math.floor(s); };
  const F = { sg: '"Space Grotesk","IBM Plex Sans Arabic","Noto Sans",sans-serif', jb: '"JetBrains Mono","IBM Plex Sans Arabic",monospace' };
  const RTL = () => /^(ar|fa|ur)/.test(document.documentElement.lang || '');
  const T = (s) => (window.seI18n && window.seI18n.t ? window.seI18n.t(s) : s);
  const UP = (s) => { try { return s.toLocaleUpperCase(document.documentElement.lang || 'en'); } catch (e) { return s.toUpperCase(); } };
  const JOINED = /[֐-ࣿऀ-෿฀-໿ሀ-፿぀-ヿ一-鿿가-힯]/;
  const units = (s) => (JOINED.test(s) ? s.split(/(\s+)/).filter((p) => p.trim()) : Array.from(s));
  const BR = ['apple', 'samsung', 'xiaomi', 'huawei', 'google', 'oppo', 'honor', 'vivo', 'redmi', 'poco', 'oneplus', 'realme', 'infinix', 'tecno', 'nokia'];
  const BRC = { apple: '#A6ABB2', samsung: '#1428A0', xiaomi: '#FF6900', huawei: '#CF0A2C', google: '#4285F4', oppo: '#1D9B56', honor: '#0A8CE9', vivo: '#415FFF' };
  const SHOW = ['apple', 'samsung', 'xiaomi', 'huawei', 'google', 'oppo', 'honor', 'vivo'];
  const GRADES = [['OR', 'Original'], ['OL', 'OLED Soft'], ['OB', 'OLED Big'], ['IN', 'Incell'], ['AQ', 'AAA']];
  const MAKERS = [['sp', 'Service Pack'], ['oem', 'OEM'], ['ro', 'Repaired OLED'], ['gx', 'GX'], ['zy', 'ZY'], ['yk', 'YK'], ['tw', 'Taiwan']];
  // clip layout inside shop-desktop.mp4 (1280x800): retail recording 0-15.2 s, trade-account recording 15.2-30.4 s
  const CLIP = { w: 1280, h: 800, trade: 15.2, cx: 100, cw: 1080 };

  function create(cv, opts) {
    const main = cv.getContext('2d'); let x = main;
    const W = cv.width, H = cv.height, u = W / 100, VID = opts && opts.video;
    const img = (src) => { const im = new Image(); im.decoding = 'async'; im.src = src; return im; };
    const ok = (im) => im && im.complete && im.naturalWidth;
    const logo = img((opts && opts.logo) || '/assets/se-logo-512.webp');
    const brands = {}; BR.forEach((b) => { brands[b] = img('/assets/brands/' + b + '.svg'); });
    const mk = (w, h) => { const c = document.createElement('canvas'); c.width = w; c.height = h; return c; };
    const bufA = mk(W, H), bufB = mk(W, H), snap = mk(W, H);
    let VID2 = null;
    const vid2 = () => { if (VID2 || !VID) return VID2; VID2 = document.createElement('video'); VID2.muted = true; VID2.playsInline = true; VID2.preload = 'auto'; VID2.src = VID.currentSrc || VID.src; return VID2; };

    // ---------- live facts (read from the data the Shop reads, so they update themselves) ----------
    const facts = () => { const c = window.SE_CATALOG || {}; return { brands: (c.brands && c.brands.length) || BR.length, models: (c.models && c.models.length) || 0 }; };

    // ---------- the Shop's real tag colours (read from its own stylesheet) ----------
    const tagCache = {};
    const readVar = (cls, v, fallback) => { if (tagCache[cls + v]) return tagCache[cls + v]; const e = document.createElement('span'); e.className = cls; e.style.cssText = 'position:absolute;left:-999px;top:-999px;visibility:hidden'; document.body.appendChild(e); const r = getComputedStyle(e).getPropertyValue(v).trim() || fallback; e.remove(); return (tagCache[cls + v] = r); };
    const gradeCol = (c) => ({ c: readVar('tq q-' + c, '--qc', '#E8A200'), d: readVar('tq q-' + c, '--qd', '#FFCB3D'), i: readVar('tq q-' + c, '--qi', '#FFFFFF') });
    const makerCol = (k) => readVar('tmk k-' + k, '--kc', '#64748B');

    // ---------- drawing helpers ----------
    const rr = (X, Yy, w, h, r) => { x.beginPath(); x.moveTo(X + r, Yy); x.arcTo(X + w, Yy, X + w, Yy + h, r); x.arcTo(X + w, Yy + h, X, Yy + h, r); x.arcTo(X, Yy + h, X, Yy, r); x.arcTo(X, Yy, X + w, Yy, r); x.closePath(); };
    const glow = (cx, cy, r, rgb, a) => { const g = x.createRadialGradient(cx, cy, 0, cx, cy, r); g.addColorStop(0, 'rgba(' + rgb + ',' + a + ')'); g.addColorStop(0.5, 'rgba(' + rgb + ',' + a * 0.3 + ')'); g.addColorStop(1, 'rgba(' + rgb + ',0)'); x.fillStyle = g; x.fillRect(cx - r, cy - r, r * 2, r * 2); };
    const txt = (s, size, col, X, Yy, o) => { o = o || {}; x.save(); x.font = (o.w || 800) + ' ' + size + 'px ' + (o.mono ? F.jb : F.sg); x.fillStyle = col; x.textAlign = o.al || 'center'; x.textBaseline = o.bl || 'middle'; x.direction = RTL() ? 'rtl' : 'ltr'; if (o.track !== undefined && 'letterSpacing' in x) x.letterSpacing = o.track * size + 'px'; if (o.a !== undefined) x.globalAlpha *= o.a; x.fillText(s, X, Yy); x.restore(); };
    const width = (s, size, wt, mono) => { x.save(); x.font = (wt || 800) + ' ' + size + 'px ' + (mono ? F.jb : F.sg); const w = x.measureText(s).width; x.restore(); return w; };
    const fitSize = (s, size, maxW, wt) => { const w = width(s, size, wt); return w > maxW ? size * maxW / w : size; };
    const mono = (s, X, Yy, col, o) => txt(s, (o && o.size) || 2.9 * u, col, X, Yy, Object.assign({ mono: true, w: 600, track: 0.14 }, o || {}));
    const ctr = (v, k) => Math.round(v * eo5(k)).toLocaleString('en-US');

    // the circle field: soft glowing rings scattered across the page that fade out toward the middle
    const TONE = { g: { rgb: '247,192,50', ring: 'rgba(247,192,50,.55)', add: true }, y: { rgb: '255,255,255', ring: 'rgba(38,40,43,.38)', add: false }, w: { rgb: '247,192,50', ring: 'rgba(38,40,43,.22)', add: false } };
    const paint = (tone) => {
      if (tone === 'g') { const g = x.createRadialGradient(W * 0.5, H * 0.45, 0, W * 0.5, H * 0.5, H * 0.78); g.addColorStop(0, '#3A3D41'); g.addColorStop(0.65, '#26282B'); g.addColorStop(1, '#1B1C1F'); x.fillStyle = g; }
      else if (tone === 'y') { const g = x.createLinearGradient(0, 0, W, H); g.addColorStop(0, '#FFD966'); g.addColorStop(0.55, Y); g.addColorStop(1, '#EDB52C'); x.fillStyle = g; }
      else { const g = x.createLinearGradient(0, 0, 0, H); g.addColorStop(0, '#FFFFFF'); g.addColorStop(1, '#ECE8DF'); x.fillStyle = g; }
      x.fillRect(0, 0, W, H);
    };
    const field = (tone, t, seed, amt) => {
      paint(tone); const tn = TONE[tone], A = amt === undefined ? 1 : amt;
      x.save(); if (tn.add) x.globalCompositeOperation = 'lighter';
      for (let i = 0; i < 28; i++) {
        const px = hash(seed + i) * W, py = hash(seed + i * 2.3) * H, r = (1.4 + hash(seed + i * 5) * 5.2) * u;
        const m = sm(0.16, 0.62, Math.hypot((px - W / 2) / W, (py - H / 2) / H)); if (m <= 0.01) continue;
        const pulse = 0.5 + 0.5 * Math.sin(t * (0.5 + hash(seed + i * 7) * 0.8) + hash(seed + i * 11) * 6.283);
        const dx = Math.sin(t * 0.18 + i) * 0.8 * u, dy = Math.cos(t * 0.15 + i * 1.7) * 0.8 * u;
        glow(px + dx, py + dy, r * 3.4, tn.rgb, (tone === 'g' ? 0.2 : 0.3) * m * (0.35 + 0.65 * pulse) * A);
        x.strokeStyle = tn.ring; x.globalAlpha = m * (0.45 + 0.4 * pulse) * A; x.lineWidth = 0.22 * u; x.beginPath(); x.arc(px + dx, py + dy, r, 0, 6.283); x.stroke(); x.globalAlpha = 1;
      }
      x.restore();
      const v = x.createRadialGradient(W / 2, H / 2, H * 0.4, W / 2, H / 2, H * 0.85); v.addColorStop(0, 'rgba(0,0,0,0)'); v.addColorStop(1, 'rgba(0,0,0,' + (tone === 'g' ? 0.35 : 0.1) + ')'); x.fillStyle = v; x.fillRect(0, 0, W, H);
    };
    // a logo/wordmark tinted once per colour
    const tints = {};
    const tinted = (name, col) => { const k = name + col; if (tints[k]) return tints[k]; const im = brands[name]; if (!ok(im)) return null; const w = 360, h = Math.max(8, Math.round(w * (im.naturalHeight || 100) / (im.naturalWidth || 300))), c = mk(w, h), g = c.getContext('2d'); g.drawImage(im, 0, 0, w, h); g.globalCompositeOperation = 'source-in'; g.fillStyle = col; g.fillRect(0, 0, w, h); return (tints[k] = c); };
    const logoAt = (cx, cy, s, a) => { if (!ok(logo)) return; x.save(); x.globalAlpha *= cl(a === undefined ? 1 : a); x.drawImage(logo, cx - s / 2, cy - s / 2, s, s); x.restore(); };
    // one point along a polyline
    const polyLen = (p) => { let L = 0; for (let i = 1; i < p.length; i++) L += Math.hypot(p[i][0] - p[i - 1][0], p[i][1] - p[i - 1][1]); return L; };
    const pointAt = (p, d) => { for (let i = 1; i < p.length; i++) { const s = Math.hypot(p[i][0] - p[i - 1][0], p[i][1] - p[i - 1][1]); if (d <= s) { const k = d / s; return [lerp(p[i - 1][0], p[i][0], k), lerp(p[i - 1][1], p[i][1], k)]; } d -= s; } return p[p.length - 1]; };
    // an energy trace: a faint copper path with a soft light running along it (yellow on graphite, graphite on yellow)
    const trace = (p, k, col, head) => {
      const L = polyLen(p), d = L * cl(k); x.save(); x.lineCap = 'round'; x.lineJoin = 'round';
      x.strokeStyle = col; x.globalAlpha = 0.18; x.lineWidth = 0.4 * u; x.beginPath(); p.forEach((q, i) => (i ? x.lineTo(q[0], q[1]) : x.moveTo(q[0], q[1]))); x.stroke();
      x.globalAlpha = 1;
      for (let j = 0; j < 3; j++) { const len = L * (0.34 - j * 0.09); x.setLineDash([Math.min(len, d), L * 4]); x.lineDashOffset = -Math.max(0, d - len); x.strokeStyle = col; x.globalAlpha = 0.22 + j * 0.28; x.lineWidth = (0.9 - j * 0.2) * u * 0.6; x.shadowColor = col; x.shadowBlur = 1.8 * u; x.beginPath(); p.forEach((q, i) => (i ? x.lineTo(q[0], q[1]) : x.moveTo(q[0], q[1]))); x.stroke(); }
      x.setLineDash([]); x.restore();
      if (head !== false && k > 0 && k < 1) { const q = pointAt(p, d); glow(q[0], q[1], 3.4 * u, col === Y ? '247,192,50' : '38,40,43', 0.85); }
    };
    // lettering: per letter for Latin scripts, per word for joined scripts. Each letter rises out of a mask.
    const rise = (s, size, col, cx, cy, k0, per, dur, wt, track) => {
      const us = units(s), sp = (track || 0) * size; x.save(); x.font = (wt || 800) + ' ' + size + 'px ' + F.sg; const ws = us.map((q) => x.measureText(q).width + sp), tot = ws.reduce((a, b) => a + b, 0); x.restore();
      let px = cx - tot / 2; us.forEach((q, i) => { const k = eo5(cl((k0 - i * per) / dur)); if (k > 0) { x.save(); x.beginPath(); x.rect(px - size, cy - size * 0.9, ws[i] + size * 2, size * 1.8); x.clip(); txt(q, size, col, px + ws[i] / 2 - sp / 2, cy + (1 - k) * size * 0.95, { a: cl(k * 2) }); x.restore(); } px += ws[i]; });
    };
    // a caption block (eyebrow, title, line) with a smooth fade and reading time
    const caption = (l, eyebrow, title, sub, y0) => {
      const a = sm(0, 0.55, l), yy = y0 + (1 - a) * 2 * u, sz = fitSize(title, 6.4 * u, 86 * u, 800); x.save(); x.globalAlpha = a;
      mono(eyebrow, W / 2, yy, Y, { size: 2.9 * u });
      txt(title, sz, '#FFFFFF', W / 2, yy + 8 * u, { w: 800 });
      if (sub) txt(sub, fitSize(sub, 3.6 * u, 84 * u, 500), 'rgba(244,242,238,.82)', W / 2, yy + 16.5 * u, { w: 500 });
      x.restore();
    };
    // the Shop recording, framed full width with a safe margin and a smooth graphite shade that carries the caption
    const tracked = { a: 0, b: 0 }; let held = false;
    const seek = (v, want, key) => {
      if (!v || v.readyState < 1) return false;
      if (v.playbackRate !== 1) v.playbackRate = 1;
      if (!v.seeking && Math.abs(v.currentTime - want) > 0.45) v.currentTime = want;
      if (held) { if (!v.paused) v.pause(); } else if (v.paused) v.play().catch(() => {});
      tracked[key] = want; return v.readyState >= 2;
    };
    const vdraw = (v, sx, sy, sw, sh, X, Yy, w, h, ready) => { if (ready) x.drawImage(v, sx, sy, sw, sh, X, Yy, w, h); else { x.fillStyle = '#2E3033'; x.fillRect(X, Yy, w, h); } };
    const frame = (X, Yy, w, h, r, draw) => {
      x.save(); x.shadowColor = 'rgba(0,0,0,.5)'; x.shadowBlur = 5 * u; x.shadowOffsetY = 1.6 * u; x.fillStyle = '#16171A'; rr(X - 0.5 * u, Yy - 0.5 * u, w + u, h + u, r + 0.5 * u); x.fill(); x.restore();
      x.save(); rr(X, Yy, w, h, r); x.clip(); draw(); x.restore();
      x.save(); x.strokeStyle = 'rgba(247,192,50,.45)'; x.lineWidth = 0.28 * u; rr(X, Yy, w, h, r); x.stroke(); x.restore();
    };
    const shade = (y0, y1, a) => { const g = x.createLinearGradient(0, y0, 0, y1); g.addColorStop(0, 'rgba(38,40,43,0)'); g.addColorStop(0.6, 'rgba(38,40,43,' + a * 0.9 + ')'); g.addColorStop(1, 'rgba(30,31,33,' + a + ')'); x.fillStyle = g; x.fillRect(0, y0, W, y1 - y0); };
    const shopScene = (l, t, d, seg, eyebrow, titles, step) => {
      field('g', t, 31, 0.85);
      const fx = 4 * u, fw = 92 * u, fh = fw * CLIP.h / CLIP.cw, fy = 11 * u, en = eo5(K(l, 0, 0.8)), rdy = seek(VID, seg + l, 'a');
      x.save(); x.globalAlpha = cl(en * 1.4); x.translate(0, (1 - en) * 5 * u);
      frame(fx, fy, fw, fh, 1.8 * u, () => vdraw(VID, CLIP.cx, 0, CLIP.cw, CLIP.h, fx, fy, fw, fh, rdy));
      shade(fy + fh * 0.86, fy + fh + 11 * u, 0.96); x.restore();
      const n = titles.length, idx = Math.min(n - 1, Math.floor(l / (d / n))), ll = l - idx * (d / n);
      x.save(); x.globalAlpha = sm(0, 0.4, ll) * (1 - (idx < n - 1 ? sm(d / n - 0.4, d / n, ll) : 0)); caption(ll, eyebrow[idx] || eyebrow[0], titles[idx][0], titles[idx][1], fy + fh + 9 * u); x.restore();
      // where we are in the Shop: search, compare, cart
      const steps = [UP(T('Search')), UP(T('Compare')), UP(T('Add to cart'))], cur = step === undefined ? 0 : step + (n > 1 ? idx : 0), yy = fy + fh + 36 * u;
      steps.forEach((st, i) => { const cx = W * (0.2 + i * 0.3), on = i === cur; x.save(); x.globalAlpha = sm(0.6, 1.2, l); x.fillStyle = on ? Y : 'rgba(244,242,238,.3)'; x.beginPath(); x.arc(cx, yy, (on ? 1.5 : 1) * u, 0, 6.283); x.fill(); if (on) { glow(cx, yy, 5 * u, '247,192,50', 0.6); } mono(st, cx, yy + 5 * u, on ? Y : 'rgba(244,242,238,.55)', { size: 2.4 * u, w: on ? 700 : 500 }); x.restore(); });
    };

    // ---------- scene helpers: big words ----------
    const wordSize = () => Math.min(fitSize(UP(T('Warranty')) + '.', 17 * u, 86 * u, 800), fitSize(UP(T('Quality')) + '.', 17 * u, 86 * u, 800), fitSize(UP(T('Price')) + '.', 17 * u, 86 * u, 800));
    // ---------- scenes ----------
    const S = [];
    // 1 · LOGO (also the idle loop while a first visitor is choosing a language)
    S.push({ id: 'logo', d: 5.0, f: (l, t) => {
      field('g', t, 5, 1);
      const cx = W / 2, cy = H * 0.4, TL = [[0, 10 * u], [20 * u, 10 * u], [20 * u, 26 * u], [38 * u, 26 * u], [38 * u, 34 * u], [cx - 14 * u, cy - 4 * u]], TR = [[W, 24 * u], [W - 16 * u, 24 * u], [W - 16 * u, 44 * u], [W - 30 * u, 44 * u], [cx + 14 * u, cy + 2 * u]], BL = [[0, H * 0.7], [14 * u, H * 0.7], [14 * u, H * 0.56], [30 * u, H * 0.56], [cx - 14 * u, cy + 8 * u]], BR2 = [[W, H * 0.8], [W - 22 * u, H * 0.8], [W - 22 * u, H * 0.62], [W - 34 * u, H * 0.62], [cx + 12 * u, cy + 10 * u]];
      [TL, TR, BL, BR2].forEach((p, i) => trace(p, eio(K(l, 0.1 + i * 0.12, 1.5)), Y));
      const k = eo5(K(l, 1.3, 1.1)); glow(cx, cy, 30 * u * (0.6 + 0.4 * k), '247,192,50', 0.4 * k);
      logoAt(cx, cy, 26 * u * (0.88 + 0.12 * k), k);
      const wm = 'SAM ELECTRONICS', sz = fitSize(wm, 9 * u, 84 * u, 800);
      rise(wm, sz, '#FFFFFF', cx, H * 0.6, l - 2.0, 0.045, 0.55, 800, 0.04);
      const ln = eio(K(l, 3.0, 0.8)); x.fillStyle = Y; x.fillRect(cx - 24 * u * ln, H * 0.6 + sz * 0.8, 48 * u * ln, 0.5 * u);
      x.save(); x.globalAlpha = sm(3.3, 4.0, l); mono(UP(T('Quality · Warranty · Price')), cx, H * 0.6 + sz * 0.8 + 6.5 * u, 'rgba(244,242,238,.9)', { size: 3 * u }); x.restore();
    } });
    // 2 · the slogan words: one size, three entrances, alternating backgrounds
    const wordScene = (key, tone, d, entrance, extra) => ({ id: 'w-' + key, d, f: (l, t) => {
      field(tone, t, 11 + key.length, 1); const s = UP(T(key)) + '.', sz = wordSize(), fg = tone === 'g' ? Y : G, cx = W / 2, cy = H * 0.46;
      entrance(s, sz, fg, cx, cy, l);
      if (extra) extra(l, cx, cy, sz, fg);
    } });
    S.push(wordScene('Quality', 'y', 1.7, (s, sz, fg, cx, cy, l) => {
      rise(s, sz, fg, cx, cy, l - 0.1, 0.055, 0.5, 800, 0); const e = eio(K(l, 0.75, 0.6)); x.fillStyle = G; x.fillRect(cx - 38 * u * e, cy + sz * 0.62, 76 * u * e, 0.9 * u);
    }));
    S.push(wordScene('Warranty', 'w', 1.7, (s, sz, fg, cx, cy, l) => {
      const e = eo5(K(l, 0.05, 0.7)); x.save(); x.beginPath(); x.rect(0, 0, W, cy); x.clip(); txt(s, sz, fg, cx - (1 - e) * W * 0.7, cy, { a: cl(e * 3) }); x.restore();
      x.save(); x.beginPath(); x.rect(0, cy, W, H); x.clip(); txt(s, sz, fg, cx + (1 - e) * W * 0.7, cy, { a: cl(e * 3) }); x.restore();
      const g = eio(K(l, 0.8, 0.6)); x.fillStyle = Y; x.fillRect(cx - 36 * u * g, cy + sz * 0.62, 72 * u * g, 1.1 * u);
      const sp = K(l, 0.7, 0.4); if (sp > 0 && sp < 1) { x.save(); x.globalAlpha = 1 - sp; x.strokeStyle = Y; x.lineWidth = 0.4 * u; x.beginPath(); x.arc(cx, cy, 6 * u + sp * 40 * u, 0, 6.283); x.stroke(); x.restore(); }
    }));
    S.push(wordScene('Price', 'g', 1.7, (s, sz, fg, cx, cy, l) => {
      const e = eo5(K(l, 0.05, 0.55)), sc = lerp(1.7, 1, e); x.save(); x.translate(cx, cy); x.scale(sc, sc); txt(s, sz, fg, 0, 0, { a: cl(e * 2.2) }); x.restore();
      const r = K(l, 0.5, 0.9); if (r > 0 && r < 1) { x.save(); x.globalAlpha = (1 - r) * 0.7; x.strokeStyle = Y; x.lineWidth = 0.5 * u; x.beginPath(); x.arc(cx, cy, 10 * u + r * 55 * u, 0, 6.283); x.stroke(); x.restore(); }
      glow(cx, cy, 36 * u, '247,192,50', 0.22 * sm(0.3, 0.9, l));
    }));
    S.push({ id: 'rw', d: 2.3, f: (l, t) => {
      field('y', t, 17, 1); const a = UP(T('Retail & wholesale')), parts = a.split(/\s*&\s*/), p1 = parts[0] || a, p2 = parts[1] || '', sz = Math.min(wordSize(), fitSize(p1, 15 * u, 86 * u, 800), p2 ? fitSize(p2, 15 * u, 86 * u, 800) : 99 * u), cx = W / 2;
      if (!p2) { rise(a, sz, G, cx, H * 0.46, l - 0.1, 0.04, 0.5, 800, 0); return; }
      const e1 = eo5(K(l, 0.05, 0.7)), e2 = eo5(K(l, 0.35, 0.7));
      x.save(); x.beginPath(); x.rect(0, 0, W, H * 0.46 + sz * 0.05); x.clip(); txt(p1, sz, G, cx - (1 - e1) * W, H * 0.4, {}); x.restore();
      x.save(); x.translate(cx, H * 0.47); x.rotate((1 - eo5(K(l, 0.3, 0.6))) * 3.14); x.scale(eo5(K(l, 0.3, 0.5)), eo5(K(l, 0.3, 0.5))); txt('&', sz * 0.7, '#FFFFFF', 0, 0, {}); x.restore();
      x.save(); x.beginPath(); x.rect(0, H * 0.505, W, H); x.clip(); txt(p2, sz, G, cx + (1 - e2) * W, H * 0.57, {}); x.restore();
      x.save(); x.globalAlpha = sm(1.1, 1.6, l); mono(T('Trade prices'), cx, H * 0.7, G, { size: 3.2 * u, w: 700 }); x.restore();
    } });
    // 3 · brands, one at a time, each with its own entrance
    const TONES = ['g', 'y', 'w'];
    SHOW.forEach((name, i) => S.push({ id: 'b-' + name, d: 1.5, f: (l, t) => {
      const tone = TONES[i % 3], fg = tone === 'g' ? '#FFFFFF' : G, cx = W / 2, cy = H * 0.46; field(tone, t, 41 + i, 1);
      const im = tinted(name, fg), bc = BRC[name] || Y; if (!im) return;
      const mw = Math.min(70 * u, 26 * u * im.width / im.height * 1.0), w = Math.min(mw, 70 * u), h = w * im.height / im.width, X = cx - w / 2, Yy = cy - h / 2, verb = i % 5, e = eo5(K(l, 0.1, 0.7));
      x.save();
      if (verb === 0) { x.beginPath(); x.rect(X - 2 * u, Yy - 1 * u, w + 4 * u, h + 2 * u); x.clip(); x.drawImage(im, X, Yy + (1 - e) * h * 1.2, w, h); }
      else if (verb === 1) { const dl = eio(K(l, 0.05, 0.5)); x.fillStyle = bc; x.fillRect(cx - w / 2, Yy + h + 3 * u, w * dl, 0.5 * u); x.globalAlpha = sm(0.45, 0.9, l); x.drawImage(im, X, Yy, w, h); }
      else if (verb === 2) { const r = K(l, 0.05, 0.8); x.save(); x.globalAlpha = (1 - r) * 0.9; x.strokeStyle = bc; x.lineWidth = 0.5 * u; x.beginPath(); x.arc(cx, cy, 8 * u + r * 50 * u, 0, 6.283); x.stroke(); x.restore(); x.globalAlpha = cl(e * 1.6); x.translate(cx, cy); x.scale(lerp(0.78, 1, e), lerp(0.78, 1, e)); x.drawImage(im, -w / 2, -h / 2, w, h); }
      else if (verb === 3) { for (let g = 4; g >= 0; g--) { const gk = eo5(K(l, 0.05 + g * 0.045, 0.7)); x.globalAlpha = (g === 0 ? 1 : 0.16) * cl(gk * 2); x.drawImage(im, X + (1 - gk) * W * 0.8 * (i % 2 ? 1 : -1), Yy, w, h); } }
      else { const sp = (1 - e) * h * 0.9; x.save(); x.beginPath(); x.rect(X - u, Yy - 1, w + 2 * u, h / 2 + 1); x.clip(); x.drawImage(im, X, Yy - sp, w, h); x.restore(); x.save(); x.beginPath(); x.rect(X - u, Yy + h / 2, w + 2 * u, h / 2 + 1); x.clip(); x.drawImage(im, X, Yy + sp, w, h); x.restore(); }
      x.restore();
      if (verb !== 1) { const dl = eio(K(l, 0.5, 0.5)); x.fillStyle = bc; x.fillRect(cx - w / 2, Yy + h + 3 * u, w * dl, 0.5 * u); }
      x.save(); x.globalAlpha = sm(0.2, 0.6, l); mono(String(i + 1).padStart(2, '0') + ' / ' + String(facts().brands).padStart(2, '0'), cx, H * 0.2, tone === 'g' ? Y : G, { size: 3 * u }); x.restore();
    } }));
    S.push({ id: 'bcount', d: 3.0, f: (l, t) => {
      field('y', t, 53, 1); const n = facts().brands, cx = W / 2, k = K(l, 0.1, 1.4), sz = 40 * u;
      txt(ctr(n, k), sz, G, cx, H * 0.43, { w: 800 }); x.save(); x.globalAlpha = sm(0.6, 1.2, l); mono(UP(T('Brands')), cx, H * 0.43 + sz * 0.62, G, { size: 4 * u, w: 700 }); x.restore();
      const r = K(l, 1.4, 1.2); if (r > 0 && r < 1) { x.save(); x.globalAlpha = (1 - r) * 0.55; x.strokeStyle = G; x.lineWidth = 0.4 * u; x.beginPath(); x.arc(cx, H * 0.43, 20 * u + r * 50 * u, 0, 6.283); x.stroke(); x.restore(); }
    } });
    // 4 · the real Shop (retail recording)
    S.push({ id: 'shop1', d: 7.0, vid: true, f: (l, t) => shopScene(l, t, 7.0, 0.3, [UP(T('Search')) + ' · 01'], [[T('Search any part'), '']], 0) });
    S.push({ id: 'shop2', d: 7.9, vid: true, f: (l, t) => shopScene(l, t, 7.9, 7.3, [UP(T('Compare')) + ' · 02', UP(T('Add to cart')) + ' · 03'], [[T('Compare'), ''], [T('Add to cart'), '']], 1) });
    // 5 · grades: the Shop's own tag colours, stepping through one by one
    S.push({ id: 'grades', d: 6.0, f: (l, t) => {
      field('g', t, 61, 1); const cx = W / 2; mono(UP(T('Grades')), cx, 15 * u, Y, { size: 3 * u }); txt(T('Every grade.'), fitSize(T('Every grade.'), 8 * u, 86 * u, 800), '#FFFFFF', cx, 23 * u, { w: 800 });
      const cw = 66 * u, ch = 12.5 * u, gap = 4.2 * u, y0 = 40 * u, cur = Math.floor(K(l, 2.4, 3.0) * GRADES.length * 0.999);
      GRADES.forEach(([c, n], i) => {
        const co = gradeCol(c), e = back(K(l, 0.5 + i * 0.3, 0.7)); if (e <= 0) return; const side = i % 2 ? 1 : -1, X = cx - cw / 2 + (1 - eo5(K(l, 0.5 + i * 0.3, 0.6))) * side * W, Yy = y0 + i * (ch + gap), act = l > 2.4 && l < 5.6 ? (i === cur ? 1 : 0.5) : 1, sc = 1 + (i === cur && l > 2.4 && l < 5.6 ? 0.06 : 0);
        x.save(); x.globalAlpha = act; x.translate(cx, Yy + ch / 2); x.scale(sc, sc); x.translate(-cx, -(Yy + ch / 2));
        if (i === cur && l > 2.4 && l < 5.6) glow(X + cw / 2, Yy + ch / 2, 40 * u, '247,192,50', 0.3);
        const g = x.createLinearGradient(X, Yy, X + cw, Yy + ch); g.addColorStop(0, co.d); g.addColorStop(0.6, co.c); x.fillStyle = g; x.beginPath(); x.moveTo(X + 2 * u, Yy); x.lineTo(X + cw - 4 * u, Yy); x.lineTo(X + cw, Yy + 4 * u); x.lineTo(X + cw, Yy + ch); x.lineTo(X + 2 * u, Yy + ch); x.arcTo(X, Yy + ch, X, Yy + ch - 2 * u, 2 * u); x.lineTo(X, Yy + 2 * u); x.arcTo(X, Yy, X + 2 * u, Yy, 2 * u); x.closePath(); x.fill();
        x.fillStyle = co.i; x.save(); x.translate(X + 7 * u, Yy + ch / 2); x.rotate(0.785); x.fillRect(-1.1 * u, -1.1 * u, 2.2 * u, 2.2 * u); x.restore(); txt(UP(T(n)), 5.2 * u, co.i, X + 11.5 * u, Yy + ch / 2 + 0.2 * u, { al: 'left', w: 800 });
        x.restore();
      });
    } });
    // 6 · makers: lanes of the real maker tags drifting in opposite directions at one shared speed
    S.push({ id: 'makers', d: 5.0, f: (l, t) => {
      field('y', t, 71, 1); const cx = W / 2; mono(UP(T('Service Pack')) + ' · OEM · GX · ZY · YK', cx, 15 * u, G, { size: 2.7 * u }); txt(T('Every maker.'), fitSize(T('Every maker.'), 8 * u, 86 * u, 800), G, cx, 23 * u, { w: 800 });
      const pw = 34 * u, ph = 11 * u, sp = 9 * u;
      for (let ln = 0; ln < 4; ln++) {
        const y = (42 + ln * 17) * u, dir = ln % 2 ? 1 : -1, e = eo5(K(l, 0.3 + ln * 0.2, 0.8)), off = ((l * sp * dir) % (pw * MAKERS.length) + pw * MAKERS.length) % (pw * MAKERS.length);
        x.save(); x.globalAlpha = e;
        for (let k = -1; k < MAKERS.length + 1; k++) {
          const idx = ((k + ln * 2) % MAKERS.length + MAKERS.length) % MAKERS.length, X = k * pw - off + (1 - e) * dir * W * 0.4, c = makerCol(MAKERS[idx][0]);
          x.save(); x.shadowColor = 'rgba(0,0,0,.18)'; x.shadowBlur = 1.6 * u; x.shadowOffsetY = 0.5 * u; x.fillStyle = '#FFFFFF'; rr(X, y - ph / 2, pw - 3 * u, ph, ph / 2); x.fill(); x.restore();
          x.strokeStyle = c; x.globalAlpha = e * 0.7; x.lineWidth = 0.35 * u; rr(X, y - ph / 2, pw - 3 * u, ph, ph / 2); x.stroke(); x.globalAlpha = e;
          x.save(); x.shadowColor = c; x.shadowBlur = 1.4 * u; x.fillStyle = c; x.beginPath(); x.arc(X + 4.2 * u, y, 1.4 * u, 0, 6.283); x.fill(); x.restore();
          txt(T(MAKERS[idx][1]), fitSize(T(MAKERS[idx][1]), 4.3 * u, pw - 12 * u, 700), c, X + 7.4 * u, y + 0.2 * u, { al: 'left', w: 700 });
        }
        x.restore();
      }
    } });
    // 7 · the same Shop screen for everyone and for an approved trade account
    S.push({ id: 'trade', d: 7.0, vid: true, f: (l, t) => {
      field('g', t, 81, 0.8); const cx = W / 2, v2 = vid2(), pw = 45 * u, ph = 80 * u, Y0 = 25 * u;
      const A = 8.2 + l * 0.8, rdA = seek(VID, A, 'a'), rdB = v2 ? seek(v2, CLIP.trade + A, 'b') : false; // the same moment in both recordings
      mono(UP(T('Retail & wholesale')), cx, 9 * u, Y, { size: 2.9 * u }); x.save(); x.globalAlpha = sm(0, 0.5, l); txt(T('Trade prices.'), fitSize(T('Trade prices.'), 7.4 * u, 86 * u, 800), '#FFFFFF', cx, 16.5 * u, { w: 800 }); x.restore();
      const crop = [300, 150, 340, 610];
      const panel = (X, v, rd, label, hot, k0) => {
        const a = eo5(K(l, k0, 0.7)); x.save(); x.globalAlpha = cl(a * 1.3); x.translate(0, (1 - a) * 5 * u);
        frame(X, Y0, pw, ph, 1.8 * u, () => vdraw(v, crop[0], crop[1], crop[2], crop[3], X, Y0, pw, ph, rd));
        if (hot) { x.save(); x.strokeStyle = Y; x.lineWidth = 0.7 * u; x.shadowColor = Y; x.shadowBlur = 2.4 * u * (0.6 + 0.4 * Math.sin(l * 4)); rr(X, Y0, pw, ph, 1.8 * u); x.stroke(); x.restore(); }
        const cw = width(label, 3.2 * u, 800) + 7 * u; x.fillStyle = hot ? Y : G; rr(X + 2.5 * u, Y0 + 2.5 * u, cw, 6.4 * u, 3.2 * u); x.fill(); txt(label, 3.2 * u, hot ? G : '#FFFFFF', X + 2.5 * u + cw / 2, Y0 + 5.8 * u, { w: 800 });
        x.restore();
      };
      panel(4 * u, VID, rdA, UP(T('Everyone')), false, 0.1); panel(51 * u, v2, rdB, UP(T('Trade')), true, 0.5);
      const ba = sm(1.4, 2.0, l); x.save(); x.globalAlpha = ba; x.translate(0, (1 - ba) * 2 * u); const bl = UP(T('Trade')) + '  ✓', bw = width(bl, 4 * u, 800) + 12 * u; x.fillStyle = Y; rr(cx - bw / 2, 116 * u, bw, 9.5 * u, 4.75 * u); x.fill(); txt(bl, 4 * u, G, cx, 121 * u, { w: 800 }); x.restore();
    } });
    // 8 · Samsoom speaks every language
    const LANGS = [['سام للإلكترونيات', 'rtl'], ['SAM ELECTRONICS', ''], ['山姆电子', ''], ['सैम इलेक्ट्रॉनिक्स', ''], ['САМ ЭЛЕКТРОНИКС', ''], ['ሳም ኤሌክትሮኒክስ', '']];
    const BUB = [['أهلاً! أنا سمسوم', -1, 0.25], ['¡Hola! Soy Samsoom', 1, 0.33], ['你好!我是 Samsoom', -1, 0.41], ['नमस्ते! मैं Samsoom हूँ', 1, 0.79], ['Привет! Я Samsoom', -1, 0.855], ['Bonjour ! Moi, c’est Samsoom', 1, 0.41]];
    const samoom = (cx, cy, h, t, look, emote) => {
      const w = h * 0.5, bob = Math.sin(t * 2.2) * 0.8 * u; x.save(); x.translate(cx, cy + bob); x.rotate(Math.sin(t * 1.4) * 0.03);
      x.save(); x.fillStyle = 'rgba(0,0,0,.35)'; x.beginPath(); x.ellipse(0, h * 0.56 - bob, w * 0.55, h * 0.04, 0, 0, 6.283); x.fill(); x.restore();
      // antenna and light
      x.strokeStyle = '#3D3E3F'; x.lineWidth = w * 0.03; x.beginPath(); x.moveTo(0, -h / 2); x.lineTo(0, -h / 2 - h * 0.1); x.stroke(); glow(0, -h / 2 - h * 0.11, w * 0.5, '255,219,110', 0.9); x.fillStyle = '#FFE08A'; x.beginPath(); x.arc(0, -h / 2 - h * 0.11, w * 0.055, 0, 6.283); x.fill();
      // tiny cable arms, relaxed (nothing in the hands)
      x.strokeStyle = '#3D3E3F'; x.lineWidth = w * 0.045; x.lineCap = 'round'; [-1, 1].forEach((s) => { const sw = Math.sin(t * 1.6 + s) * w * 0.03; x.beginPath(); x.moveTo(s * w * 0.5, h * 0.12); x.quadraticCurveTo(s * w * 0.78, h * 0.18 + sw, s * w * 0.7, h * 0.34 + sw); x.stroke(); x.fillStyle = '#2E3033'; x.beginPath(); x.arc(s * w * 0.7, h * 0.355 + sw, w * 0.06, 0, 6.283); x.fill(); });
      // body, frame and yellow screen
      x.fillStyle = '#2B2D30'; rr(-w / 2, -h / 2, w, h, w * 0.2); x.fill();
      const g = x.createLinearGradient(0, -h / 2, 0, h / 2); g.addColorStop(0, '#FFE08A'); g.addColorStop(0.5, Y); g.addColorStop(1, '#E9AE22'); x.fillStyle = g; rr(-w * 0.45, -h * 0.46, w * 0.9, h * 0.92, w * 0.16); x.fill();
      x.fillStyle = '#26282B'; rr(-w * 0.16, -h * 0.435, w * 0.32, h * 0.03, h * 0.015); x.fill();
      // face: eyes follow the look direction, an emote changes them
      const ey = -h * 0.08, ex = w * 0.17, lx = look * w * 0.045, blink = (t % 3.4) > 3.28;
      [-1, 1].forEach((s) => {
        if (emote === 'happy') { x.strokeStyle = '#26282B'; x.lineWidth = w * 0.045; x.lineCap = 'round'; x.beginPath(); x.arc(s * ex + lx, ey + w * 0.03, w * 0.07, Math.PI * 1.1, Math.PI * 1.9); x.stroke(); }
        else if (emote === 'wink' && s > 0) { x.strokeStyle = '#26282B'; x.lineWidth = w * 0.045; x.lineCap = 'round'; x.beginPath(); x.moveTo(s * ex - w * 0.06 + lx, ey); x.lineTo(s * ex + w * 0.06 + lx, ey); x.stroke(); }
        else { x.fillStyle = '#18191B'; x.beginPath(); x.ellipse(s * ex + lx, ey, w * 0.075, w * 0.1 * (blink ? 0.1 : 1), 0, 0, 6.283); x.fill(); if (!blink) { x.fillStyle = '#FFFFFF'; x.beginPath(); x.arc(s * ex + lx + w * 0.025, ey - w * 0.04, w * 0.026, 0, 6.283); x.fill(); } }
      });
      x.fillStyle = 'rgba(240,120,90,.35)'; [-1, 1].forEach((s) => { x.beginPath(); x.ellipse(s * w * 0.27, ey + h * 0.07, w * 0.07, w * 0.04, 0, 0, 6.283); x.fill(); });
      x.strokeStyle = '#26282B'; x.lineWidth = w * 0.04; x.lineCap = 'round'; x.beginPath(); x.arc(lx * 0.5, ey + h * 0.06, w * (emote === 'happy' ? 0.16 : 0.1), 0.2, Math.PI - 0.2); x.stroke();
      x.restore();
    };
    S.push({ id: 'samsoom', d: 8.5, f: (l, t) => {
      field('g', t, 91, 0.9); const cx = W / 2;
      // faded multilingual lettering drifting behind everything
      x.save(); LANGS.forEach(([s], i) => { const dir = i % 2 ? 1 : -1, y = (22 + i * 20) * u, sz = fitSize(s, 9 * u, 70 * u, 800), off = Math.sin(l * 0.35 + i) * 4 * u; txt(s, sz, '#FFFFFF', cx + dir * off, y, { a: 0.07 + 0.04 * Math.sin(l + i), w: 800 }); }); x.restore();
      mono(UP(T('Ask Samsoom')), cx, 9 * u, Y, { size: 3 * u });
      const sy = H * 0.58, sh = 34 * u; let look = 0, emote = '';
      BUB.forEach(([s, side, yy], i) => {
        const t0 = 0.5 + i * 1.15, a = back(K(l, t0, 0.45)) * (1 - sm(t0 + 1.5, t0 + 1.9, l)); if (a <= 0.01) return;
        const act = l > t0 && l < t0 + 1.7; if (act) { look = side; emote = i % 3 === 0 ? 'happy' : i % 3 === 1 ? '' : 'wink'; }
        const sz = fitSize(s, 4.4 * u, 24 * u, 700), w = width(s, sz, 700) + 8 * u, h = 10.5 * u, bx = side < 0 ? 5 * u : W - 5 * u - w, by = yy * H - h / 2 - (1 - Math.min(1, a)) * 2 * u;
        x.save(); x.globalAlpha = cl(a); x.translate(bx + w / 2, by + h / 2); x.scale(0.8 + 0.2 * Math.min(1.1, a), 0.8 + 0.2 * Math.min(1.1, a)); x.translate(-(bx + w / 2), -(by + h / 2));
        x.shadowColor = 'rgba(0,0,0,.35)'; x.shadowBlur = 2 * u; x.shadowOffsetY = 0.8 * u; x.fillStyle = Y; rr(bx, by, w, h, h / 2); x.fill(); x.shadowColor = 'transparent';
        const tx = side < 0 ? bx + w * 0.72 : bx + w * 0.28; x.beginPath(); x.moveTo(tx - 1.6 * u, by + h - 0.4 * u); x.lineTo(tx + (side < 0 ? 2.6 : -2.6) * u, by + h + 2.2 * u); x.lineTo(tx + 1.6 * u, by + h - 0.4 * u); x.closePath(); x.fill();
        txt(s, sz, G, bx + w / 2, by + h / 2 + 0.2 * u, { w: 700 }); x.restore();
      });
      samoom(cx, sy, sh, t, look, emote);
      x.save(); x.globalAlpha = sm(5.2, 6.0, l); txt('24 ' + UP(T('LANGUAGES')), 5 * u, '#FFFFFF', cx, H * 0.955, { w: 800 }); x.restore();
    } });
    // 9 · the ending: a statement, the yellow flood, the glass breaks, the final lockup
    const endMsg = (l, t) => {
      field('g', t, 101, 1); const cx = W / 2, e = eio(K(l, 1.35, 0.9)), words = UP(T('Tested before it ships.')).split(' '), half = Math.ceil(words.length / 2), a = words.slice(0, half).join(' '), b = words.slice(half).join(' '), sz = Math.min(fitSize(a, 14 * u, 86 * u, 800), fitSize(b || a, 14 * u, 86 * u, 800));
      const R = e * Math.hypot(W, H) * 0.9; if (e > 0) { x.save(); x.fillStyle = Y; x.beginPath(); x.arc(cx, H * 0.5, R, 0, 6.283); x.fill(); x.restore(); }
      const fg = (yy) => (Math.hypot(0, yy - H * 0.5) < R ? G : '#FFFFFF');
      const e1 = eo5(K(l, 0.1, 0.7)), e2 = eo5(K(l, 0.3, 0.7));
      x.save(); x.beginPath(); x.rect(0, 0, W, H * 0.45); x.clip(); txt(a, sz, e > 0.5 ? G : '#FFFFFF', cx - (1 - e1) * W, H * 0.4, {}); x.restore();
      x.save(); x.beginPath(); x.rect(0, H * 0.45, W, H); x.clip(); txt(b, sz, e > 0.5 ? G : '#FFFFFF', cx + (1 - e2) * W, H * 0.55, {}); x.restore();
      x.save(); x.globalAlpha = sm(2.1, 2.7, l); mono(UP(T('Trusted since 2003')), cx, H * 0.7, G, { size: 3.4 * u, w: 700 }); x.restore();
    };
    S.push({ id: 'endmsg', d: 3.6, f: endMsg });
    const finalLock = (l, t) => {
      field('g', t, 5, 1); const cx = W / 2, cy = H * 0.37, k = eo5(K(l, 0, 0.9)); glow(cx, cy, 34 * u, '247,192,50', 0.45 * k + 0.1 * Math.sin(t * 2));
      logoAt(cx, cy, 30 * u * (0.9 + 0.1 * k), k); const wm = 'SAM ELECTRONICS', sz = fitSize(wm, 9 * u, 84 * u, 800); txt(wm, sz, '#FFFFFF', cx, H * 0.58, { a: sm(0.3, 0.9, l) });
      x.fillStyle = Y; const ln = eio(K(l, 0.5, 0.7)); x.fillRect(cx - 24 * u * ln, H * 0.58 + sz * 0.8, 48 * u * ln, 0.5 * u);
      x.save(); x.globalAlpha = sm(0.8, 1.4, l); mono(UP(T('Quality · Warranty · Price')), cx, H * 0.58 + sz * 0.8 + 6.5 * u, 'rgba(244,242,238,.9)', { size: 3 * u }); x.restore();
      // a refined button, not a billboard
      const bl = T('Open the shop') + '  →', bs = 4.2 * u, bw = width(bl, bs, 800) + 12 * u, bh = 10.5 * u, by = H * 0.8, ba = sm(1.3, 1.9, l);
      x.save(); x.globalAlpha = ba; x.translate(0, (1 - ba) * 2 * u); const pr = ((t % 2.4) / 2.4); x.save(); x.globalAlpha = ba * (1 - pr) * 0.5; x.strokeStyle = Y; x.lineWidth = 0.4 * u; rr(cx - bw / 2 - pr * 3 * u, by - bh / 2 - pr * 3 * u, bw + pr * 6 * u, bh + pr * 6 * u, (bh + pr * 6 * u) / 2); x.stroke(); x.restore();
      x.fillStyle = Y; x.shadowColor = 'rgba(247,192,50,.5)'; x.shadowBlur = 3 * u; rr(cx - bw / 2, by - bh / 2, bw, bh, bh / 2); x.fill(); x.shadowColor = 'transparent'; txt(bl, bs, G, cx, by + 0.2 * u, { w: 800 });
      mono('DUBAI · ' + T('Trusted since 2003').toUpperCase(), cx, by + 12 * u, 'rgba(244,242,238,.7)', { size: 2.6 * u });
      x.restore();
    };
    // the glass breaks: cracks run out from the impact, then the pane lets go in shards and the lockup is revealed behind
    const IX = 0.64, IY = 0.4; const crackSet = []; (function () { for (let q = 0; q < 14; q++) { const an = (q / 14) * 6.283 + hash(q) * 0.4, len = (0.45 + hash(q + 9) * 0.6) * H * 0.7, segs = [[0, 0]]; let a = an, d = 0; while (d < len) { d += (3 + hash(q * 7 + d) * 5) * u; a += (hash(q * 13 + d) - 0.5) * 0.5; segs.push([Math.cos(a) * d, Math.sin(a) * d]); } crackSet.push(segs); } })();
    const shards = []; (function () { const N = 30, per = 2 * (W + H), pts = []; for (let q = 0; q <= N; q++) { const d = (q / N) * per; let px, py; if (d < W) { px = d; py = 0; } else if (d < W + H) { px = W; py = d - W; } else if (d < 2 * W + H) { px = W - (d - W - H); py = H; } else { px = 0; py = H - (d - 2 * W - H); } pts.push([px, py]); } const ix = IX * W, iy = IY * H; for (let q = 0; q < N; q++) { const a = pts[q], b = pts[q + 1], ra = 0.34 + hash(q) * 0.14; const m1 = [ix + (a[0] - ix) * ra, iy + (a[1] - iy) * ra], m2 = [ix + (b[0] - ix) * ra, iy + (b[1] - iy) * ra]; shards.push({ p: [[ix, iy], m1, m2], k: 0 }, { p: [m1, a, b, m2], k: 1 }); } shards.forEach((s, i) => { const gx = (s.p.reduce((u0, p) => u0 + p[0], 0) / s.p.length), gy = (s.p.reduce((u0, p) => u0 + p[1], 0) / s.p.length); s.g = [gx, gy]; s.vx = (gx - ix) / W * 30 * u + (hash(i) - 0.5) * 10 * u; s.vy = (gy - iy) / H * 10 * u + 10 * u + hash(i + 4) * 20 * u; s.r = (hash(i + 8) - 0.5) * 2.4; s.dl = (s.k ? 0.12 : 0) + hash(i + 2) * 0.12; }); })();
    S.push({ id: 'shatter', d: 2.6, f: (l, t) => {
      const cr = K(l, 0.2, 0.6), fall = K(l, 0.95, 1.65), ix = IX * W, iy = IY * H, pane = paneFor();
      // behind the glass: the lockup, pushed in slightly and settling
      x.save(); x.translate(W / 2, H / 2); const sc = lerp(1.05, 1, eo5(K(l, 0.95, 1.4))); x.scale(sc, sc); x.translate(-W / 2, -H / 2); finalLock(0.4 + Math.max(0, l - 0.95), t); x.restore();
      if (fall >= 1) return;
      // the pane (the last frame of the statement) with a small, quickly fading shake at the impact
      const sk = l > 0.2 && l < 0.5 ? (1 - K(l, 0.2, 0.3)) * 0.9 * u : 0; x.save(); x.translate((hash(Math.floor(t * 60)) - 0.5) * sk, (hash(Math.floor(t * 60) + 3) - 0.5) * sk);
      shards.forEach((s0) => { const k = cl((fall - s0.dl) / (1 - s0.dl)), dd = k * k; x.save(); x.translate(s0.g[0] + s0.vx * dd * 4, s0.g[1] + s0.vy * dd * 7); x.rotate(s0.r * dd); x.scale(1 - 0.25 * dd, 1 - 0.25 * dd); x.translate(-s0.g[0], -s0.g[1]); x.globalAlpha = 1 - sm(0.55, 1, k); x.beginPath(); s0.p.forEach((q, i) => (i ? x.lineTo(q[0], q[1]) : x.moveTo(q[0], q[1]))); x.closePath(); x.save(); x.clip(); x.drawImage(pane, 0, 0); const gg = x.createLinearGradient(ix, iy, s0.g[0], s0.g[1]); gg.addColorStop(0, 'rgba(255,255,255,.2)'); gg.addColorStop(1, 'rgba(255,255,255,0)'); x.fillStyle = gg; x.fill(); x.restore(); x.strokeStyle = 'rgba(255,255,255,.7)'; x.lineWidth = 0.22 * u; x.stroke(); x.restore(); });
      x.restore();
      if (fall <= 0 && cr > 0) { x.save(); x.strokeStyle = 'rgba(255,255,255,.95)'; x.shadowColor = '#FFFFFF'; x.shadowBlur = 1.8 * u; x.lineWidth = 0.35 * u; x.lineCap = 'round'; x.lineJoin = 'round'; crackSet.forEach((sg0) => { const m = (sg0.length - 1) * cr, n = Math.floor(m); x.beginPath(); x.moveTo(ix, iy); for (let i = 1; i <= n; i++) x.lineTo(ix + sg0[i][0], iy + sg0[i][1]); if (n < sg0.length - 1) { const f = m - n; x.lineTo(ix + lerp(sg0[n][0], sg0[n + 1][0], f), iy + lerp(sg0[n][1], sg0[n + 1][1], f)); } x.stroke(); }); x.restore(); }
      if (l > 0.18 && l < 0.34) { x.fillStyle = 'rgba(255,255,255,' + 0.5 * (1 - K(l, 0.18, 0.16)) + ')'; x.fillRect(0, 0, W, H); }
    } });
    S.push({ id: 'final', d: 4.2, f: (l, t) => finalLock(l + 2.05, t) });
    let shPane = null; const paneFor = () => { if (shPane) return shPane; shPane = mk(W, H); const old = x; x = shPane.getContext('2d'); endMsg(3.6, 3.6); x = old; return shPane; };

    // ---------- timeline ----------
    const TR = 0.5; let TOT = 0; S.forEach((s) => { s.t0 = TOT; TOT += s.d; });
    const sceneAt = (t) => { let i = 0; while (i < S.length - 1 && t >= S[i].t0 + S[i].d) i++; return i; };
    const render = (s, l, t, ctx) => { const old = x; x = ctx; x.save(); x.setTransform(1, 0, 0, 1, 0, 0); x.clearRect(0, 0, W, H); if (s.id === 'shatter') paneFor(); s.f(l, t); x.restore(); x = old; };
    function draw(t) {
      t = ((t % TOT) + TOT) % TOT; const i = sceneAt(t), s = S[i], l = t - s.t0;
      if (VID && !s.vid && !VID.paused) VID.pause(); if (VID2 && !s.vid && !VID2.paused) VID2.pause();
      // warm up the next recording one second ahead so it is ready on its first frame
      const nx = S[i + 1]; if (VID && nx && nx.vid && !s.vid && l > s.d - 1.5 && VID.readyState >= 1 && !VID.seeking) { const want = nx.id === 'shop1' ? 0.3 : nx.id === 'shop2' ? 7.3 : 8.2; if (Math.abs(VID.currentTime - want) > 0.4) VID.currentTime = want; if (nx.id === 'trade') { const v2 = vid2(); if (v2 && v2.readyState >= 1 && !v2.seeking && Math.abs(v2.currentTime - (CLIP.trade + 8.2)) > 0.4) v2.currentTime = CLIP.trade + 8.2; } }
      const prev = i > 0 ? S[i - 1] : null, inTr = prev && l < TR;
      x = main; x.setTransform(1, 0, 0, 1, 0, 0); x.clearRect(0, 0, W, H);
      if (inTr) { // a smooth crossfade, nothing else
        s.f(l, t); let k0 = 0;
        const ko = 1 - sm(0, 0.42, l / TR); k0 = ko; if (prev.vid) { x.globalAlpha = ko; x.drawImage(snap, 0, 0); x.globalAlpha = 1; }
        else { const bc = bufA.getContext('2d'); render(prev, prev.d, t, bc); x.globalAlpha = ko; x.drawImage(bufA, 0, 0); x.globalAlpha = 1; }
      } else s.f(l, t);
      if (i === S.length - 1) { const k = sm(s.d - 0.6, s.d, l); if (k > 0) { x.globalAlpha = k; paint('g'); x.globalAlpha = 1; } }
      if (s.vid && l > s.d - 0.8) { const sc = snap.getContext('2d'); sc.clearRect(0, 0, W, H); sc.drawImage(cv, 0, 0); }
    }
    return { draw, hold: (b) => { held = !!b; if (held) { if (VID) VID.pause(); if (VID2) VID2.pause(); } }, dur: TOT, logoT: 1.3, closeStart: 0, closeLen: S[0].d, scenes: S.map((s) => ({ id: s.id, t0: s.t0, d: s.d })) };
  }
  window.SEIpadAd = { create };
})();
