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
  const SHOW = BR.slice(); /* all 15 makers, none cut */
  const ALLG = [['OR', 'Original'], ['CO', 'Compatible'], ['ST', 'Standard'], ['AQ', 'AAA'], ['AA', 'AA'], ['OL', 'OLED Soft'], ['OB', 'OLED Big'], ['OS', 'OLED Small'], ['IN', 'Incell'], ['OT', 'Other']];
  const MAKERS = [['sp', 'Service Pack'], ['oem', 'OEM'], ['ro', 'Repaired OLED'], ['gx', 'GX'], ['zy', 'ZY'], ['yk', 'YK'], ['tw', 'Taiwan']];
  // clip layout inside shop-desktop.mp4 (1280x800): retail recording 0-15.2 s, trade-account recording 15.2-30.4 s
  const CLIP = { w: 1280, h: 800, trade: 15.2, cx: 100, cw: 1080 };

  function create(cv, opts) {
    const main = cv.getContext('2d'); let x = main;
    const W = cv.width, H = cv.height, u = W / 100, VID = opts && opts.video;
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
    // the real Samsoom (never a redrawn copy) and poster frames of the Shop recording, shown the moment a scene starts so a slow video never leaves a blank box
    const SAM = ['07', '08', '10', '11', '16', '17'].map((n) => img('/assets/samsoom/sam-' + n + '.webp'));
    const POSTER = { s1: img('/assets/film/poster-s1.webp'), s2: img('/assets/film/poster-s2.webp'), s3: img('/assets/film/poster-s3.webp'), t3: img('/assets/film/poster-t3.webp'), cu: img('/assets/film/poster-custom.webp'), dv: img('/assets/film/poster-device.webp') };
    const hx = (c) => { const n = parseInt(c.slice(1), 16); return ((n >> 16) & 255) + ',' + ((n >> 8) & 255) + ',' + (n & 255); };
    let VID2 = null;
    const vid2 = () => { if (VID2 || !VID) return VID2; VID2 = document.createElement('video'); VID2.muted = true; VID2.playsInline = true; VID2.preload = 'auto'; VID2.src = VID.currentSrc || VID.src; return VID2; };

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
    const txt = (s, size, col, X, Yy, o) => { o = o || {}; x.save(); x.font = (o.w || 800) + ' ' + size + 'px ' + (o.ff || (o.mono ? F.jb : F.sg)); x.fillStyle = col; x.textAlign = o.al || 'center'; x.textBaseline = o.bl || 'middle'; x.direction = RTL() ? 'rtl' : 'ltr'; if (o.track !== undefined && 'letterSpacing' in x) x.letterSpacing = o.track * size + 'px'; if (o.a !== undefined) x.globalAlpha *= o.a; x.fillText(s, X, Yy); x.restore(); };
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
    // one clean reflection that crosses the steel, slowly, on every scene
    const sheen = (tone, t) => { const k = ((t * 0.16) % 1) * 2 - 0.5, X = W * k, w = 40 * u; x.save(); x.transform(1, 0, -0.42, 1, H * 0.21, 0); const g = x.createLinearGradient(X - w, 0, X + w, 0), a = tone === 'g' ? 0.05 : tone === 'y' ? 0.16 : 0.4; g.addColorStop(0, 'rgba(255,255,255,0)'); g.addColorStop(0.5, 'rgba(255,255,255,' + a + ')'); g.addColorStop(1, 'rgba(255,255,255,0)'); x.fillStyle = g; x.fillRect(X - w, 0, w * 2, H); x.restore(); };

    // a soft spotlight: several narrower cones stacked with low alpha, so the edges melt away instead of showing a hard shape
    const beam = (ax, ay, bx, by, wTop, wBot, rgb, a) => {
      const dx = bx - ax, dy = by - ay, d = Math.hypot(dx, dy) || 1, nx = -dy / d, ny = dx / d;
      for (let j = 0; j < 7; j++) {
        const f = 1 - j * 0.14, g = x.createLinearGradient(ax, ay, bx, by); g.addColorStop(0, 'rgba(' + rgb + ',0)'); g.addColorStop(0.35, 'rgba(' + rgb + ',' + (a / 7).toFixed(4) + ')'); g.addColorStop(1, 'rgba(' + rgb + ',0)');
        x.fillStyle = g; x.beginPath(); x.moveTo(ax + nx * wTop * f / 2, ay + ny * wTop * f / 2); x.lineTo(bx + nx * wBot * f / 2, by + ny * wBot * f / 2); x.lineTo(bx - nx * wBot * f / 2, by - ny * wBot * f / 2); x.lineTo(ax - nx * wTop * f / 2, ay - ny * wTop * f / 2); x.closePath(); x.fill();
      }
    };
    // a smooth comet along a polyline: ONE stroke per layer with a gradient along the tail (no stacked segments, so no LED beads)
    const comet = (pts, d, tail, rgb, k) => {
      const L = polyLen(pts), a = Math.max(0, d - tail), b = Math.min(L, d); if (b <= a || k <= 0) return;
      const A = pointAt(pts, a), B = pointAt(pts, b), seg = [A]; let acc = 0;
      for (let i = 1; i < pts.length - 1; i++) { acc += Math.hypot(pts[i][0] - pts[i - 1][0], pts[i][1] - pts[i - 1][1]); if (acc > a && acc < b) seg.push(pts[i]); } seg.push(B);
      const g = (m) => { const q = x.createLinearGradient(A[0], A[1], B[0], B[1]); [[0, 0], [.3, .05], [.55, .2], [.8, .55], [1, 1]].forEach(([o, al]) => q.addColorStop(o, 'rgba(' + rgb + ',' + (al * m * k).toFixed(3) + ')')); return q; };
      x.save(); x.lineCap = 'round'; x.lineJoin = 'round';
      [[g(0.16), 1.5 * u], [g(0.34), 0.8 * u], [g(0.95), 0.36 * u]].forEach(([st, w]) => { x.strokeStyle = st; x.lineWidth = w; x.beginPath(); seg.forEach((q, i) => (i ? x.lineTo(q[0], q[1]) : x.moveTo(q[0], q[1]))); x.stroke(); });
      x.restore();
    };
    let HY = 0.8; // where the studio floor meets the wall (the word scenes bring it up behind the letters)
    const studio = (t, crgb) => {
      const kx = W * (0.5 + Math.sin(t * 0.21) * 0.08), kr = H * 0.75, kb = 0.16 + 0.04 * Math.sin(t * 0.6);
      x.save(); x.globalCompositeOperation = 'lighter';
      let g = x.createRadialGradient(kx, -H * 0.08, 0, kx, -H * 0.08, kr); g.addColorStop(0, 'rgba(' + '226,231,238' + ',' + kb.toFixed(3) + ')'); g.addColorStop(0.45, 'rgba(' + '214,222,232' + ',' + (kb * 0.35).toFixed(3) + ')'); g.addColorStop(1, 'rgba(0,0,0,0)'); x.fillStyle = g; x.fillRect(0, 0, W, H);
      x.restore();
      // the floor: darker below the horizon, a fine lit line across it, the brand light pooling in the middle
      const hy = H * HY; g = x.createLinearGradient(0, hy, 0, H); g.addColorStop(0, 'rgba(10,11,12,0)'); g.addColorStop(0.08, 'rgba(10,11,12,.28)'); g.addColorStop(1, 'rgba(10,11,12,.55)'); x.fillStyle = g; x.fillRect(0, hy, W, H - hy);
      x.save(); x.globalCompositeOperation = 'lighter';
      g = x.createLinearGradient(0, 0, W, 0); const hc = crgb || '247,192,50'; g.addColorStop(0, 'rgba(' + hc + ',0)'); g.addColorStop(0.5, 'rgba(' + hc + ',.55)'); g.addColorStop(1, 'rgba(' + hc + ',0)'); x.fillStyle = g; x.fillRect(0, hy - 0.08 * u, W, 0.16 * u);
      g = x.createRadialGradient(W / 2, hy, 0, W / 2, hy, W * 0.55); g.addColorStop(0, 'rgba(' + hc + ',.16)'); g.addColorStop(1, 'rgba(' + hc + ',0)'); x.save(); x.translate(W / 2, hy); x.scale(1, 0.22); x.translate(-W / 2, -hy); x.fillStyle = g; x.fillRect(0, hy - W * 0.55, W, W * 1.1); x.restore();
      x.restore();
    };
    // yellow and white scenes: a soft top light and a gentle falloff to the corners, so they read as lit paper, not a flat fill
    const lightStudio = (tone, t) => {
      const hy = H * HY, y = tone === 'y', sh = y ? '122,78,0' : '38,40,43';
      let g = x.createRadialGradient(W * (0.5 + Math.sin(t * 0.25) * 0.1), H * 0.1, 0, W / 2, H * 0.26, H * 0.7); g.addColorStop(0, 'rgba(255,255,255,' + (y ? 0.34 : 0.7) + ')'); g.addColorStop(1, 'rgba(255,255,255,0)'); x.fillStyle = g; x.fillRect(0, 0, W, H);
      // the wall rolls into the floor (no hard line): it darkens toward the fold, then the floor catches the light again
      g = x.createLinearGradient(0, hy - 20 * u, 0, H); g.addColorStop(0, 'rgba(' + sh + ',0)'); g.addColorStop(0.3, 'rgba(' + sh + ',' + (y ? 0.15 : 0.13) + ')'); g.addColorStop(0.5, 'rgba(' + sh + ',.03)'); g.addColorStop(1, 'rgba(' + sh + ',' + (y ? 0.2 : 0.15) + ')'); x.fillStyle = g; x.fillRect(0, hy - 20 * u, W, H - hy + 20 * u);
    };
    // film grain, one small tile reused (cheap), shifted every frame
    let GR = null; const grain = () => { if (!GR) { const c = mk(160, 160), q = c.getContext('2d'), d = q.createImageData(160, 160); for (let i = 0; i < d.data.length; i += 4) { const v = Math.random() * 255; d.data[i] = d.data[i + 1] = d.data[i + 2] = v; d.data[i + 3] = 255; } q.putImageData(d, 0, 0); GR = x.createPattern(c, 'repeat'); }
      x.save(); x.setTransform(1, 0, 0, 1, 0, 0); x.globalAlpha = 0.045; x.globalCompositeOperation = 'overlay'; x.translate(-Math.random() * 160, -Math.random() * 160); x.fillStyle = GR; x.fillRect(0, 0, W + 160, H + 160); x.restore(); };
    // R40 H26 (owner: "no underlines"): the words are solid objects now. A machined face, a thick side in the second brand colour
    // (graphite with yellow on white, graphite with white on yellow, yellow with graphite on graphite), a light that crosses the
    // face once, and its reflection and contact shadow on the studio floor.
    const solid = (s, sz, tone, cx, cy, k, o) => { if (k <= 0) return; o = o || {}; const a = cl(k * 3), q = bufC.getContext('2d'), dep = Math.max(3, Math.round(sz * 0.085)), rt = RTL() ? -1 : 1;
      const face = o.face || (tone === 'g' ? ['#FFDB6E', Y, '#F2B01A'] : ['#4A4C50', '#2D2F33', '#1F2023']), side = o.side || (tone === 'g' ? ['#5A5D62', '#303236'] : tone === 'y' ? ['#FFFFFF', '#E6E8EA'] : ['#FFD04F', '#F2B01A']);
      const ww = width(s, sz, 800), L = cx - ww / 2 - dep * 2, base = cy + sz * 0.4;
      q.setTransform(1, 0, 0, 1, 0, 0); q.globalCompositeOperation = 'source-over'; q.globalAlpha = 1; q.clearRect(0, 0, W, H); q.font = '800 ' + sz + 'px ' + F.sg; q.textAlign = 'center'; q.textBaseline = 'middle'; q.direction = RTL() ? 'rtl' : 'ltr';
      let g = q.createLinearGradient(0, cy - sz * 0.5, 0, cy + sz * 0.5); g.addColorStop(0, side[0]); g.addColorStop(1, side[1]); q.fillStyle = g;
      for (let d = dep; d > 0; d -= 1) q.fillText(s, cx + d * 0.62 * rt, cy + d);
      g = q.createLinearGradient(0, cy - sz * 0.45, 0, cy + sz * 0.45); g.addColorStop(0, face[0]); g.addColorStop(0.5, face[1]); g.addColorStop(1, face[2]); q.fillStyle = g; q.fillText(s, cx, cy);
      const m = K(k, 0.45, 0.55); if (m > 0 && m < 1) { const gx = L + (ww + dep * 4) * eio(m), w = sz * 0.8; g = q.createLinearGradient(gx - w, cy, gx + w, cy + w * 0.5); g.addColorStop(0, 'rgba(255,255,255,0)'); g.addColorStop(0.5, 'rgba(255,255,255,' + (tone === 'g' ? 0.85 : 0.5) + ')'); g.addColorStop(1, 'rgba(255,255,255,0)'); q.globalCompositeOperation = 'source-atop'; q.fillStyle = g; q.fillRect(0, 0, W, H); q.globalCompositeOperation = 'source-over'; }
      if (o.floor !== false) { const fy = base + dep * 1.1, fh = sz * 0.62;
        x.save(); x.globalAlpha *= a; x.translate(cx, fy + sz * 0.1); x.scale(1, 0.12); const cs = x.createRadialGradient(0, 0, 0, 0, 0, ww * 0.6); cs.addColorStop(0, tone === 'g' ? 'rgba(8,9,10,.7)' : 'rgba(38,40,43,.32)'); cs.addColorStop(1, 'rgba(38,40,43,0)'); x.fillStyle = cs; x.fillRect(-ww, -ww, ww * 2, ww * 2); x.restore();
        const r = bufR.getContext('2d'); r.setTransform(1, 0, 0, 1, 0, 0); r.globalCompositeOperation = 'source-over'; r.clearRect(0, 0, W, H); r.setTransform(1, 0, 0, -1, 0, fy * 2); r.drawImage(bufC, 0, 0); r.setTransform(1, 0, 0, 1, 0, 0); r.globalCompositeOperation = 'destination-in'; g = r.createLinearGradient(0, fy, 0, fy + fh); g.addColorStop(0, 'rgba(0,0,0,.3)'); g.addColorStop(1, 'rgba(0,0,0,0)'); r.fillStyle = g; r.fillRect(0, 0, W, H);
        x.save(); x.globalAlpha *= a; x.beginPath(); x.rect(-W, fy, W * 3, H); x.clip(); x.drawImage(bufR, 0, 0); x.restore(); }
      x.save(); x.globalAlpha *= a; x.drawImage(bufC, 0, 0); x.restore(); };
    // R36 D4 bold sliding techy words: one move. The word slides in fast with a motion trail and settles; no split slices
    const slideIn = (s, sz, fg, cx, cy, k, dir, wt) => { const e = eo5(k), v = 1 - e, off = v * W * 0.75 * (dir || 1); if (k <= 0) return;
      [[0.5, 0.18], [0.3, 0.1], [0.15, 0.05]].forEach(([f, a]) => { if (v > 0.02) txt(s, sz, fg, cx - off - (dir || 1) * v * f * W * 0.4, cy, { a: a * cl(k * 4), w: wt || 800 }); });
      txt(s, sz, fg, cx - off, cy, { a: cl(k * 4), w: wt || 800 }); };
    const CIRC = [[[0, 11], [13, 11], [13, 21], [27, 21]], [[100, 27], [87, 27], [87, 41], [79, 41]], [[0, 112], [11, 112], [11, 124], [30, 124]], [[100, 122], [85, 122], [85, 108], [74, 108]], [[0, 62], [8, 62], [8, 74]], [[100, 80], [93, 80], [93, 92]]];
    const field = (tone, t, seed, amt, crgb) => {
      // R22 #20 (owner: "the yellow collides with the colours of the brand"): a brand page passes its own colour for the circuits
      paint(tone); const tn = TONE[tone], A = amt === undefined ? 1 : amt, dark = tone === 'g', rgb = crgb || (dark ? '247,192,50' : '38,40,43');
      // soft studio light from above (graphite only)
      // R36 D4 (owner: "the iPad ad is pure cheapness… make it cinematic, studio grade"): a real studio instead of two grey cones:
      // a warm key light breathing high above, a cyclorama floor with a lit horizon, the brand light pooling on it
      if (dark) studio(t, crgb); else lightStudio(tone, t); sheen(tone, t);
      if (curW) { wall(UP(T(curW[0])) + ' ·', curW[1], H * (curW[2] || 0.46), 19 * u, tone === 'g' ? Y : tone === 'y' ? '#FFFFFF' : '#8F969E', tone === 'g' ? 0.055 : 0.16, 4); }
      // the board: faint traces with a continuous light running on every one, all at once, each on its own loop
      x.save(); x.lineCap = 'round'; x.lineJoin = 'round';
      CIRC.forEach((c, i) => {
        const P = c.map(([a, b]) => [a * u, b * u]), L = polyLen(P), per = 2.4 + hash(seed + i * 3) * 1.6, ph = hash(seed + i * 7) * per;
        x.strokeStyle = 'rgba(' + rgb + ',' + (0.2 * A).toFixed(3) + ')'; x.lineWidth = 0.3 * u; x.beginPath(); P.forEach((q, j) => (j ? x.lineTo(q[0], q[1]) : x.moveTo(q[0], q[1]))); x.stroke();
        const e = P[P.length - 1]; x.fillStyle = 'rgba(' + rgb + ',' + (0.5 * A).toFixed(3) + ')'; x.beginPath(); x.arc(e[0], e[1], 0.7 * u, 0, 6.283); x.fill();
        // H.1.4b: one light at a time, handed from trace to trace, never all at once
        const slot = 1.25, cur = Math.floor((t + seed * 0.37) / slot) % CIRC.length; if (i === cur) { const q = ((t + seed * 0.37) % slot) / slot; comet(P, eio(q) * (L + 0.5 * L), L * 0.55, rgb, A); }
      });
      x.restore();
      // a few tiny, very faint rings, only out at the edges
      x.save(); if (tn.add) x.globalCompositeOperation = 'lighter';
      for (let i = 0; i < 14; i++) {
        const px = hash(seed + i) * W, py = hash(seed + i * 2.3) * H, r = (0.7 + hash(seed + i * 5) * 1.9) * u;
        const m = sm(0.3, 0.62, Math.hypot((px - W / 2) / W, (py - H / 2) / H)); if (m <= 0.01) continue;
        const pulse = 0.5 + 0.5 * Math.sin(t * (0.4 + hash(seed + i * 7) * 0.6) + hash(seed + i * 11) * 6.283);
        // H.1.4i: soft out-of-focus specks (no outlines), drifting slowly like the finale's light
        const dx = Math.sin(t * 0.21 + i) * 1.6 * u, dy = Math.cos(t * 0.17 + i * 1.3) * 1.2 * u, rb = r * 1.6, gb = x.createRadialGradient(px + dx, py + dy, 0, px + dx, py + dy, rb);
        gb.addColorStop(0, 'rgba(' + tn.rgb + ',' + (m * (0.10 + 0.10 * pulse) * A).toFixed(3) + ')'); gb.addColorStop(1, 'rgba(' + tn.rgb + ',0)'); x.fillStyle = gb; x.fillRect(px + dx - rb, py + dy - rb, rb * 2, rb * 2);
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
      mono(eyebrow, CX(), yy, Y, { size: 2.9 * u });
      txt(title, sz, '#FFFFFF', CX(), yy + 8 * u, { w: 800 });
      if (sub) txt(sub, fitSize(sub, 3.6 * u, 84 * u, 500), 'rgba(255,255,255,.82)', CX(), yy + 16.5 * u, { w: 500 });
      x.restore();
    };
    // the Shop recording, framed full width with a safe margin and a smooth graphite shade that carries the caption
    const tracked = { a: 0, b: 0 }; let held = false, RATE = 1; /* R22 #20: the recordings play a little quicker (owner: "website in action pace") */
    const seek = (v, want, key) => {
      if (!v || v.readyState < 1) return false;
      if (v.playbackRate !== RATE) v.playbackRate = RATE;
      if (!v.seeking && Math.abs(v.currentTime - want) > 0.45 * RATE) v.currentTime = want;
      if (held) { if (!v.paused) v.pause(); } else if (v.paused) v.play().catch(() => {});
      tracked[key] = want; return v.readyState >= 2;
    };
    const lastV = { c: mk(640, 400), k: 0.5, ok: false, at: 0 };
    const vdraw = (v, sx, sy, sw, sh, X, Yy, w, h, ready, poster) => {
      if (ready) { x.drawImage(v, sx, sy, sw, sh, X, Yy, w, h); if (v === VID && (!lastV.at || performance.now() - lastV.at > 500)) { lastV.at = performance.now(); lastV.c.getContext('2d').drawImage(v, 0, 0, lastV.c.width, lastV.c.height); lastV.ok = true; } return; }
      if (poster && ok(poster)) { const k = poster.naturalWidth / CLIP.w; x.drawImage(poster, sx * k, sy * k, sw * k, sh * k, X, Yy, w, h); return; } // a poster frame, never a blank box
      if (lastV.ok) { x.drawImage(lastV.c, sx * lastV.k, sy * lastV.k, sw * lastV.k, sh * lastV.k, X, Yy, w, h); return; } // H.1.4l: the last good frame, never a blank box
      x.fillStyle = '#2E3033'; x.fillRect(X, Yy, w, h);
    };
    const frame = (X, Yy, w, h, r, draw) => {
      x.save(); x.shadowColor = 'rgba(0,0,0,.5)'; x.shadowBlur = 5 * u; x.shadowOffsetY = 1.6 * u; x.fillStyle = '#16171A'; rr(X - 0.5 * u, Yy - 0.5 * u, w + u, h + u, r + 0.5 * u); x.fill(); x.restore();
      x.save(); rr(X, Yy, w, h, r); x.clip(); draw(); x.restore();
      x.save(); x.strokeStyle = 'rgba(247,192,50,.45)'; x.lineWidth = 0.28 * u; rr(X, Yy, w, h, r); x.stroke(); x.restore();
    };
    const shade = (y0, y1, a) => { const g = x.createLinearGradient(0, y0, 0, y1); g.addColorStop(0, 'rgba(38,40,43,0)'); g.addColorStop(0.6, 'rgba(38,40,43,' + a * 0.9 + ')'); g.addColorStop(1, 'rgba(30,31,33,' + a + ')'); x.fillStyle = g; x.fillRect(0, y0, W, y1 - y0); };
    // R33 G15 (owner: "show the shop in real use, not just a Live demo tag"): the recording is no longer a small screen with a LIVE DEMO
    // badge. A camera moves over the real Shop recording like a person's eyes: it starts on the whole page, moves in on what is being
    // typed or clicked and follows it (keyframes measured on shop-desktop.mp4, per scene: [film second, centre x, centre y, width] in
    // recording pixels). The frame fills the part of the iPad you can see; the caption sits under it.
    const CAM = {
      0.3: [[0, 380, 400, 1280], [1.1, 310, 330, 620], [3.0, 330, 360, 620], [4.0, 400, 560, 760], [6.0, 400, 560, 760], [6.9, 640, 470, 900]],
      7.3: [[0, 640, 420, 1000], [1.1, 460, 390, 540], [3.6, 460, 400, 540], [4.6, 540, 450, 660], [7.9, 540, 450, 660]],
      30.42: [[0, 400, 400, 1150], [0.9, 430, 290, 640], [2.8, 430, 300, 640], [3.8, 600, 470, 760], [6.6, 600, 480, 760], [7.6, 560, 300, 700], [8.7, 560, 300, 700]],
      39.18: [[0, 400, 400, 1150], [0.8, 300, 420, 560], [1.8, 640, 400, 640], [5.1, 640, 400, 640], [6.0, 440, 300, 760], [7.5, 440, 300, 760]] };
    const camAt = (seg, l) => { const K0 = CAM[seg] || [[0, 640, 400, 1280]]; let a = K0[0], b = K0[0]; for (let i = 0; i < K0.length; i++) { if (K0[i][0] <= l) a = K0[i]; if (K0[i][0] >= l) { b = K0[i]; break; } b = K0[i]; }
      const k = b[0] > a[0] ? eio((l - a[0]) / (b[0] - a[0])) : 1; return [lerp(a[1], b[1], k), lerp(a[2], b[2], k), lerp(a[3], b[3], k)]; };
    const shopScene = (l, t, d, seg, eyebrow, titles, step, poster) => {
      field('g', t, 31, 0.6);
      const VW = W * VF(), fx = 4 * u + (vfL ? W - VW : 0), fw = VW - 8 * u, fy = 8 * u, fh = Math.max(40 * u, H - fy - 36 * u), ar = fw / fh, en = eo5(K(l, 0, 0.7)), rdy = seek(VID, seg + l, 'a');
      let [ccx, ccy, cw] = camAt(seg, l); let ch = cw / ar; if (ch > CLIP.h) { ch = CLIP.h; cw = ch * ar; } if (cw > CLIP.w) { cw = CLIP.w; ch = cw / ar; }
      const sx = Math.max(0, Math.min(CLIP.w - cw, ccx - cw / 2)), sy = Math.max(0, Math.min(CLIP.h - ch, ccy - ch / 2));
      x.save(); x.globalAlpha = cl(en * 1.4); x.translate(0, (1 - en) * 4 * u);
      frame(fx, fy, fw, fh, 2.2 * u, () => { vdraw(VID, sx, sy, cw, ch, fx, fy, fw, fh, rdy, poster);
        // a soft inner shade at the top and bottom edges, so the picture sits in the frame like a screen, not a pasted image
        const g = x.createLinearGradient(0, fy, 0, fy + fh); g.addColorStop(0, 'rgba(26,27,29,.28)'); g.addColorStop(0.08, 'rgba(26,27,29,0)'); g.addColorStop(0.9, 'rgba(26,27,29,0)'); g.addColorStop(1, 'rgba(26,27,29,.34)'); x.fillStyle = g; x.fillRect(fx, fy, fw, fh); });
      x.fillStyle = 'rgba(255,255,255,.14)'; x.fillRect(fx + 2.2 * u, fy + fh + 1.6 * u, fw - 4.4 * u, 0.4 * u);
      x.fillStyle = Y; x.shadowColor = 'rgba(247,192,50,.7)'; x.shadowBlur = 2 * u; x.fillRect(fx + 2.2 * u, fy + fh + 1.6 * u, (fw - 4.4 * u) * cl(l / d), 0.4 * u); x.shadowColor = 'transparent';
      x.restore();
      const n = titles.length, per = d / n, idx = Math.min(n - 1, Math.floor(l / per)), ll = l - idx * per;
      const ca = sm(0, 0.45, ll) * (1 - sm(per - 0.45, per, ll)), cy0 = fy + fh + 10 * u, VC = CX();
      x.save(); x.globalAlpha = ca;
      mono(eyebrow[idx] || eyebrow[0], VC, cy0, Y, { size: 2.9 * u });
      const tk = sm(0.25, 0.75, ll); txt(titles[idx][0], fitSize(titles[idx][0], 7 * u, 86 * u, 800), 'rgb(' + Math.round(lerp(247, 255, tk)) + ',' + Math.round(lerp(192, 255, tk)) + ',' + Math.round(lerp(50, 255, tk)) + ')', VC, cy0 + 9 * u + (1 - sm(0, 0.45, ll)) * 1.5 * u, { w: 800 });
      x.restore();
    };

    // ---------- scene helpers: big words ----------
    const wordSize = () => Math.min(fitSize(UP(T('Warranty')) + '.', 17 * u, 86 * u, 800), fitSize(UP(T('Quality')) + '.', 17 * u, 86 * u, 800), fitSize(UP(T('Price')) + '.', 17 * u, 86 * u, 800));
    // R18 #12 (owner: "the Quality · Warranty · Price restyle… running techy bold titles and energy… I want that level of creativity on
    // the others… the play between colours… the circuits can get drawn"): three shared moves, each scene using its own mix of them
    // a tinted wall of the scene's own words running behind, rows drifting in opposite directions
    // R36 D4: the walls are outlined letters now (a hairline, like a blueprint), fading out toward the top and bottom
    const wall = (s0, l, cy, bz, col, a, rows) => { rows = rows || 3; const run = (s0 + '   ').repeat(4), dr = l * 11 * u; x.save(); x.font = '800 ' + bz + 'px ' + F.sg; x.textBaseline = 'middle'; x.textAlign = 'left'; x.strokeStyle = col; x.lineWidth = Math.max(1, 0.16 * u);
      for (let r = -rows; r <= rows; r++) { if (!r) continue; x.globalAlpha = Math.min(1, a * 2.6) * sm(0, 0.25, l) * (1 - Math.abs(r) / (rows + 1.2)); x.strokeText(run, (r % 2 ? dr : -dr) - W * 0.45 - ((r * 13 + 21) % 7) * u, cy + r * bz * 0.95); } x.restore(); };
    // two circuits draw themselves in from the edges and plug into the title, then a light keeps running along them
    const rails = (l, cy, half, col, rgb, k0) => { const cx = CX(), k = eio(K(l, k0 || 0, 0.55));
      [[-1, -5.5], [1, 5.5]].forEach(([sd, dy], j) => { const ex = cx + sd * (half + 3 * u), sx = sd < 0 ? 0 : W, mx = lerp(sx, ex, 0.45), P = [[sx, cy + dy * u * 2.2], [mx, cy + dy * u * 2.2], [mx + sd * 4 * u, cy + dy * u * 0.3], [ex, cy + dy * u * 0.3]];
        trace(P, k, col, false); x.fillStyle = col; x.globalAlpha = k; x.beginPath(); x.arc(ex, cy + dy * u * 0.3, 0.8 * u, 0, 6.283); x.fill(); x.globalAlpha = 1;
        if (k >= 1) { const L = polyLen(P), q = ((l - (k0 || 0) - 0.55 + j * 0.45) % 1.1) / 1.1; comet(P, eio(q) * L * 1.5, L * 0.45, rgb, 1); } }); };
    // a block of the other brand colour rises from the bottom; text under its edge switches colour (yellow on graphite, graphite on yellow)
    // R22 #20 (owner: "a weird black or graphite line comes in… more professionally"): the block is no longer a flat slab; it is a
    // lit band with a soft gradient, a thin bright edge on top and a soft shadow under it, so it reads as designed, not as a glitch
    const block = (l, edge, col, k0, bh) => { const k = eo5(K(l, k0 || 0, 0.5)), top = lerp(H, edge, k); if (k > 0) { const hh = bh ? Math.min(bh, H - top) : H - top, dk = col === G;
        x.save(); x.shadowColor = 'rgba(0,0,0,' + (dk ? 0.35 : 0.18) + ')'; x.shadowBlur = 4 * u; x.shadowOffsetY = -0.6 * u;
        const g = x.createLinearGradient(0, top, 0, top + hh); if (dk) { g.addColorStop(0, '#34363A'); g.addColorStop(0.5, '#26282B'); g.addColorStop(1, '#1D1E21'); } else { g.addColorStop(0, '#FFD45C'); g.addColorStop(0.5, '#F7C032'); g.addColorStop(1, '#E9AE1C'); }
        x.fillStyle = g; x.fillRect(0, top, W, hh); x.restore();
        const sh = x.createLinearGradient(0, 0, W, 0); sh.addColorStop(0, 'rgba(255,255,255,0)'); sh.addColorStop(0.5, dk ? 'rgba(247,192,50,.85)' : 'rgba(255,255,255,.8)'); sh.addColorStop(1, 'rgba(255,255,255,0)'); x.fillStyle = sh; x.fillRect(0, top, W, 0.45 * u);
        if (bh) { x.fillStyle = dk ? 'rgba(247,192,50,.35)' : 'rgba(255,255,255,.5)'; x.fillRect(0, top + hh - 0.35 * u, W, 0.35 * u); } } return top; };
    // R33 G15: the brand-colour wipe. A bar grows across the words, the words appear under it, then the bar runs off the far side
    const reveal = (l, k0, s, sz, fg, bar, cx, cy, o) => { o = o || {}; const tw = o.mono ? width(s, sz, o.w || 700, true) * (1 + (o.track || 0) * 0) + s.length * (o.track || 0) * sz : width(s, sz, o.w || 800), pad = sz * 0.18,
        a = cx - tw / 2 - pad, b = cx + tw / 2 + pad, kin = eio(K(l, k0, 0.26)), kout = eio(K(l, k0 + 0.3, 0.3)), rtl = RTL(), top = cy - sz * 0.6, hh = sz * 1.16;
      if (kin >= 1) { if (o.mono) mono(s, cx, cy, fg, { size: sz, w: o.w || 700 }); else txt(s, sz, fg, cx, cy, { w: o.w || 800 }); }
      const L = rtl ? lerp(b, a, kin) : lerp(a, b, kout), R = rtl ? lerp(b, a, kout) : lerp(a, b, kin), x0 = Math.min(L, R), x1 = Math.max(L, R);
      // R36 D4 (owner: the wipe read as a broken white box): the bar is the scene's opposite brand colour, lit along its length,
      // with a bright leading edge; on yellow it is graphite, on graphite and white it is yellow
      if (x1 - x0 > 0.5 && kout < 1) { const yb = bar === '#FFFFFF' || bar === G || bar === '#26282B', c0 = yb ? '#2E3034' : '#FFD45C', c1 = yb ? '#1E1F22' : '#F2B51F';
        x.save(); const g = x.createLinearGradient(0, top, 0, top + hh); g.addColorStop(0, c0); g.addColorStop(1, c1); x.fillStyle = g; x.shadowColor = yb ? 'rgba(0,0,0,.35)' : 'rgba(247,192,50,.55)'; x.shadowBlur = 2.4 * u; x.fillRect(x0, top, x1 - x0, hh); x.restore();
        const lead = (rtl ? kin < 1 : kin < 1) ? (rtl ? x0 : x1) : (rtl ? x1 : x0); x.save(); x.fillStyle = yb ? '#F7C032' : '#FFFFFF'; x.shadowColor = yb ? 'rgba(247,192,50,.9)' : 'rgba(255,255,255,.9)'; x.shadowBlur = 2 * u; x.fillRect(lead - 0.25 * u, top, 0.5 * u, hh); x.restore(); } };
    // ---------- scenes ----------
    const S = []; let curW = null;
    const WORDS = { logo: ['Quality · Warranty · Price', 0.42], rw: ['Retail & wholesale'], shop1: ['Search any part'], shop2: ['Compare'], custom: ['Customize'], device: ['Add your device'], trade: ['Trade prices'], endmsg: ['Trusted since 2003'], final: ['Every part. Every model. Every grade.', 0.42], shatter: ['Every part. Every model. Every grade.', 0.42] };
    // 1 · LOGO (also the idle loop while a first visitor is choosing a language): an LED ring draws on, light runs in along the circuits
    // and arrives on the ring, the ring flares, the logo lands with a small overshoot and the name slams in
    S.push({ id: 'logo', d: 4.8, f: (l, t) => {
      field('g', t, 5, 1);
      const cx = CX(), cy = H * 0.38, R = 17.5 * u;
      // two soft spotlights find the logo
      x.save(); x.globalCompositeOperation = 'lighter'; const sp = sm(0.9, 1.7, l);
      [-1, 1].forEach((sd) => beam(cx + sd * 40 * u, 0, cx + sd * 3 * u, cy + R, 9 * u, 34 * u, '255,224,150', 0.34 * sp));
      x.restore();
      // light runs in along four circuits and lands on the ring
      const ends = [[225, [0, 15], 'h'], [315, [W, 31], 'h'], [135, [0, 70], 'h'], [45, [W, 54], 'h']];
      ends.forEach(([ang, st], i) => {
        const a = ang * Math.PI / 180, ex = cx + Math.cos(a) * R, ey = cy + Math.sin(a) * R, sx = st[0], sy = st[1] * u, mx = sx + (ex - sx) * 0.55;
        const P = [[sx, sy], [mx, sy], [mx + (ex - mx) * 0.0 + (ex > cx ? -3 : 3) * u, ey], [ex, ey]], L = polyLen(P), k = eio(K(l, 0.15 + i * 0.1, 1.0));
        x.save(); x.strokeStyle = 'rgba(247,192,50,.22)'; x.lineWidth = 0.32 * u; x.lineCap = 'round'; x.lineJoin = 'round'; x.beginPath(); P.forEach((q, j) => (j ? x.lineTo(q[0], q[1]) : x.moveTo(q[0], q[1]))); x.stroke(); x.restore();
        comet(P, k * (L + L * 0.5), L * 0.5, '255,219,110', 1);
      });
      // the ring draws on, then breathes
      const rk = eio(K(l, 0.5, 1.1)), flare = Math.exp(-Math.pow((l - 1.45) * 3.2, 2));
      glow(cx, cy, R * 2.3, '247,192,50', 0.1 * rk + 0.4 * flare);
      x.save(); x.lineCap = 'round'; [[2.6 * u, 0.1], [1.3 * u, 0.28], [0.55 * u, 0.95]].forEach(([w, a]) => { x.strokeStyle = 'rgba(255,214,96,' + (a * (0.6 + 0.4 * rk + 0.5 * flare)) + ')'; x.lineWidth = w; x.beginPath(); x.arc(cx, cy, R, -Math.PI / 2, -Math.PI / 2 + 6.2832 * rk); x.stroke(); }); x.restore();
      // H.1.4r (CC7 red: "the logo reveal is weak, it should be much stronger… it's the first thing customers see"): the moment the ring
      // closes is an impact: a white-gold flash fills the screen, two shock rings race out from the ring, and slow light rays turn
      // behind the logo for the rest of the scene, so the brand lands with weight instead of fading in.
      const hit = l - 1.45, rays = sm(1.35, 1.9, l) * (1 - 0.35 * sm(3.4, 4.8, l));
      if (rays > 0.01) { x.save(); x.globalCompositeOperation = 'lighter'; x.translate(cx, cy); x.rotate(t * 0.12);
        for (let i = 0; i < 14; i++) { const a0 = i * 6.2832 / 14, g = x.createRadialGradient(0, 0, R * 0.9, 0, 0, Math.max(W, H) * 0.75);
          g.addColorStop(0, 'rgba(255,214,96,' + (0.2 * rays) + ')'); g.addColorStop(1, 'rgba(255,214,96,0)'); x.fillStyle = g;
          x.beginPath(); x.moveTo(0, 0); x.arc(0, 0, Math.max(W, H), a0 - 0.045, a0 + 0.045); x.closePath(); x.fill(); }
        x.restore(); }
      if (hit > -0.05 && hit < 1.1) { x.save(); x.globalCompositeOperation = 'lighter';
        x.fillStyle = 'rgba(255,236,190,' + (0.42 * Math.exp(-Math.pow(hit * 7, 2))) + ')'; x.fillRect(0, 0, W, H);
        [0, 0.14].forEach((dl) => { const h2 = hit - dl; if (h2 <= 0 || h2 >= 0.95) return; const fa = Math.pow(1 - h2 / 0.95, 2);
          x.strokeStyle = 'rgba(255,220,120,' + (0.85 * fa) + ')'; x.lineWidth = (1.8 - h2 * 1.5) * u; x.beginPath(); x.arc(cx, cy, R * (1 + eo5(h2 / 0.95) * 5.5), 0, 6.2832); x.stroke(); });
        x.restore(); }
      const k = eo5(K(l, 1.25, 0.75)), sc = 0.72 + 0.28 * back(K(l, 1.25, 0.8));
      x.save(); x.translate(cx, cy); x.scale(sc, sc); x.translate(-cx, -cy); logoAt(cx, cy, 25 * u, k); x.restore();
      const wm = 'SAM ELECTRONICS', sz = fitSize(wm, 9.4 * u, 86 * u, 800);
      rise(wm, sz, '#FFFFFF', cx, H * 0.6, l - 1.9, 0.032, 0.42, 800, 0.04);
      x.save(); x.globalAlpha = sm(3.0, 3.6, l); mono(UP(T('Quality · Warranty · Price')), cx, H * 0.6 + sz * 0.8 + 2.5 * u, 'rgba(255,255,255,.92)', { size: 3 * u }); x.restore();
    } });
    // 2 · the slogan words: fast, heavy, one size. Each lands with a punch (a small push-in), a shock ring and a flash of brand light.
    const wordScene = (key, tone, d, entrance, extra) => ({ id: 'w-' + key, d, f: (l, t) => {
      HY = 0.52; field(tone, t, 11 + key.length, 1); HY = 0.8; const s = UP(T(key)) + '.', sz = wordSize(), fg = tone === 'g' ? Y : G, cx = CX(), cy = H * 0.46;
      glow(cx, cy, 52 * u, tone === 'g' ? '247,192,50' : '255,255,255', (tone === 'g' ? 0.32 : 0.45) * Math.exp(-Math.pow((l - 0.22) * 5, 2)));
      // H.1.4k (owner CC7 red: "boom pam silenced… quality warranty price"): the word repeated huge and tinted behind, drifting
      x.save(); const bz = sz * 1.7, dr = (l * 10) * u; x.font = '800 ' + bz + 'px ' + F.sg; x.textBaseline = 'middle'; x.textAlign = 'left'; x.strokeStyle = tone === 'g' ? Y : tone === 'y' ? '#FFFFFF' : '#8F969E'; x.lineWidth = Math.max(1, 0.16 * u);
      for (let r = -3; r <= 3; r++) { if (r === 0) continue; x.globalAlpha = (tone === 'g' ? 0.2 : 0.3) * sm(0, 0.25, l) * (1 - Math.abs(r) / 4.2); x.strokeText(s + ' ' + s + ' ' + s, (r % 2 ? dr : -dr) - W * 0.4, cy + r * bz * 0.95); }
      x.restore();
      const pz = 1 + 0.05 * (1 - eo5(K(l, 0.02, 0.4)));
      x.save(); x.translate(cx, cy); x.scale(pz, pz); x.translate(-cx, -cy);
      entrance(s, sz, fg, cx, cy, l * 1.5);
      if (extra) extra(l * 1.5, cx, cy, sz, fg);
      x.restore();
    } });
    // three landings: Quality drops from above and stops dead, Warranty slides in from the side with a trail, Price flies out of the depth
    S.push(wordScene('Quality', 'y', 1.45, (s, sz, fg, cx, cy, l) => {
      const e = eo5(K(l, 0.02, 0.5)), sq = Math.exp(-Math.pow((l - 0.34) * 9, 2)) * 0.05; x.save(); x.translate(cx, cy + sz * 0.4); x.scale(1 + sq, 1 - sq); x.translate(-cx, -cy - sz * 0.4);
      solid(s, sz, 'y', cx, cy - (1 - e) * H * 0.5, K(l, 0.02, 1.5), { floor: e > 0.9 }); x.restore();
    }));
    S.push(wordScene('Warranty', 'w', 1.45, (s, sz, fg, cx, cy, l) => {
      const d = RTL() ? -1 : 1, e = eo5(K(l, 0.03, 0.55)), off = (1 - e) * W * 0.95 * d;
      if (e < 0.97) [0.5, 0.3, 0.15].forEach((f, i) => txt(s, sz, G, cx - off - d * (1 - e) * f * W * 0.5, cy, { a: 0.16 - i * 0.04 }));
      solid(s, sz, 'w', cx - off, cy, K(l, 0.03, 1.5));
    }));
    S.push(wordScene('Price', 'g', 1.6, (s, sz, fg, cx, cy, l) => {
      const e = eo5(K(l, 0.03, 0.45)), sc = lerp(2.6, 1, e); x.save(); x.translate(cx, cy); x.scale(sc, sc); x.translate(-cx, -cy); solid(s, sz, 'g', cx, cy, K(l, 0.03, 1.6), { floor: e > 0.95 }); x.restore();
      glow(cx, cy, 40 * u, '247,192,50', 0.2 * sm(0.2, 0.7, l));
    }));
    S.push({ id: 'rw', d: 2.2, f: (l, t) => {
      field('y', t, 17, 1); const a = UP(T('Retail & wholesale')), parts = a.split(/\s*&\s*/), p1 = parts[0] || a, p2 = parts[1] || '', sz = Math.min(wordSize(), fitSize(p1, 15 * u, 74 * u, 800), p2 ? fitSize(p2, 15 * u, 74 * u, 800) : 99 * u), cx = CX();
      if (!p2) { rise(a, sz, G, cx, H * 0.46, l - 0.05, 0.035, 0.4, 800, 0); return; }
      const e1 = eo5(K(l, 0.03, 0.5)), e2 = eo5(K(l, 0.22, 0.5));
      x.save(); x.beginPath(); x.rect(0, 0, W, H * 0.46 + sz * 0.2); x.clip(); solid(p1, sz, 'y', cx - (1 - e1) * W, H * 0.37, K(l, 0.03, 1.8), { floor: false }); x.restore();
      x.save(); x.translate(cx, H * 0.47); x.rotate((1 - eo5(K(l, 0.2, 0.45))) * 3.14); x.scale(eo5(K(l, 0.2, 0.4)), eo5(K(l, 0.2, 0.4))); txt('&', sz * 0.7, '#FFFFFF', 0, 0, {}); x.restore();
      x.save(); x.beginPath(); x.rect(0, H * 0.505, W, H); x.clip(); solid(p2, sz, 'y', cx + (1 - e2) * W, H * 0.585, K(l, 0.22, 1.8)); x.restore();
      x.save(); x.globalAlpha = sm(0.8, 1.2, l); mono(UP(T('Trade prices')), cx, H * 0.75, G, { size: 3.2 * u, w: 700 }); x.restore();
    } });
    // 3 · brands, one at a time. ONE premium reveal for all of them: a bloom of the brand's own colour, the logo rises out of a soft mask,
    // a band of light sweeps across it, and a hairline in the brand colour draws out from the middle.
    SHOW.forEach((name, i) => S.push({ id: 'b-' + name, d: 1.05, f: (l, t) => {
      const bc = BRC[name] || Y;
      // R23 #7 (owner: "only the yellow ones collided with the brand colours, not all brand colour"): the board goes back to its original
      // look. Where the brand colour sits with yellow (Apple's grey, Poco's and realme's yellow) the circuits stay yellow; where yellow
      // fights the brand colour (blue, red, orange, green) the circuits turn a quiet silver instead, so only the logo carries the colour
      const CLASH = !/^(apple|poco|realme)$/.test(name); field('g', t, 41 + i, 0.55, CLASH ? '214,218,224' : undefined); const cx = CX(), cy = H * 0.46, im = tinted(name, '#FFFFFF'); if (!im) return;
      wall(UP(name === 'oneplus' ? 'OnePlus' : name), l, cy, 24 * u, bc, 0.13, 2);
      const ar = im.width / im.height, w0 = Math.sqrt(400 * u * u * ar), w = Math.min(64 * u, w0, 30 * u * ar), h = w / ar, /* H.1.4s: every brand at the same optical size */ X = cx - w / 2, Yy = cy - h / 2, e = eo5(K(l, 0.06, 0.55));
      glow(cx, cy, 52 * u * eo5(K(l, 0, 0.8)), hx(bc), 0.34 * sm(0, 0.35, l) * (1 - sm(1.0, 1.3, l)));
      const tb = bufC.getContext('2d'); tb.setTransform(1, 0, 0, 1, 0, 0); tb.clearRect(0, 0, W, H); tb.globalCompositeOperation = 'source-over'; tb.drawImage(im, X, Yy, w, h);
      const sw = lerp(X - w * 0.3, X + w * 1.3, eio(K(l, 0.4, 0.6))), sg = tb.createLinearGradient(sw - w * 0.2, 0, sw + w * 0.2, 0);
      sg.addColorStop(0, 'rgba(' + hx(bc) + ',0)'); sg.addColorStop(0.5, 'rgba(' + hx(bc) + ',1)'); sg.addColorStop(1, 'rgba(' + hx(bc) + ',0)');
      tb.globalCompositeOperation = 'source-atop'; tb.fillStyle = sg; tb.fillRect(X, Yy, w, h); tb.globalCompositeOperation = 'source-over';
      x.save(); x.globalAlpha = cl(e * 1.5); x.translate(cx, cy + (1 - e) * 2.4 * u); x.scale(0.93 + 0.07 * e, 0.93 + 0.07 * e); x.translate(-cx, -cy); x.drawImage(bufC, 0, 0); x.restore();
      // R36 D4: the brand's own light pools on the studio floor under its logo
      { const fy = H * 0.8; x.save(); x.globalCompositeOperation = 'lighter'; const pg = x.createRadialGradient(cx, fy, 0, cx, fy, w * 0.9); pg.addColorStop(0, 'rgba(' + hx(bc) + ',' + (0.3 * cl(e)).toFixed(3) + ')'); pg.addColorStop(1, 'rgba(' + hx(bc) + ',0)'); x.translate(cx, fy); x.scale(1, 0.18); x.translate(-cx, -fy); x.fillStyle = pg; x.fillRect(cx - w, fy - w, w * 2, w * 2); x.restore(); }
      // R33 G15 (owner: "brand circuit lines clash with the ad's circuit"): no second set of circuits in the brand colour on top of the
      // board's own; the board's circuits stay faint and neutral and only the logo, its bloom and the hairline carry the brand colour
      x.save(); x.globalAlpha = sm(0.15, 0.5, l); mono(String(i + 1).padStart(2, '0') + ' / ' + String(facts().brands).padStart(2, '0'), cx, H * 0.2, Y, { size: 3 * u }); x.restore();
    } }));
    S.push({ id: 'bcount', d: 3.0, f: (l, t) => {
      field('y', t, 53, 1); const n = facts().brands, cx = CX(), k = K(l, 0.1, 1.4), sz = 40 * u;
      wall(SHOW.map(UP).join(' · '), l, H * 0.43, 13 * u, '#FFFFFF', 0.3, 4);
      // R33 G15 (owner: "black boxes behind title words"): no graphite slab; the count stays graphite on the yellow and a white light
      // wipes across the word under it
      solid(ctr(n, k), sz, 'y', cx, H * 0.43, 0.3 + 0.7 * k, { floor: false });
      rails(l, H * 0.43, width(String(n), sz, 800) / 2 + 2 * u, G, '38,40,43', 0.2); reveal(l, 0.75, UP(T('Brands')), 4.6 * u, G, '#FFFFFF', cx, H * 0.43 + sz * 0.66, { mono: true, w: 700, track: 0.14 });
    } });
    // owner (final Home): each Shop feature is introduced by bold animated type, then shown in use
    const featScene = (id, num, a, b, tone) => ({ id: 'ft-' + id, d: 1.5, f: (l, t) => {
      field(tone, t, 120 + num, 1); const A = UP(T(a)), B = b ? UP(T(b)) : '', cx = CX(), cy = H * 0.46;
      const sz = Math.min(fitSize(A, 13 * u, 76 * u, 800), B ? fitSize(B, 13 * u, 76 * u, 800) : 99 * u), e = eo5(K(l, 0.03, 0.5)), e2 = eo5(K(l, 0.16, 0.5));
      wall(A + ' ' + B, l, cy, sz * 1.6, tone === 'g' ? Y : '#FFFFFF', tone === 'g' ? 0.06 : 0.12, 3);
      rails(l, B ? cy - sz * 0.45 : cy, width(A, sz, 800) / 2, tone === 'g' ? Y : G, tone === 'g' ? '247,192,50' : '38,40,43', 0.05);
      mono(String(num).padStart(2, '0') + ' · ' + UP(T('Shop')), cx, cy - sz * 1.25, tone === 'g' ? Y : G, { size: 3 * u, a: cl(e * 2) });
      x.save(); x.beginPath(); x.rect(0, 0, W, B ? cy + sz * 0.12 : H); x.clip(); solid(A, sz, tone, cx - (1 - e) * W * 0.8, B ? cy - sz * 0.5 : cy, K(l, 0.03, 1.2), Object.assign({ floor: !B }, tone === 'g' ? { face: ['#FFFFFF', '#F4F5F6', '#D5D8DC'] } : null)); x.restore();
      // R33 G15 (owner: "black boxes behind title words, I want a brand-colour reveal"): the second line is uncovered by a bar of brand
      // colour (yellow on graphite, white on yellow) that wipes in across the words and wipes off again, leaving the words behind
      if (B) reveal(l, 0.12, B, sz, tone === 'g' ? Y : G, tone === 'g' ? Y : '#FFFFFF', cx, cy + sz * 0.62, { w: 800 });
      glow(cx, cy, 48 * u, tone === 'g' ? '247,192,50' : '255,255,255', 0.3 * Math.exp(-Math.pow((l - 0.25) * 5, 2)));
    } });
    // 4 · the real Shop (retail recording)
    S.push(featScene('search', 1, 'Search', 'any part', 'y'));
    S.push({ id: 'shop1', d: 7.0, vid: true, f: (l, t) => shopScene(l, t, 7.0, 0.3, [UP(T('Search')) + ' · 01'], [[T('Search any part'), '']], 0, POSTER.s1) });
    S.push(featScene('compare', 2, 'Compare', 'and add to cart', 'g'));
    S.push({ id: 'shop2', d: 7.9, vid: true, f: (l, t) => shopScene(l, t, 7.9, 7.3, [UP(T('Compare')) + ' · 02', UP(T('Add to cart')) + ' · 03'], [[T('Compare'), ''], [T('Add to cart'), '']], 1, POSTER.s2) });
    // 5 · grades: all ten of the Shop's own grade tags, two columns, rising in a wave with a light that walks down them
    S.push({ id: 'grades', d: 6.0, f: (l, t) => {
      field('g', t, 61, 1); const cx = CX(); wall(ALLG.map(([, n]) => UP(T(n))).join(' · '), l, H * 0.55, 15 * u, Y, 0.05, 4); mono(UP(T('Grades')), cx, 15 * u, Y, { size: 3 * u }); txt(T('Every grade.'), fitSize(T('Every grade.'), 8 * u, 86 * u, 800), '#FFFFFF', cx, 23 * u, { w: 800 });
      const cw = 41 * u, ch = 11.5 * u, gx = 3.4 * u, gy = 3.6 * u, x0 = cx - cw - gx / 2, y0 = 36 * u, cur = Math.floor(Math.max(0, l - 1.6) / 0.34) % ALLG.length;
      ALLG.forEach(([c, n], i) => {
        const col = i % 2, row = Math.floor(i / 2), k0 = 0.35 + i * 0.16, e = back(K(l, k0, 0.6)); if (e <= 0) return;
        const co = gradeCol(c), X = x0 + col * (cw + gx), Yy = y0 + row * (ch + gy) + (1 - eo5(K(l, k0, 0.6))) * 6 * u + (l > 1.6 ? Math.sin(l * 2.6 + i * 0.9) * 0.7 * u * cl((l - 1.6) / 0.6) : 0), act = cl(K(l, k0, 0.3)), on = i === cur && l > 1.6 && l < 5.8;
        x.save(); x.globalAlpha = act; x.translate(X + cw / 2, Yy + ch / 2); x.scale(0.9 + 0.1 * Math.min(1.08, e) + (on ? 0.04 : 0), 0.9 + 0.1 * Math.min(1.08, e) + (on ? 0.04 : 0)); x.translate(-(X + cw / 2), -(Yy + ch / 2));
        if (on) glow(X + cw / 2, Yy + ch / 2, 22 * u, co.c.length === 7 ? hx(co.c) : '247,192,50', 0.3);
        // R33 G15: the Shop's own grade tag (flat colour, diamond, plain-case Inter), centred in its cell, with a soft light passing over it
        const nm = T(n), th = Math.min(8.6 * u, ch * 0.78) * Math.min(1, (cw - 2 * u) / (28 * (Math.min(8.6 * u, ch * 0.78) / 19) + width(nm, 10.5 * Math.min(8.6 * u, ch * 0.78) / 19, 700, false, F.in)));
        x.save(); x.shadowColor = 'rgba(0,0,0,.35)'; x.shadowBlur = 2.4 * u; x.shadowOffsetY = 0.6 * u; const tw = gradeTag(X + cw / 2, Yy + ch / 2, th, c, nm, 'center'); x.restore();
        if (l > 1.6) { const sw = ((l * 0.55 + i * 0.13) % 1.6) - 0.3, tx0 = X + cw / 2 - tw / 2; x.save(); rr(tx0, Yy + ch / 2 - th / 2, tw, th, th * 5 / 19); x.clip(); const sg = x.createLinearGradient(tx0 + sw * tw - 6 * u, 0, tx0 + sw * tw + 6 * u, 0); sg.addColorStop(0, 'rgba(255,255,255,0)'); sg.addColorStop(0.5, 'rgba(255,255,255,.3)'); sg.addColorStop(1, 'rgba(255,255,255,0)'); x.fillStyle = sg; x.fillRect(tx0, Yy, tw, ch); x.restore(); }
        x.restore();
      });
      x.save(); x.globalAlpha = sm(1.8, 2.4, l); mono(ALLG.length + ' ' + UP(T('Grades')), cx, 36 * u + 5 * (11.5 + 3.6) * u + 3 * u, 'rgba(255,255,255,.8)', { size: 3 * u }); x.restore();
    } });
    // 6 · makers (H.1.4n, owner CC7: "every maker… subheading irrelevant… not professional"): every maker tag once, whole, inside the
    // safe margins; each drops into a centred column with its own small delay, then a light walks down the column
    // R18 #12 (owner: "the every maker needs redesign, it's so boring"): the makers run as huge kinetic rows of type on graphite, each in
    // its own tag colour, alternating directions; one row at a time lights up and its real Shop tag stamps onto it
    S.push({ id: 'makers', d: 4.6, f: (l, t) => {
      field('g', t, 71, 0.7); const cx = CX(), n = MAKERS.length, top = 25 * u, bot = H - 9 * u, rh = (bot - top) / n, cur = Math.floor(Math.max(0, l - 1.1) / 0.48) % n, lit = l > 1.1;
      const ti = T('Every maker.'), tz = fitSize(ti, 9 * u, 86 * u, 800), te = eo5(K(l, 0, 0.45));
      x.save(); x.beginPath(); x.rect(0, 0, W, top - 4 * u); x.clip(); txt(ti, tz, '#FFFFFF', cx, 15 * u + (1 - te) * 10 * u, { w: 800, a: cl(te * 2) }); x.restore();
      mono(String(lit ? cur + 1 : 0).padStart(2, '0') + ' / ' + String(n).padStart(2, '0') + ' · ' + UP(T('Makers')), cx, 6.5 * u, Y, { size: 2.8 * u, a: sm(0.2, 0.6, l) });
      MAKERS.forEach(([k, name], i) => {
        const c = makerCol(k), nm = UP(T(name)), cy = top + rh * (i + 0.5), dir = i % 2 ? 1 : -1, e = eo5(K(l, 0.12 + i * 0.07, 0.55)), on = lit && i === cur;
        const bz = rh * 0.86, run = (nm + '  ·  ').repeat(6), off = dir * (l * (7 + i) * u) + (1 - e) * dir * -W;
        x.save(); x.font = '800 ' + bz + 'px ' + F.sg; x.textBaseline = 'middle'; x.textAlign = 'left'; x.fillStyle = on ? Y : '#FFFFFF'; x.globalAlpha = cl(e * 1.5) * (on ? 1 : 0.12);
        if (on) { x.shadowColor = 'rgba(247,192,50,.8)'; x.shadowBlur = 3.4 * u; }
        x.fillText(run, -W * 0.6 + off - (i * 9 % 13) * u, cy + bz * 0.04); x.restore();
        if (on) { // the real tag stamps onto the lit row
          // R33 G15: the Shop's own maker tag (white pill, soft ring, glowing dot), lifted off the row by a shadow
          const st = back(K(l - 1.1, cur * 0.48, 0.3)), th = 9.4 * u;
          x.save(); x.translate(cx, cy); x.scale(0.6 + 0.4 * st, 0.6 + 0.4 * st); x.globalAlpha = cl(st * 1.4);
          x.shadowColor = 'rgba(0,0,0,.55)'; x.shadowBlur = 3.4 * u; x.shadowOffsetY = 0.8 * u; makerTag(0, 0, th, k, T(name), 'center'); x.restore(); }
      });
    } });
    // 7 · the same Shop screen for everyone and for an approved trade account
    S.push(featScene('trade', 3, 'Unlock', 'wholesale prices', 'y'));
    S.push({ id: 'trade', d: 7.0, vid: true, f: (l, t) => {
      field('g', t, 81, 0.8); const cx = CX(), v2 = vid2(), pw = 45 * u, ph = 80 * u, Y0 = 25 * u;
      const A = 8.2 + l * 0.8, rdA = seek(VID, A, 'a'), rdB = v2 ? seek(v2, CLIP.trade + A, 'b') : false; // the same moment in both recordings
      mono(UP(T('Retail & wholesale')), cx, 9 * u, Y, { size: 2.9 * u }); x.save(); x.globalAlpha = sm(0, 0.5, l); txt(T('Trade prices.'), fitSize(T('Trade prices.'), 7.4 * u, 86 * u, 800), '#FFFFFF', cx, 16.5 * u, { w: 800 }); x.restore();
      const crop = [300, 150, 340, 610];
      const panel = (X, v, rd, label, hot, k0) => {
        const a = eo5(K(l, k0, 0.7)); x.save(); x.globalAlpha = cl(a * 1.3); x.translate(0, (1 - a) * 5 * u);
        frame(X, Y0, pw, ph, 1.8 * u, () => vdraw(v, crop[0], crop[1], crop[2], crop[3], X, Y0, pw, ph, rd, v === VID ? POSTER.s3 : POSTER.t3));
        if (hot) { x.save(); x.strokeStyle = Y; x.lineWidth = 0.7 * u; x.shadowColor = Y; x.shadowBlur = 2.4 * u * (0.6 + 0.4 * Math.sin(l * 4)); rr(X, Y0, pw, ph, 1.8 * u); x.stroke(); x.restore(); }
        const cw = width(label, 3.2 * u, 800) + 7 * u; x.fillStyle = hot ? Y : G; rr(X + 2.5 * u, Y0 + 2.5 * u, cw, 6.4 * u, 3.2 * u); x.fill(); txt(label, 3.2 * u, hot ? G : '#FFFFFF', X + 2.5 * u + cw / 2, Y0 + 5.8 * u, { w: 800 });
        x.restore();
      };
      panel(4 * u, VID, rdA, UP(T('Retail')), false, 0.1); panel(51 * u, v2, rdB, UP(T('Wholesale')), true, 0.5);
      const ba = sm(1.4, 2.0, l); x.save(); x.globalAlpha = ba; x.translate(0, (1 - ba) * 2 * u); const bl = UP(T('Trade')) + '  ✓', bw = width(bl, 4 * u, 800) + 12 * u; x.fillStyle = Y; rr(cx - bw / 2, 116 * u, bw, 9.5 * u, 4.75 * u); x.fill(); txt(bl, 4 * u, G, cx, 121 * u, { w: 800 }); x.restore();
    } });
    // 8 · Samsoom speaks every language
    const LANGS = [['سام للإلكترونيات', 'rtl'], ['SAM ELECTRONICS', ''], ['山姆电子', ''], ['सैम इलेक्ट्रॉनिक्स', ''], ['САМ ЭЛЕКТРОНИКС', ''], ['ሳም ኤሌክትሮኒክስ', '']];
    const BUB = [['أهلاً! أنا سمسوم', -1, 0.25], ['¡Hola! Soy Samsoom', 1, 0.33], ['你好!我是 Samsoom', -1, 0.41], ['नमस्ते! मैं Samsoom हूँ', 1, 0.79], ['Привет! Я Samsoom', -1, 0.855], ['Bonjour ! Moi, c’est Samsoom', 1, 0.41]];
    // R18 #12 (owner: "make sure Samsoom doesn't get overwhelmed… just flair smoothly and change his eye directions to where the message is
    // coming from"): only the two looking faces while the bubbles arrive (sam-07 left, sam-08 right), one happy face at the end, and
    // every change crossfades over a quarter second. No blink (that frame was the eyes-shut thumbs-up pose, which read as a jumpy emote).
    const samoom = (cx, cy, h, t, lk, fNow, fWas, fk) => {
      const draw1 = (f, a) => { if (!ok(f) || a <= 0) return; const hh = h * 1.34, ww = hh * f.naturalWidth / f.naturalHeight; x.save(); x.globalAlpha *= a; x.drawImage(f, -ww / 2, -hh / 2, ww, hh); x.restore(); };
      const br = 1 + 0.014 * Math.sin(t * 1.6), bob = Math.sin(t * 1.3) * 0.6 * u;
      glow(cx, cy, h * 1.25, '247,192,50', 0.16 + 0.06 * Math.sin(t * 1.6)); // a soft, slow aura: his "flair"
      x.save(); x.translate(cx + lk * 0.8 * u, cy + bob); x.rotate(lk * 0.035); x.scale(br, br); draw1(SAM[fWas], 1 - fk); draw1(SAM[fNow], fk); x.restore();
    };
    // real recordings of the Shop's own Customize panel and Add-a-device sheet (appended to shop-desktop.mp4 at 30.42 s and 39.18 s)
    S.push(featScene('custom', 4, 'Customize', 'your search', 'g'));
    S.push({ id: 'custom', d: 8.7, vid: true, f: (l, t) => shopScene(l, t, 8.7, 30.42, [UP(T('Customize')) + ' · 04'], [[T('Customize your search'), '']], -1, POSTER.cu) });
    S.push(featScene('device', 5, 'Add', 'your device', 'y'));
    S.push({ id: 'device', d: 7.5, vid: true, f: (l, t) => shopScene(l, t, 7.5, 39.18, [UP(T('Add a device')) + ' · 05'], [[T('Add your device'), '']], -1, POSTER.dv) });
    S.push(featScene('ask', 6, 'Ask', 'Samsoom', 'g'));
    S.push({ id: 'samsoom', d: 10, f: (l0, t) => {
      field('g', t, 91, 0.9); const cx = CX(); let l = l0;
      if (l0 < 1.5) { // native-script phrases enter from opposite sides, then Samsoom is revealed
        const pa = eo5(K(l0, 0, 0.55)), out = sm(1.15, 1.5, l0), c1 = '你好!', c2 = 'مرحباً', z = fitSize(c1, 22 * u, 60 * u, 800), z2 = fitSize(c2, 22 * u, 60 * u, 800);
        txt(c1, z, Y, cx - (1 - pa) * W * 0.9 - out * W * 0.4, H * 0.36, { a: cl(pa * 2) * (1 - out), w: 800 }); txt(c2, z2, '#FFFFFF', cx + (1 - pa) * W * 0.9 + out * W * 0.4, H * 0.56, { a: cl(pa * 2) * (1 - out), w: 800 });
        mono(UP(T('Ask Samsoom')), cx, 9 * u, Y, { size: 3 * u }); return; }
      l = l0 - 1.5;
      // faded multilingual lettering drifting behind everything
      x.save(); LANGS.forEach(([s], i) => { const dir = i % 2 ? 1 : -1, y = (22 + i * 20) * u, sz = fitSize(s, 9 * u, 70 * u, 800), off = Math.sin(l * 0.35 + i) * 4 * u; txt(s, sz, '#FFFFFF', cx + dir * off, y, { a: 0.07 + 0.04 * Math.sin(l + i), w: 800 }); }); x.restore();
      mono(UP(T('Ask Samsoom')), cx, 9 * u, Y, { size: 3 * u });
      const sy = H * 0.58, sh = 34 * u;
      const sideAt = (q) => { let sd = 0; BUB.forEach(([, side], i) => { const t0 = 0.5 + i * 1.15; if (q > t0 + 0.12 && q < t0 + 1.7) sd = side; }); return sd; };
      const faceAt = (q) => (q > 7.75 ? 2 : sideAt(q) > 0 ? 1 : 0);
      let lk = 0; for (let j = 0; j < 8; j++) lk += sideAt(l - j * 0.06) / 8; // eyes and lean ease toward the bubble
      const fNow = faceAt(l); let since = 0.3; for (let j = 1; j <= 6; j++) if (faceAt(l - j * 0.05) !== fNow) { since = (j - 1) * 0.05; break; }
      const fWas = since < 0.3 ? faceAt(l - since - 0.05) : fNow, fk = since < 0.3 ? sm(0, 0.25, since) : 1;
      BUB.forEach(([s0, side, yy], i) => {
        const t0 = 0.5 + i * 1.15, a = back(K(l, t0, 0.45)) * (1 - sm(t0 + 1.5, t0 + 1.9, l)); if (a <= 0.01) return;
        const sz = fitSize(s0, 4.4 * u, 24 * u, 700), w = width(s0, sz, 700) + 8 * u, h = 10.5 * u, bx = side < 0 ? 5 * u : W - 5 * u - w, by = yy * H - h / 2 - (1 - Math.min(1, a)) * 2 * u;
        // the tail always points at Samsoom, wherever the bubble sits, as if the message comes from him
        const bcx = bx + w / 2, bcy = by + h / 2, dx = cx - bcx, dy = sy - sh * 0.15 - bcy, dl = Math.hypot(dx, dy) || 1, ux = dx / dl, uy = dy / dl;
        const ts = Math.min(Math.abs(ux) > 1e-3 ? (w / 2 - h * 0.35) / Math.abs(ux) : 1e9, Math.abs(uy) > 1e-3 ? (h / 2 - 0.3 * u) / Math.abs(uy) : 1e9);
        const b0x = bcx + ux * ts, b0y = bcy + uy * ts, px = -uy * 1.8 * u, py = ux * 1.8 * u, tl = 4.2 * u;
        x.save(); x.globalAlpha = cl(a); x.translate(bcx, bcy); x.scale(0.8 + 0.2 * Math.min(1.1, a), 0.8 + 0.2 * Math.min(1.1, a)); x.translate(-bcx, -bcy);
        x.shadowColor = 'rgba(0,0,0,.35)'; x.shadowBlur = 2 * u; x.shadowOffsetY = 0.8 * u; x.fillStyle = Y;
        x.beginPath(); x.moveTo(b0x + px, b0y + py); x.quadraticCurveTo(b0x + ux * tl * 0.5, b0y + uy * tl * 0.5, b0x + ux * tl, b0y + uy * tl); x.lineTo(b0x - px, b0y - py); x.closePath(); x.fill();
        rr(bx, by, w, h, h / 2); x.fill(); x.shadowColor = 'transparent';
        txt(s0, sz, G, bcx, bcy + 0.2 * u, { w: 700 }); x.restore();
      });
      { const rv = back(K(l, 0, 0.5)); x.save(); x.translate(cx, sy); x.scale(0.5 + 0.5 * rv, 0.5 + 0.5 * rv); x.translate(-cx, -sy); samoom(cx, sy, sh, t, lk, fNow, fWas, fk); x.restore(); }
      x.save(); x.globalAlpha = sm(5.2, 6.0, l); txt('24 ' + UP(T('LANGUAGES')), 5 * u, '#FFFFFF', cx, H * 0.955, { w: 800 }); x.restore();
    } });
    // 9 · the ending: a statement, the yellow flood, the glass breaks, the final lockup
    const endMsg = (l, t) => {
      // R33 G15 (owner: "better end message"): the promise a parts trader cares about most, in two hard lines
      field('g', t, 101, 1); const cx = CX(), A = UP(T('The right part.')), B = UP(T('The first time.'));
      const sz = Math.min(fitSize(A, 15.5 * u, 88 * u, 800), fitSize(B, 15.5 * u, 88 * u, 800)), e = eio(K(l, 1.3, 0.8)), R = e * Math.hypot(W, H) * 0.9;
      if (e > 0) { x.save(); x.beginPath(); x.arc(cx, H * 0.5, R, 0, 6.283); x.clip(); paint('y'); lightStudio('y', t); sheen('y', t); wall(UP(T('Trusted since 2003')) + ' ·', l, H * 0.46, 19 * u, '#FFFFFF', 0.16, 4); x.restore(); } // no outline rim: it read as a bubble (H.1.4i)
      [[A, 0.4, 0.04], [B, 0.55, 0.26]].forEach(([w, yy, k0]) => {
        const k = eo5(K(l, k0, 0.5)), sc = lerp(1.45, 1, k), covered = R > Math.abs(yy - 0.5) * H + sz * 0.55;
        x.save(); x.translate(cx, H * yy); x.scale(sc, sc); x.translate(-cx, -H * yy); solid(w, sz, covered ? 'y' : 'g', cx, H * yy, Math.max(k * 0.4, K(l, k0, 2.4)), Object.assign({ floor: false }, covered ? null : { face: ['#FFFFFF', '#F4F5F6', '#D5D8DC'] })); x.restore();
      });
      x.save(); x.globalAlpha = sm(2.0, 2.6, l); mono(UP(T('Trusted since 2003')), cx, H * 0.7, G, { size: 3.4 * u, w: 700 }); x.restore();
    };
    // H.1.4p / H.1.4d (owner CC5, CC7 red: "ending messages… not powerful"; "bold text behind, tinted… strong filling"): three hard
    // beats before the statement. Each slams in on its own colour with the word repeated huge and tinted behind it.
    S.push({ id: 'beats', d: 1.62, f: (l, t) => {
      const B = ['Every part.', 'Every model.', 'Every grade.'], per = 0.54, i = Math.min(2, Math.floor(l / per)), ll = l - i * per, tone = ['y', 'g', 'w'][i];
      field(tone, t, 140 + i, 0.6); const cx = CX(), cy = H * 0.48, w = UP(T(B[i])), fg = tone === 'g' ? Y : G, sz = fitSize(w, 19 * u, 88 * u, 800);
      // the tinted wall of type behind
      x.save(); const bz = sz * 1.9, drift = (ll * 9 + i * 17) * u; x.font = '800 ' + bz + 'px ' + F.sg; x.textBaseline = 'middle'; x.textAlign = 'left';
      for (let r = -2; r <= 2; r++) { const yy = cy + r * bz * 0.92, off = (r % 2 ? 1 : -1) * drift - W * 0.5; x.globalAlpha = tone === 'g' ? 0.07 : 0.09; x.fillStyle = tone === 'g' ? Y : tone === 'y' ? '#FFFFFF' : Y; x.fillText(w + '  ' + w + '  ' + w, off, yy); }
      x.restore();
      // the slam: big, fast, settles in 180 ms; a bar of accent colour fills under it
      const k = eo5(K(ll, 0, 0.18)), sc = lerp(1.7, 1, k);
      x.save(); x.translate(cx, cy); x.scale(sc, sc); x.translate(-cx, -cy); solid(w, sz, tone, cx, cy, Math.max(k * 0.4, K(ll, 0, 0.54))); x.restore();
      glow(cx, cy, 50 * u, tone === 'g' ? '247,192,50' : '255,255,255', 0.35 * Math.exp(-ll * 9));
    } });
    S.push({ id: 'endmsg', d: 3.4, f: endMsg });
    // R33 G15 (owner: "better logo reveal"): the closing lockup no longer repeats the opening ring. Two arcs of light draw the ring from
    // the top and meet at the bottom with a spark; a bright scan line prints the logo inside it from top to bottom; a shock ring goes
    // out as the print lands; the name rises letter by letter and a yellow glint runs across it; the line under it types itself out;
    // then the button. All of it plays after the glass has fallen.
    const finalLock = (l, t) => {
      field('g', t, 5, 0.8); const cx = CX(), cy = H * 0.37, R = 18.5 * u, ls = 27 * u;
      const rk = eio(K(l, 0.65, 0.7)), pk = eio(K(l, 0.95, 0.7)), land = l - 1.67;
      glow(cx, cy, 40 * u, '247,192,50', 0.12 + 0.3 * pk + 0.06 * Math.sin(t * 2) + (land > 0 ? 0.5 * Math.exp(-land * 5) : 0));
      // the ring: two arcs from the top, meeting at the bottom
      x.save(); x.lineCap = 'round'; [[2.4 * u, 0.1], [1.2 * u, 0.26], [0.5 * u, 0.92]].forEach(([w, a]) => { x.strokeStyle = 'rgba(255,214,96,' + (a * (0.75 + 0.25 * Math.sin(t * 2))) + ')'; x.lineWidth = w;
        x.beginPath(); x.arc(cx, cy, R, -Math.PI / 2, -Math.PI / 2 + Math.PI * rk); x.stroke(); x.beginPath(); x.arc(cx, cy, R, -Math.PI / 2, -Math.PI / 2 - Math.PI * rk, true); x.stroke(); }); x.restore();
      if (rk > 0 && rk < 1) [1, -1].forEach((sd) => { const a = -Math.PI / 2 + sd * Math.PI * rk; glow(cx + Math.cos(a) * R, cy + Math.sin(a) * R, 4 * u, '255,236,170', 0.9); });
      if (rk >= 1 && l < 1.8) glow(cx, cy + R, 7 * u, '255,236,170', Math.exp(-(l - 1.35) * 8));
      // the logo prints from the top down under a bright scan line
      if (pk > 0 && ok(logo)) { const top = cy - ls / 2, yy = top + ls * pk; x.save(); x.beginPath(); x.rect(cx - ls, top - 1, ls * 2, ls * pk + 1); x.clip(); logoAt(cx, cy, ls, 1); x.restore();
        if (pk < 1) { const half = Math.sqrt(Math.max(0, (ls / 2) * (ls / 2) - (yy - cy) * (yy - cy))); const g = x.createLinearGradient(cx - half, 0, cx + half, 0); g.addColorStop(0, 'rgba(247,192,50,0)'); g.addColorStop(0.5, 'rgba(255,236,170,1)'); g.addColorStop(1, 'rgba(247,192,50,0)');
          x.save(); x.fillStyle = g; x.shadowColor = 'rgba(247,192,50,.9)'; x.shadowBlur = 3 * u; x.fillRect(cx - half, yy - 0.3 * u, half * 2, 0.6 * u); x.restore(); } }
      // the shock ring as the print lands
      if (land > 0 && land < 0.7) { const q = eo3(land / 0.7); x.save(); x.strokeStyle = 'rgba(247,192,50,' + (0.7 * (1 - q)).toFixed(3) + ')'; x.lineWidth = 0.6 * u * (1 - q) + 0.1 * u; x.beginPath(); x.arc(cx, cy, R + q * 26 * u, 0, 6.283); x.stroke(); x.restore(); }
      // the name rises letter by letter, then a glint runs across it
      const wm = 'SAM ELECTRONICS', sz = fitSize(wm, 9 * u, 84 * u, 800), wy = H * 0.58; rise(wm, sz, '#FFFFFF', cx, wy, l - 1.4, 0.035, 0.42, 800, 0);
      const gl = K(l, 2.6, 0.9); if (gl > 0 && gl < 1) { const tb = bufC.getContext('2d'), ww = width(wm, sz, 800); tb.setTransform(1, 0, 0, 1, 0, 0); tb.clearRect(0, 0, W, H); tb.font = '800 ' + sz + 'px ' + F.sg; tb.textAlign = 'center'; tb.textBaseline = 'middle'; tb.fillStyle = '#FFFFFF'; tb.fillText(wm, cx, wy);
        tb.globalCompositeOperation = 'source-in'; const gx = lerp(cx - ww * 0.65, cx + ww * 0.65, eio(gl)), g = tb.createLinearGradient(gx - 7 * u, 0, gx + 7 * u, 0); g.addColorStop(0, 'rgba(247,192,50,0)'); g.addColorStop(0.5, 'rgba(255,214,96,1)'); g.addColorStop(1, 'rgba(247,192,50,0)'); tb.fillStyle = g; tb.fillRect(0, 0, W, H); tb.globalCompositeOperation = 'source-over'; x.drawImage(bufC, 0, 0); }
      // the line under it types itself out
      const tag = UP(T('Quality · Warranty · Price')), units0 = Array.from(tag), nT = Math.round(units0.length * cl((l - 2.3) / 0.7)); if (nT > 0) { x.save(); x.globalAlpha = 0.92; mono(units0.slice(0, nT).join(''), cx, wy + sz * 0.8 + 2.5 * u, 'rgba(255,255,255,.9)', { size: 3 * u }); x.restore(); }
      // a refined button, not a billboard
      const bl = T('Open the shop') + '  →', bs = 4.2 * u, bw = width(bl, bs, 800) + 12 * u, bh = 10.5 * u, by = H * 0.8, ba = sm(2.9, 3.4, l);
      x.save(); x.globalAlpha = ba; x.translate(0, (1 - ba) * 2 * u); const pr = ((t % 2.4) / 2.4); x.save(); x.globalAlpha = ba * (1 - pr) * 0.5; x.strokeStyle = Y; x.lineWidth = 0.4 * u; rr(cx - bw / 2 - pr * 3 * u, by - bh / 2 - pr * 3 * u, bw + pr * 6 * u, bh + pr * 6 * u, (bh + pr * 6 * u) / 2); x.stroke(); x.restore();
      x.fillStyle = Y; x.shadowColor = 'rgba(247,192,50,.5)'; x.shadowBlur = 3 * u; rr(cx - bw / 2, by - bh / 2, bw, bh, bh / 2); x.fill(); x.shadowColor = 'transparent'; txt(bl, bs, G, cx, by + 0.2 * u, { w: 800 });
      mono('DUBAI · ' + T('Trusted since 2003').toUpperCase(), cx, by + 12 * u, 'rgba(255,255,255,.7)', { size: 2.6 * u });
      x.restore();
    };
    // the glass breaks: cracks run out from the impact, then the pane lets go in shards and the lockup is revealed behind
    // the pane (the closing statement) splits in two along the middle and slides away, revealing the lockup. No glass, no stray shapes.
    // H.1.4q (owner CC7 red: "screen shatter shows a weird square"): a real break. Cracks race out from one impact point, then the
    // pane lets go in irregular shards that tip and fall away under gravity, revealing the lockup behind. No bands, no box.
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
      x.save(); x.translate(W / 2, H / 2); const sc = lerp(1.05, 1, eo5(K(l, brk, 1.3))); x.scale(sc, sc); x.translate(-W / 2, -H / 2); finalLock(Math.max(0, l - brk) * 0.35, t); /* R33 G15: only the dark board shows behind the falling glass; the reveal plays once it has fallen */ x.restore();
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
    S.push({ id: 'final', d: 4.4, f: (l, t) => finalLock(l + 0.58, t) });
    let shPane = null; const paneFor = () => { if (shPane) return shPane; shPane = mk(W, H); const old = x; x = shPane.getContext('2d'); endMsg(3.4, 3.4); x = old; return shPane; };

    // ---------- timeline ----------
    // Owner (end-of-home p.7): "so dead, barely moving, slow; I want the bold techy poom-pam of the Shop and Teardown ads".
    // Tempo: every scene without a recording plays faster (SP = how many film-seconds pass per real second), cuts are hard
    // and every scene lands with a punch (zoom settle, shake, glitch slices, flash, shock ring).
    S.forEach((s) => { const w = WORDS[s.id], f0 = s.f; if (w) s.f = (l, t) => { curW = [w[0], l, w[1]]; try { f0(l, t); } finally { curW = null; } }; });
    const SP = { logo: 1.4, rw: 1.35, bcount: 1.5, grades: 1.5, makers: 1.5, samsoom: 1.5, endmsg: 1.35, shatter: 1.0, final: 1.0 };
    const TR = 0.14; let TOT = 0; S.forEach((s) => { s.sp = SP[s.id] || (s.vid ? 1.3 : 0) || (s.id.indexOf('w-') === 0 ? 1.35 : s.id.indexOf('b-') === 0 ? 1.9 : 1); s.dd = s.d / s.sp; s.t0 = TOT; TOT += s.dd; });
    const sceneAt = (t) => { let i = 0; while (i < S.length - 1 && t >= S[i].t0 + S[i].dd) i++; return i; };
    const render = (s, l, t, ctx) => { const old = x; x = ctx; x.save(); x.setTransform(1, 0, 0, 1, 0, 0); x.clearRect(0, 0, W, H); if (s.id === 'shatter') paneFor(); s.f(l, t); x.restore(); x = old; };
    function draw(t) {
      t = ((t % TOT) + TOT) % TOT; const i = sceneAt(t), s = S[i], r = t - s.t0, l = r * s.sp; RATE = s.vid ? s.sp : 1;
      if (VID && !s.vid && !VID.paused) VID.pause(); if (VID2 && !s.vid && !VID2.paused) VID2.pause();
      // warm up the next recording one second ahead so it is ready on its first frame
      const nx = S[i + 1]; if (VID && nx && nx.vid && !s.vid && l > s.d - 1.5 && VID.readyState >= 1 && !VID.seeking) { const want = nx.id === 'shop1' ? 0.3 : nx.id === 'shop2' ? 7.3 : nx.id === 'custom' ? 30.42 : nx.id === 'device' ? 39.18 : 8.2; if (Math.abs(VID.currentTime - want) > 0.4) VID.currentTime = want; if (nx.id === 'trade') { const v2 = vid2(); if (v2 && v2.readyState >= 1 && !v2.seeking && Math.abs(v2.currentTime - (CLIP.trade + 8.2)) > 0.4) v2.currentTime = CLIP.trade + 8.2; } }
      const prev = i > 0 ? S[i - 1] : null, inTr = prev && l < TR;
      x = main; x.setTransform(1, 0, 0, 1, 0, 0); x.clearRect(0, 0, W, H);
      if (inTr) { // a smooth crossfade, nothing else
        s.f(l, t); let k0 = 0;
        const ko = 1 - sm(0, 0.42, l / TR); k0 = ko; if (prev.vid) { x.globalAlpha = ko; x.drawImage(snap, 0, 0); x.globalAlpha = 1; }
        else { const bc = bufA.getContext('2d'); render(prev, prev.d, t, bc); x.globalAlpha = ko; x.drawImage(bufA, 0, 0); x.globalAlpha = 1; }
      } else s.f(l, t);
      // the punch: lands on every scene start (not the split reveal, which is its own move)
      if (s.id !== 'shatter' && r < 0.55) {
        const pc = bufP.getContext('2d'); pc.setTransform(1, 0, 0, 1, 0, 0); pc.clearRect(0, 0, W, H); pc.drawImage(cv, 0, 0);
        // R36 D4 (owner: "cheap… make it cinematic"): the cut lands as a camera push with a short zoom blur and one anamorphic
        // lens streak across the frame; the old shake and glitch slices read as a broken picture
        const k = Math.exp(-r * 9), sc = 1 + (s.vid ? 0.012 : 0.06) * k;
        x.setTransform(1, 0, 0, 1, 0, 0); x.clearRect(0, 0, W, H); x.save(); x.translate(W / 2, H / 2); x.scale(sc, sc); x.translate(-W / 2, -H / 2); x.drawImage(bufP, 0, 0); x.restore();
        if (!s.vid && k > 0.08) { x.save(); [0.035, 0.07, 0.11].forEach((z, q) => { x.globalAlpha = 0.22 * k * (1 - q * 0.25); const z2 = sc + z * k; x.setTransform(z2, 0, 0, z2, W / 2 * (1 - z2), H / 2 * (1 - z2)); x.drawImage(bufP, 0, 0); }); x.restore(); }
        x.save(); x.globalCompositeOperation = 'lighter'; const fa = Math.exp(-r * 7);
        if (fa > 0.02 && s.id !== 'final') { const sy0 = H * 0.46, sg = x.createLinearGradient(0, 0, W, 0); sg.addColorStop(0, 'rgba(255,214,110,0)'); sg.addColorStop(0.5, 'rgba(255,236,190,' + (0.5 * fa).toFixed(3) + ')'); sg.addColorStop(1, 'rgba(255,214,110,0)'); x.fillStyle = sg; x.fillRect(0, sy0 - 0.35 * u, W, 0.7 * u); glow(W / 2, sy0, 22 * u, '255,226,150', 0.22 * fa); }
        x.restore();
      } else if (!s.vid && s.id !== 'shatter' && s.id !== 'final') {
        // between punches the picture keeps drifting in, so nothing is ever still
        const pc = bufP.getContext('2d'); pc.setTransform(1, 0, 0, 1, 0, 0); pc.clearRect(0, 0, W, H); pc.drawImage(cv, 0, 0);
        const sc = 1 + 0.03 * Math.min(1, r / Math.max(0.5, s.dd)); x.setTransform(1, 0, 0, 1, 0, 0); x.clearRect(0, 0, W, H); x.save(); x.translate(W / 2, H / 2); x.scale(sc, sc); x.translate(-W / 2, -H / 2); x.drawImage(bufP, 0, 0); x.restore();
      }
      if (i === S.length - 1) { const k = sm(s.d - 0.6, s.d, l); if (k > 0) { x.globalAlpha = k; paint('g'); x.globalAlpha = 1; } }
      x = main; grain();
      if (s.vid && l > s.d - 0.8) { const sc = snap.getContext('2d'); sc.clearRect(0, 0, W, H); sc.drawImage(cv, 0, 0); }
    }
    return { draw, hold: (b) => { held = !!b; if (held) { if (VID) VID.pause(); if (VID2) VID2.pause(); } }, dur: TOT, logoT: 1.3, closeStart: 0, closeLen: S[0].dd, scenes: S.map((s) => ({ id: s.id, t0: s.t0, d: s.dd })) };
  }
  window.SEIpadAd = { create };
})();
