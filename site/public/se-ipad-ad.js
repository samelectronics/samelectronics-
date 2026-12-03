/* R16 · the hero iPad's advertisement: a full redesign.
 *
 * Owner (doc 1, then twice more): "the iPad is the biggest thing of the website, it is what you see first. Where is the bold
 * technological energy? Not just text on a black screen: elements coming in, making lights, different animations, not the same
 * entry on every scene; the website advertised fully and professionally; captions small and techy, not huge; boom-pam;
 * filling the screen with different colours; no broken horizontal lines."
 *
 * So this is ten composed scenes, each filling the whole screen with its own layout, colour and ENTRANCE (diagonal wipe, iris,
 * blinds, doors, tiles, zoom, flash...). Real parts (the product renders), real brand marks, the real recorded shop in tilted
 * floating cards, a rotating dot globe with flights, orbiting makers, counters, chips, light blooms, sparks and dust.
 * Type is small and tracked (mono captions, one short title per scene). Canvas only, no filters, so it stays light on phones.
 *
 * API: window.SEIpadAd.create(canvas, { video, logo }) → { draw(t), dur, logoT, closeStart, closeLen }
 */
(function () {
  const Y = '#F7C032', Y2 = '#FFDB6E', G = '#26282B', G2 = '#1E1F21', WHITE = '#F4F2EE';
  const cl = (v) => (v < 0 ? 0 : v > 1 ? 1 : v), K = (t, a, d) => cl((t - a) / d), lerp = (a, b, k) => a + (b - a) * k;
  const eo3 = (k) => 1 - Math.pow(1 - cl(k), 3), eo5 = (k) => 1 - Math.pow(1 - cl(k), 5), eio = (k) => { k = cl(k); return k < 0.5 ? 4 * k * k * k : 1 - Math.pow(-2 * k + 2, 3) / 2; };
  const back = (k) => { k = cl(k); const c1 = 1.70158, c3 = c1 + 1; return 1 + c3 * Math.pow(k - 1, 3) + c1 * Math.pow(k - 1, 2); };
  const hash = (n) => { const s = Math.sin(n * 127.1 + 311.7) * 43758.5453; return s - Math.floor(s); };
  const F = { sg: '"Space Grotesk","IBM Plex Sans Arabic",sans-serif', jb: '"JetBrains Mono","IBM Plex Sans Arabic",monospace' };
  const AR = () => /^(ar|fa|ur)/.test(document.documentElement.lang || '');
  const T = (s) => (window.seI18n && window.seI18n.t ? window.seI18n.t(s) : s);
  function rr(x, X, Yy, w, h, r) { x.beginPath(); x.moveTo(X + r, Yy); x.arcTo(X + w, Yy, X + w, Yy + h, r); x.arcTo(X + w, Yy + h, X, Yy + h, r); x.arcTo(X, Yy + h, X, Yy, r); x.arcTo(X, Yy, X + w, Yy, r); x.closePath(); }
  const BR = ['apple', 'samsung', 'xiaomi', 'huawei', 'google', 'oppo', 'honor', 'redmi', 'poco', 'oneplus', 'realme', 'vivo', 'infinix', 'tecno', 'nokia'];
  const PARTS = [['part-flx', 'FLEX'], ['samsung-sp', 'SCREENS'], ['part-bat', 'BATTERIES'], ['part-cam', 'CAMERAS'], ['part-bcv', 'COVERS'], ['part-board', 'BOARDS']];

  function create(cv, opts) {
    const x = cv.getContext('2d'), W = cv.width, H = cv.height, u = W / 100, VID = opts && opts.video;
    const img = (src) => { const im = new Image(); im.decoding = 'async'; im.src = src; return im; };
    const ok = (im) => im && im.complete && im.naturalWidth;
    const logoM = img('/assets/se-logo-metal-512.webp');
    const logo = img((opts && opts.logo) || '/assets/se-logo-512.webp');
    const brands = BR.map((b) => img('/assets/brands/' + b + '.svg'));
    let lang = null, parts = [];
    const loadParts = () => { lang = AR(); parts = PARTS.map(([id]) => img(window.SE_SHOTS ? window.SE_SHOTS.url(id, 480) : '')); };
    loadParts();

    // ---------- pieces ----------
    const glow = (cx, cy, r, rgb, a, mode) => { const g = x.createRadialGradient(cx, cy, 0, cx, cy, r); g.addColorStop(0, 'rgba(' + rgb + ',' + a + ')'); g.addColorStop(0.45, 'rgba(' + rgb + ',' + a * 0.35 + ')'); g.addColorStop(1, 'rgba(' + rgb + ',0)'); x.save(); x.globalCompositeOperation = mode || 'screen'; x.fillStyle = g; x.fillRect(cx - r, cy - r, r * 2, r * 2); x.restore(); };
    const spark = (cx, cy, s, a, col) => { if (a <= 0 || s <= 0) return; x.save(); x.globalAlpha = cl(a); x.fillStyle = col || '#FFFFFF'; x.beginPath(); x.moveTo(cx, cy - s); x.quadraticCurveTo(cx, cy, cx + s * 0.28, cy); x.quadraticCurveTo(cx, cy, cx, cy + s); x.quadraticCurveTo(cx, cy, cx - s * 0.28, cy); x.quadraticCurveTo(cx, cy, cx, cy - s); x.fill(); x.restore(); };
    const dust = (t, n, seed, rgb, a0) => { for (let i = 0; i < n; i++) { const hx = hash(seed + i), hy = hash(seed + i * 3.1), sp = 0.3 + hash(seed + i * 7) * 0.7, px = ((hx + t * 0.015 * sp) % 1) * W, py = ((hy - t * 0.03 * sp) % 1 + 1) % 1 * H, tw = 0.5 + 0.5 * Math.sin(t * 2 + i); x.fillStyle = 'rgba(' + rgb + ',' + (a0 * tw) + ')'; x.beginPath(); x.arc(px, py, (0.25 + hash(seed + i * 5) * 0.5) * u, 0, 6.283); x.fill(); } };
    // real stage light: a hard-edged cone from a lamp above, falling off with distance, plus the pool it throws on the floor
    const beam = (cx, sway, wTop, wBot, len, rgb, a, t) => { const X0 = cx + Math.sin(t * 0.5 + cx) * sway, g = x.createLinearGradient(0, 0, 0, len); g.addColorStop(0, 'rgba(' + rgb + ',' + a + ')'); g.addColorStop(0.55, 'rgba(' + rgb + ',' + a * 0.4 + ')'); g.addColorStop(1, 'rgba(' + rgb + ',0)'); x.save(); x.globalCompositeOperation = 'lighter'; x.fillStyle = g; x.beginPath(); x.moveTo(X0 - wTop, -2); x.lineTo(X0 + wTop, -2); x.lineTo(X0 + wBot + sway * 0.6, len); x.lineTo(X0 - wBot + sway * 0.6, len); x.closePath(); x.fill(); x.restore(); };
    const vignette = (a) => { const g = x.createRadialGradient(W / 2, H * 0.45, H * 0.3, W / 2, H * 0.5, H * 0.85); g.addColorStop(0, 'rgba(0,0,0,0)'); g.addColorStop(1, 'rgba(0,0,0,' + a + ')'); x.fillStyle = g; x.fillRect(0, 0, W, H); };
    const stage = (t, dark) => { const rgb = dark ? '255,236,180' : '255,255,255'; beam(W * 0.22, 3 * u, 3 * u, 17 * u, H * 0.95, rgb, dark ? 0.2 : 0.3, t); beam(W * 0.78, 3 * u, 3 * u, 17 * u, H * 0.95, rgb, dark ? 0.2 : 0.3, t + 2); beam(W * 0.5, 2 * u, 1.5 * u, 11 * u, H * 0.8, rgb, dark ? 0.12 : 0.2, t + 4);
      if (dark) { const f = x.createRadialGradient(W / 2, H * 0.97, 0, W / 2, H * 0.97, W * 0.7); f.addColorStop(0, 'rgba(255,226,150,.26)'); f.addColorStop(1, 'rgba(255,226,150,0)'); x.save(); x.translate(0, 0); x.fillStyle = f; x.fillRect(0, H * 0.7, W, H * 0.3); x.restore(); }
      vignette(dark ? 0.55 : 0.18); };
    // rebuilt backgrounds: the footer film's graphite room (soft radial, one slow beam, vignette) + a bold halftone that fills the page
    const halftone = (cx, cy, R, col, a, step) => { x.save(); x.fillStyle = col; x.globalAlpha = a; const st = (step || 2.7) * u; for (let gy = 0, r = 0; gy < H + st; gy += st, r++) for (let gx = (r % 2) * st / 2; gx < W + st; gx += st) { const d = Math.hypot(gx - cx, gy - cy) / R; if (d >= 1) continue; const rad = Math.pow(1 - d, 1.25) * st * 0.62; if (rad < 0.25) continue; x.beginPath(); x.arc(gx, gy, rad, 0, 6.2832); x.fill(); } x.restore(); };
    const sweep = (t, rgb, a) => { const per = 7, k = ((t % per) / per), X0 = lerp(-W * 0.5, W * 1.4, k), g = x.createLinearGradient(X0 - W * 0.3, 0, X0 + W * 0.3, 0); g.addColorStop(0, 'rgba(' + rgb + ',0)'); g.addColorStop(0.5, 'rgba(' + rgb + ',' + a + ')'); g.addColorStop(1, 'rgba(' + rgb + ',0)'); x.save(); x.transform(1, 0, -0.3, 1, H * 0.15, 0); x.fillStyle = g; x.fillRect(-W, 0, W * 3, H); x.restore(); };
    const bgDark = (t) => { const g = x.createRadialGradient(W * 0.5, H * 0.45, 0, W * 0.5, H * 0.5, H * 0.75); g.addColorStop(0, '#3A3D41'); g.addColorStop(0.7, '#26282B'); g.addColorStop(1, '#1B1C1F'); x.fillStyle = g; x.fillRect(0, 0, W, H);
      halftone(W * 1.02, H * 1.02, W * 1.15, '#F7C032', 0.2); halftone(-W * 0.02, -H * 0.02, W * 0.8, '#FFFFFF', 0.07); sweep(t, '255,236,190', 0.09); vignette(0.45); };
    const bgYellow = (t) => { const g = x.createLinearGradient(0, 0, W, H); g.addColorStop(0, '#FFD966'); g.addColorStop(0.55, Y); g.addColorStop(1, '#EDB52C'); x.fillStyle = g; x.fillRect(0, 0, W, H);
      halftone(W * 1.02, H * 1.02, W * 1.15, '#26282B', 0.2); halftone(-W * 0.02, -H * 0.02, W * 0.8, '#FFFFFF', 0.28); sweep(t, '255,255,255', 0.2); vignette(0.12); };
    const bgLight = (t) => { const g = x.createLinearGradient(0, 0, 0, H); g.addColorStop(0, '#FFFFFF'); g.addColorStop(1, '#ECE8DF'); x.fillStyle = g; x.fillRect(0, 0, W, H);
      halftone(W * 1.02, H * 1.02, W * 1.15, '#F7C032', 0.5); halftone(-W * 0.02, -H * 0.02, W * 0.8, '#26282B', 0.08); sweep(t, '247,192,50', 0.12); vignette(0.08); };
    const mono = (s, size, col, X, Yy, al, track) => { x.save(); x.font = '600 ' + size + 'px ' + F.jb; x.fillStyle = col; x.textAlign = al || 'center'; x.textBaseline = 'middle'; if ('letterSpacing' in x) x.letterSpacing = (track === undefined ? 0.16 : track) * size + 'px'; x.direction = AR() ? 'rtl' : 'ltr'; x.fillText(s, X, Yy); x.restore(); };
    const sg = (s, size, col, X, Yy, al, wt) => { x.save(); x.font = (wt || 700) + ' ' + size + 'px ' + F.sg; x.fillStyle = col; x.textAlign = al || 'center'; x.textBaseline = 'middle'; x.direction = AR() ? 'rtl' : 'ltr'; x.fillText(s, X, Yy); x.restore(); };
    // shrink a line of type until it fits the width (long words in German, Russian, Malayalam...)
    const fit = (str, size, maxW, wt) => { x.save(); x.font = (wt || 700) + ' ' + size + 'px ' + F.sg; const w = x.measureText(str).width; x.restore(); return w > maxW ? size * maxW / w : size; };
    // colour helpers: a hex mixed toward white (a>0) or black (a<0)
    const shade = (hex, a) => { const n = parseInt(hex.slice(1), 16), r = n >> 16, g = (n >> 8) & 255, b = n & 255, t = a < 0 ? 0 : 255, p = Math.abs(a); return 'rgb(' + Math.round(r + (t - r) * p) + ',' + Math.round(g + (t - g) * p) + ',' + Math.round(b + (t - b) * p) + ')'; };
    // a glossy slab: lit from above, a bright top edge, a dark underside and a thin rim light
    const bevel = (X, Yy, w, h, r, col) => { x.save(); const g = x.createLinearGradient(0, Yy, 0, Yy + h); g.addColorStop(0, shade(col, 0.2)); g.addColorStop(0.55, col); g.addColorStop(1, shade(col, -0.28)); x.fillStyle = g; rr(x, X, Yy, w, h, r); x.fill(); x.shadowColor = 'transparent'; x.clip();
      const hg = x.createLinearGradient(0, Yy, 0, Yy + h * 0.55); hg.addColorStop(0, 'rgba(255,255,255,.34)'); hg.addColorStop(1, 'rgba(255,255,255,0)'); x.fillStyle = hg; x.fillRect(X, Yy, w, h * 0.55); x.restore();
      x.save(); x.strokeStyle = 'rgba(255,255,255,.3)'; x.lineWidth = Math.max(1, 0.16 * u); rr(x, X + 0.08 * u, Yy + 0.08 * u, w - 0.16 * u, h - 0.16 * u, r); x.stroke(); x.restore(); };
    const chip = (s, X, Yy, o) => { o = o || {}; const fs = (o.fs || 2.6) * u; x.save(); x.font = '700 ' + fs + 'px ' + F.jb; const w = x.measureText(s).width + fs * 1.9, h = fs * 2.2; x.translate(X, Yy); x.rotate(o.rot || 0); const sc = o.sc === undefined ? 1 : o.sc; x.scale(sc, sc); x.globalAlpha = cl(o.a === undefined ? 1 : o.a);
      const col = o.bg || Y; glow(0, 0, w * 0.75, col.startsWith('#') ? (parseInt(col.slice(1, 3), 16) + ',' + parseInt(col.slice(3, 5), 16) + ',' + parseInt(col.slice(5, 7), 16)) : '247,192,50', 0.35);
      x.shadowColor = 'rgba(0,0,0,.45)'; x.shadowBlur = 2.6 * u; x.shadowOffsetY = 0.9 * u; bevel(-w / 2, -h / 2, w, h, h / 2, col.startsWith('#') ? col : Y);
      if (o.dot) { x.fillStyle = o.dot; x.beginPath(); x.arc(-w / 2 + fs * 0.95, 0, fs * 0.28, 0, 6.283); x.fill(); }
      x.fillStyle = o.fg || G; x.textAlign = 'center'; x.textBaseline = 'middle'; x.fillText(s, o.dot ? fs * 0.45 : 0, fs * 0.06); x.restore(); return w; };
    // soft volumetric light shafts falling from above
    const shafts = (t, rgb, a) => { x.save(); x.globalCompositeOperation = 'screen'; for (let i = 0; i < 3; i++) { const ax = W * (0.25 + i * 0.25) + Math.sin(t * 0.45 + i * 2) * W * 0.06, sp = W * (0.09 + 0.03 * Math.sin(t * 0.6 + i)), g = x.createLinearGradient(ax, 0, ax + (i - 1) * W * 0.12, H * 0.85); g.addColorStop(0, 'rgba(' + rgb + ',' + a + ')'); g.addColorStop(1, 'rgba(' + rgb + ',0)'); x.fillStyle = g; x.beginPath(); x.moveTo(ax - sp * 0.15, 0); x.lineTo(ax + sp * 0.15, 0); x.lineTo(ax + (i - 1) * W * 0.12 + sp * 1.6, H * 0.85); x.lineTo(ax + (i - 1) * W * 0.12 - sp * 1.6, H * 0.85); x.closePath(); x.fill(); } x.restore(); };
    // Put the actual Shop recording front-on so the interface stays readable in the Hero.
    function card(from, speed, elapsed, cx, cy, alpha, opt) {
      opt = opt || {};
      const video = VID;
      const metadata = video && video.readyState >= 1 && video.videoWidth > 0;
      const ratio = metadata ? video.videoWidth / video.videoHeight : 880 / 1244;
      const w = Math.min(W * 0.94, H * 0.94 * ratio), h = w / ratio;
      if (metadata) {
        const wanted = (opt.seg || 0) + elapsed;
        if (video.playbackRate !== 1) video.playbackRate = 1;
        if (!video.seeking && Math.abs(video.currentTime - wanted) > 0.6) video.currentTime = wanted;
        if (video.paused) video.play().catch(() => {});
      }
      x.save();
      x.globalAlpha = cl(alpha);
      { const en = eo5(K(elapsed, 0, 0.7)), fl = Math.sin(elapsed * 1.3) * 0.5 * u, z = opt.zoom ? 1 + (opt.zoom - 1) * eio(K(elapsed, opt.zt || 1.0, 1.0)) * (1 - 0.6 * K(elapsed, (opt.zt || 1.0) + 2.2, 1.2)) : 1;
        x.translate(cx + (1 - en) * 14 * u, cy + (1 - cl(alpha)) * 2 * u + (1 - en) * 22 * u + fl); x.rotate((1 - en) * 0.09 + Math.sin(elapsed * 0.8) * 0.004); const sc0 = 0.82 + 0.18 * en; x.scale(sc0 * z, sc0 * z);
        if (opt.focus && z > 1) x.translate(-(opt.focus[0] - 0.5) * w * (z - 1) * 0.9, -(opt.focus[1] - 0.5) * h * (z - 1) * 0.9); }
      x.shadowColor = 'rgba(38,40,43,.32)';
      x.shadowBlur = 4 * u;
      x.shadowOffsetY = 2 * u;
      x.fillStyle = G;
      rr(x, -w / 2 - u, -h / 2 - u, w + 2 * u, h + 2 * u, 3 * u);
      x.fill();
      x.shadowColor = 'transparent';
      rr(x, -w / 2, -h / 2, w, h, 2 * u);
      x.clip();
      if (metadata && video.readyState >= 2) x.drawImage(video, -w / 2, -h / 2, w, h);
      else { x.fillStyle = '#2E3033'; x.fillRect(-w / 2, -h / 2, w, h); const sy = ((elapsed * 0.9) % 1) * h - h / 2; x.fillStyle = 'rgba(247,192,50,.14)'; x.fillRect(-w / 2, sy - 3 * u, w, 6 * u); }
      { const sw = K(elapsed, 0.5, 0.9); if (sw > 0 && sw < 1) { const sx = (sw * 2.6 - 1.3) * w, g = x.createLinearGradient(sx - w * 0.2, -h / 2, sx + w * 0.2, h / 2); g.addColorStop(0, 'rgba(255,255,255,0)'); g.addColorStop(0.5, 'rgba(255,255,255,.22)'); g.addColorStop(1, 'rgba(255,255,255,0)'); x.fillStyle = g; x.fillRect(-w / 2, -h / 2, w, h); } }
      x.restore();
    }
    // the brand marks are dark artwork: tint them white once for the graphite tiles
    const tints = {}; const tinted = (i) => { if (tints[i]) return tints[i]; const im = brands[i]; if (!ok(im)) return null; const w = 320, h = Math.max(8, Math.round(w * (im.naturalHeight || 100) / (im.naturalWidth || 300))), c = document.createElement('canvas'); c.width = w; c.height = h; const g = c.getContext('2d'); g.drawImage(im, 0, 0, w, h); g.globalCompositeOperation = 'source-in'; g.fillStyle = '#FFFFFF'; g.fillRect(0, 0, w, h); tints[i] = c; return c; };
    const logoAt = (cx, cy, s, a) => { if (!ok(logo)) return; x.save(); x.globalAlpha = cl(a === undefined ? 1 : a); x.drawImage(logo, cx - s / 2, cy - s / 2, s, s); x.restore(); };
    const counter = (v, k) => Math.round(v * eo5(k)).toLocaleString('en-US');

    // a ring of fine HUD tick marks that draws itself (replaces the orbiting stars)
    const ticks = (cx, cy, R, l, k) => { if (k <= 0) return; x.save(); x.lineWidth = 0.3 * u; for (let i = 0; i < 72; i++) { const a = i / 72 * 6.283 - Math.PI / 2, on = i / 72 < eo5(k), long = i % 6 === 0, r0 = R * 1.34, r1 = r0 + (long ? 2.6 : 1.2) * u; if (!on) continue; x.strokeStyle = long ? 'rgba(247,192,50,.95)' : 'rgba(255,255,255,.35)'; x.beginPath(); x.moveTo(cx + Math.cos(a) * r0, cy + Math.sin(a) * r0); x.lineTo(cx + Math.cos(a) * r1, cy + Math.sin(a) * r1); x.stroke(); } x.restore(); };
    // fine circuit traces with a light pulse running along them, two directions
    const circuit = (t, col, a0) => { x.save(); x.lineWidth = 0.35 * u; for (let r = 0; r < 6; r++) { const dir = r % 2 ? 1 : -1, y = H * (0.3 + r * 0.115), x0 = ((r * 17) % 40) * u, jog = (r % 2 ? 1 : -1) * 3 * u; x.strokeStyle = col; x.globalAlpha = a0; x.beginPath(); x.moveTo(0, y); x.lineTo(x0 + 10 * u, y); x.lineTo(x0 + 10 * u + 3 * u, y + jog); x.lineTo(W, y + jog); x.stroke(); x.fillStyle = col; x.beginPath(); x.arc(x0 + 13 * u, y + jog, 0.9 * u, 0, 6.283); x.fill(); const px = (((t * 40 * u * dir) + r * 31 * u) % W + W) % W; x.globalAlpha = 1; glow(px, px < x0 + 11 * u ? y : y + jog, 4 * u, col === Y ? '247,192,50' : '38,40,43', 0.7); } x.restore(); };
    // ---------- the ten scenes ----------
    const S = [];
    // 1 · INTRO (also the pre-language loop): the emblem builds itself from light
    S.push({ d: 2.4, f: (l, t) => {
      bgDark(t); const cx = W / 2, cy = H * 0.5, k = back(K(l, 0.05, 0.55)), R = 21 * u;
      glow(cx, cy, 38 * u * k, '247,192,50', 0.55); ticks(cx, cy, R, l, K(l, 0.1, 0.8));
      x.save(); x.strokeStyle = Y; x.lineWidth = 0.9 * u; x.lineCap = 'round'; x.shadowColor = Y; x.shadowBlur = 3 * u; x.beginPath(); x.arc(cx, cy, R * 1.02, -Math.PI / 2, -Math.PI / 2 + 6.283 * eio(K(l, 0.15, 1.1))); x.stroke(); x.restore();
      logoAt(cx, cy, R * 1.9 * Math.max(0.01, k), K(l, 0.05, 0.3));
      const ty = cy + R * 1.6; x.save(); x.globalAlpha = eo3(K(l, 0.9, 0.4)); sg('SAM ELECTRONICS', 4.4 * u, '#FFFFFF', cx, ty + (1 - eo3(K(l, 0.9, 0.4))) * 2 * u); mono(T('QUALITY · WARRANTY · PRICE'), 2 * u, Y, cx, ty + 4.6 * u); x.restore(); } });
    // 2 · THE PARTS, burst around a counter (diagonal wipe in)
    S.push({ d: 3.0, in: 'wipe', f: (l, t) => {
      bgYellow(t); const cx = W / 2, cy = H * 0.5;
      glow(cx, cy, 34 * u, '255,255,255', 0.5);
      parts.forEach((im, i) => { const a = -Math.PI / 2 + (i / 6) * 6.283, R = (i % 2 ? 32 : 37) * u, st = 0.1 + i * 0.12, k = back(K(l, st, 0.55)), px = cx + Math.cos(a) * R * 0.92, py = cy + Math.sin(a) * R * 1.05, s = 25 * u * k, fl = Math.sin(t * 1.6 + i) * 0.8 * u;
        const sx = cx + Math.cos(a) * 80 * u, sy = cy + Math.sin(a) * 90 * u, ex = lerp(sx, px, eo5(K(l, st, 0.5))), ey = lerp(sy, py, eo5(K(l, st, 0.5))) + fl;
        glow(ex, ey + s * 0.1, s * 0.75, '255,255,255', 0.55 * k); x.save(); x.fillStyle = 'rgba(80,50,0,' + 0.28 * k + ')'; x.beginPath(); x.ellipse(ex, ey + s * 0.5, s * 0.34, s * 0.07, 0, 0, 6.283); x.fill(); x.restore(); x.save(); x.translate(ex, ey); x.rotate((1 - eo3(K(l, st, 0.6))) * (i % 2 ? 2.2 : -2.2)); x.shadowColor = 'rgba(80,50,0,.4)'; x.shadowBlur = 3 * u; x.shadowOffsetY = 1.4 * u; if (ok(im)) x.drawImage(im, -s / 2, -s / 2, s, s); x.restore();
        chip(T(PARTS[i][1]), ex, ey + s * 0.5 + 1.4 * u, { fs: 1.9, a: K(l, st + 0.3, 0.25), bg: i % 2 ? G : '#FFFFFF', fg: i % 2 ? Y : G }); spark(ex + s * 0.3, ey - s * 0.3, 2.4 * u * Math.sin(Math.PI * K(l, st + 0.45, 0.4)), 1, '#FFFFFF'); });
      sg(counter(614, K(l, 0.2, 1.4)), 15 * u, G, cx, cy - 1.4 * u); mono(T('PARTS'), 2.2 * u, 'rgba(38,40,43,.75)', cx, cy + 7.4 * u); } });
    // Shop search, grade selection and ordering each get a dedicated shot.
    // caption: a smooth graphite shade rises from the bottom and the line sits in the site's own type (mono eyebrow, Space Grotesk headline, yellow underline)
    const caption = (l, eyebrow, head, d) => {
      const k = eo5(K(l, 0.15, 0.7)), out = 1 - K(l, d - 0.35, 0.3), a = k * out, sh = H * 0.36;
      x.save(); x.globalAlpha = a; const g = x.createLinearGradient(0, H - sh, 0, H); g.addColorStop(0, 'rgba(38,40,43,0)'); g.addColorStop(0.45, 'rgba(38,40,43,.82)'); g.addColorStop(1, 'rgba(30,31,33,.97)'); x.fillStyle = g; x.fillRect(0, H - sh, W, sh); x.restore();
      const rise = (1 - k) * 3 * u, X0 = W * 0.08;
      x.save(); x.globalAlpha = a; mono(T(eyebrow), 1.9 * u, Y, X0, H * 0.845 + rise, 'left', 0.16); sg(T(head), 5.2 * u, '#FFFFFF', X0, H * 0.905 + rise, 'left', 700);
      x.font = '700 ' + 5.2 * u + 'px ' + F.sg; const tw = x.measureText(T(head)).width; x.fillStyle = Y; x.fillRect(X0, H * 0.905 + rise + 3.6 * u, Math.min(tw, W * 0.84) * eo5(K(l, 0.45, 0.6)), 0.7 * u); x.restore();
    };
    // two sets of fine tech lines running in opposite directions behind the device
    const tracks = (t) => { x.save(); x.lineWidth = 0.28 * u; for (let r = 0; r < 9; r++) { const dir = r % 2 ? 1 : -1, y = H * (0.06 + r * 0.105), off = ((t * 14 * u * dir) % (30 * u) + 30 * u) % (30 * u); x.strokeStyle = r % 3 === 0 ? 'rgba(247,192,50,.35)' : 'rgba(255,255,255,.09)'; x.setLineDash([9 * u, 21 * u]); x.lineDashOffset = -off; x.beginPath(); x.moveTo(0, y); x.lineTo(W, y); x.stroke(); } x.restore(); };
    const callout = (txt, X, Yy, a, col) => { if (a <= 0) return; const k = back(a); x.save(); x.translate(X, Yy); x.scale(k, k); chip(txt, 0, 0, { fs: 2.3, bg: col || Y, fg: G, a: 1 }); x.restore(); };
    // the bold tech headline of the shop header: mono eyebrow with its line, two big rows entering from opposite sides, a yellow scan beam, corner brackets
    const hud = (l, eyebrow, head, d) => {
      const out = 1 - K(l, d - 0.35, 0.3), words = T(head).split(' '), half = Math.ceil(words.length / 2), r1 = words.slice(0, half).join(' '), r2 = words.slice(half).join(' ') || ' ', X0 = W * 0.07, rtl = AR();
      x.save(); x.globalAlpha = out;
      const e1 = eo5(K(l, 0.05, 0.5)), e2 = eo5(K(l, 0.2, 0.5)), ea = eo3(K(l, 0, 0.4));
      x.save(); x.globalAlpha = out * ea; x.fillStyle = Y; x.fillRect(rtl ? W - X0 - 9 * u : X0, H * 0.06, 9 * u * ea, 0.35 * u); mono(T(eyebrow), 2.4 * u, Y, rtl ? W - X0 - 11 * u : X0 + 11 * u, H * 0.06, rtl ? 'right' : 'left', 0.2); x.restore();
      x.save(); x.globalAlpha = out * Math.min(1, e1 * 2); x.translate((rtl ? 1 : -1) * (1 - e1) * W * 0.9, 0); sg(r1, fit(r1, 8.4 * u, W - 2 * X0), '#FFFFFF', rtl ? W - X0 : X0, H * 0.125, rtl ? 'right' : 'left', 700); x.restore();
      x.save(); x.globalAlpha = out * Math.min(1, e2 * 2); x.translate((rtl ? -1 : 1) * (1 - e2) * W * 0.9, 0); sg(r2, fit(r2, 8.4 * u, W - 2 * X0), Y, rtl ? W - X0 : X0, H * 0.19, rtl ? 'right' : 'left', 700); x.restore();
      x.restore(); };
    // the shop footage, pre-cut in play order at the speed each scene uses (one seek per scene, then it simply plays)
    const CLIPS = [[0, 1.15, 4.1], [11, 1.15, 4.1], [16.5, 1.1, 4.1], [22.32, 1, 4.1], [32.27, 1.8, 5], [49.57, 1, 6.4]];
    const segOf = (from) => { let a = 0; for (const c of CLIPS) { if (c[0] === from) return a; a += c[2]; } return 0; };
    // the shop clips live in a custom tech box: chamfered frame, window bar, hard colour shadow, a sticker caption and floating callout chips
    const BG = { y: ['#F7C032', '#E5A81C'], v: ['#7C3AED', '#4C1D95'], o: ['#FB923C', '#EA580C'], g: ['#22C55E', '#15803D'], w: ['#F4F2EE', '#DAD5C8'], b: ['#38BDF8', '#0369A1'] };
    const twoTone = (t, c) => { x.fillStyle = c[0]; x.fillRect(0, 0, W, H); x.fillStyle = c[1]; x.beginPath(); x.moveTo(W * 0.38, 0); x.lineTo(W, 0); x.lineTo(W, H); x.lineTo(W * 0.72 - 20 * u, H); x.closePath(); x.globalAlpha = 0.55; x.fill(); x.globalAlpha = 1; glow(W * 0.15, H * 0.1, 60 * u, '255,255,255', 0.35, 'screen'); glow(W * 0.9, H * 0.95, 50 * u, '0,0,0', 0.25, 'source-over'); };
    const chamfer = (X, Yy, w, h, c) => { x.beginPath(); x.moveTo(X + c, Yy); x.lineTo(X + w, Yy); x.lineTo(X + w, Yy + h - c); x.lineTo(X + w - c, Yy + h); x.lineTo(X, Yy + h); x.lineTo(X, Yy + c); x.closePath(); };
    const boxCard = (elapsed, opt) => {
      const video = VID, metadata = video && video.readyState >= 1 && video.videoWidth > 0, ratio = metadata ? video.videoWidth / video.videoHeight : 880 / 1244, bw = 76 * u, bh = 96 * u, cx = W / 2, cy = H * 0.47, en = back(K(elapsed, 0, 0.5)), bar = 6.4 * u, inset = 1.1 * u;
      if (metadata) { const wanted = (opt.seg || 0) + elapsed; if (video.playbackRate !== 1) video.playbackRate = 1; if (!video.seeking && Math.abs(video.currentTime - wanted) > 0.6) video.currentTime = wanted; if (video.paused) video.play().catch(() => {}); }
      x.save(); x.translate(cx, cy + (1 - en) * 30 * u + Math.sin(elapsed * 1.3) * 0.6 * u); x.rotate((1 - en) * -0.12 + Math.sin(elapsed * 0.8) * 0.004); x.scale(0.7 + 0.3 * en, 0.7 + 0.3 * en); x.globalAlpha = Math.min(1, en * 1.6);
      const X0 = -bw / 2, Y0 = -bh / 2, ch = 5 * u;
      x.fillStyle = opt.shadow || G; chamfer(X0 + 2.4 * u, Y0 + 2.4 * u, bw, bh, ch); x.fill();
      x.fillStyle = G; chamfer(X0, Y0, bw, bh, ch); x.fill();
      x.strokeStyle = Y; x.lineWidth = 0.5 * u; chamfer(X0 + 0.3 * u, Y0 + 0.3 * u, bw - 0.6 * u, bh - 0.6 * u, ch); x.stroke();
      [Y, '#FFFFFF', opt.accent || '#FB923C'].forEach((c, q) => { x.fillStyle = c; x.beginPath(); x.arc(X0 + (7 + q * 3.4) * u, Y0 + bar / 2, 0.95 * u, 0, 6.283); x.fill(); });
      mono('SAMELECTRONICS · SHOP', 1.7 * u, 'rgba(255,255,255,.7)', X0 + bw - 4 * u, Y0 + bar / 2 + 0.1 * u, 'right', 0.18);
      x.save(); chamfer(X0 + inset, Y0 + bar, bw - 2 * inset, bh - bar - inset, ch * 0.7); x.clip();
      const aw = bw - 2 * inset, ah = bh - bar - inset, vw = aw, vh = aw / ratio, z = opt.zoom ? 1 + (opt.zoom - 1) * 0.5 * eio(K(elapsed, opt.zt || 1.0, 1.0)) * (1 - 0.6 * K(elapsed, (opt.zt || 1.0) + 2.2, 1.2)) : 1, fy = opt.focus ? opt.focus[1] : 0.2, fxp = opt.focus ? opt.focus[0] : 0.5;
      x.translate(X0 + inset + aw / 2, Y0 + bar + ah / 2); x.scale(z, z); x.translate(-(fxp - 0.5) * vw * (z - 1) * 0.9, -(fy - 0.5) * vh * (z - 1) * 0.9 - (vh - ah) * (0.5 - Math.min(0.5, fy)) * 0.8);
      if (metadata && video.readyState >= 2) x.drawImage(video, -vw / 2, -vh / 2, vw, vh); else { x.fillStyle = '#2E3033'; x.fillRect(-vw / 2, -vh / 2, vw, vh); const sy = ((elapsed * 0.9) % 1) * ah - ah / 2; x.fillStyle = 'rgba(247,192,50,.14)'; x.fillRect(-vw / 2, sy - 3 * u, vw, 6 * u); }
      x.restore();
      // a bright sweep as the box lands
      { const sw = K(elapsed, 0.45, 0.8); if (sw > 0 && sw < 1) { x.save(); chamfer(X0, Y0, bw, bh, ch); x.clip(); const sx = (sw * 2.4 - 1.2) * bw, g = x.createLinearGradient(sx - bw * 0.2, Y0, sx + bw * 0.2, Y0 + bh); g.addColorStop(0, 'rgba(255,255,255,0)'); g.addColorStop(0.5, 'rgba(255,255,255,.3)'); g.addColorStop(1, 'rgba(255,255,255,0)'); x.fillStyle = g; x.fillRect(X0, Y0, bw, bh); x.restore(); } }
      x.restore();
    };
    const sticker = (elapsed, eyebrow, head, dur, c) => {
      const k = back(K(elapsed, 0.45, 0.45)), out = 1 - K(elapsed, dur - 0.3, 0.3), a = Math.min(1, k * 2) * out; if (a <= 0) return; const txt = T(head), fs = fit(txt, 5.4 * u, 66 * u, 800); x.font = '800 ' + fs + 'px ' + F.sg; const w = x.measureText(txt).width + 9 * u, h = fs + 8 * u;
      x.save(); x.globalAlpha = a; x.translate(W * 0.5, H * 0.47 + 48 * u + 2 * u + (1 - k) * 10 * u); x.rotate(-0.035); x.scale(0.8 + 0.2 * k, 0.8 + 0.2 * k);
      x.fillStyle = G; x.fillRect(-w / 2 + 1.6 * u, -h / 2 + 1.6 * u, w, h); x.fillStyle = '#FFFFFF'; x.fillRect(-w / 2, -h / 2, w, h); x.fillStyle = c; x.fillRect(-w / 2, -h / 2, 1.6 * u, h);
      mono(T(eyebrow), 1.7 * u, 'rgba(38,40,43,.7)', -w / 2 + 4 * u, -h / 2 + 3 * u, 'left', 0.18); sg(txt, fs, G, -w / 2 + 4 * u, h / 2 - 5.2 * u, 'left', 800); x.restore();
    };
    const shopShot = (from, eyebrow, head, speed, dur, opt) => ({ seg: segOf(from),
      d: dur || 4.1,
      f: (elapsed, t) => {
        opt = opt || {}; opt.seg = segOf(from); const c = BG[opt.bg || 'y']; twoTone((t || 0), c);
        boxCard(elapsed, { seg: opt.seg, zoom: opt.zoom, zt: opt.zt, focus: opt.focus, shadow: opt.bg === 'w' ? Y : G, accent: c[0] });
        (opt.callouts || []).forEach(([at, txt, fx, fy, col]) => { const a = K(elapsed, at, 0.3) * (1 - K(elapsed, at + 1.5, 0.3)); callout(txt, W * fx, H * fy - (1 - eo3(K(elapsed, at, 0.5))) * 3 * u, a, col); });
        sticker(elapsed, eyebrow, head, dur || 4.1, c[0] === '#F4F2EE' ? Y : c[0]);
      },
    });
    // shared bold pieces: giant ghost marquees running in opposite directions, and the graphite header band that carries the shop-style headline
    const marquee = (txt, yy, size, dir, t, col, alpha, fill) => { fill = true; x.save(); x.font = '800 ' + size + 'px ' + F.sg; x.textBaseline = 'middle'; x.textAlign = 'left'; const s = txt + '  ·  ', w = x.measureText(s).width, off = (((t * 9 * u * dir) % w) + w) % w; x.globalAlpha = alpha; if (fill) x.fillStyle = col; else { x.strokeStyle = col; x.lineWidth = 0.35 * u; } for (let q = -1; q * w - off < W + w; q++) { const px = q * w - off; if (fill) x.fillText(s, px, yy); else x.strokeText(s, px, yy); } x.restore(); };
    // THE BRANDS as a slam: the whole screen floods yellow / graphite, a colour slab wipes in, the name hits at full width, the real count counts up
    const BRC = { apple: '#3A3C40', samsung: '#1428A0', xiaomi: '#FF6900', redmi: '#E3382B', poco: '#1B1B1B', huawei: '#CF0A2C', honor: '#0A8FD6', oppo: '#1D8F4F' };
    const BRN = { apple: 'APPLE', samsung: 'SAMSUNG', xiaomi: 'XIAOMI', redmi: 'REDMI', poco: 'POCO', huawei: 'HUAWEI', honor: 'HONOR', oppo: 'OPPO' };
    const BRP = { apple: 210, samsung: 84, xiaomi: 34, redmi: 45, poco: 34, huawei: 38, honor: 32, oppo: 32 };
    const BEAT = 0.5, BIDS = Object.keys(BRC), WALL = 0.3 + 8 * BEAT, ALLB = ['APPLE', 'SAMSUNG', 'XIAOMI', 'REDMI', 'POCO', 'HUAWEI', 'HONOR', 'OPPO', 'GOOGLE', 'ONEPLUS', 'REALME', 'VIVO', 'INFINIX', 'TECNO', 'NOKIA'];
    const brandBeat = {
      d: WALL + 2.3, in: 'iris', f: (l, t) => {
        const n = Math.min(8, Math.max(0, Math.floor((l - 0.3) / BEAT) + 1)), wall = l >= WALL;
        if (!wall) {
          const j = Math.max(0, n - 1), b = BIDS[j], ll = l - 0.3 - j * BEAT, yel = j % 2 === 0, col = BRC[b], bi = BR.indexOf(b);
          if (yel) bgYellow(t); else bgDark(t);
          marquee(BRN[b], H * 0.4, 20 * u, j % 2 ? 1 : -1, l, yel ? G : '#FFFFFF', yel ? 0.16 : 0.12, false); marquee(BRN[b], H * 0.72, 20 * u, j % 2 ? -1 : 1, l, yel ? G : '#FFFFFF', yel ? 0.16 : 0.12, false);
          let shx = 0, shy = 0; if (ll > 0 && ll < 0.3) { const a = (1 - ll / 0.3) * 1.3 * u; shx = Math.sin(ll * 90) * a; shy = Math.cos(ll * 80) * a; }
          x.save(); x.translate(shx, shy);
          const wk = eo5(K(ll, 0, 0.18)), cy = H * 0.5, sh = 56 * u, sk = 7 * u; 
          x.save(); x.beginPath(); const x1 = (j % 2 ? W * (1 - wk) : 0) - sk, x2 = (j % 2 ? W : W * wk) + sk; x.moveTo(x1 + sk, cy - sh / 2); x.lineTo(x2 + sk, cy - sh / 2); x.lineTo(x2 - sk, cy + sh / 2); x.lineTo(x1 - sk, cy + sh / 2); x.closePath(); const sg0 = x.createLinearGradient(0, cy - sh / 2, 0, cy + sh / 2); sg0.addColorStop(0, shade(col, 0.15)); sg0.addColorStop(1, shade(col, -0.2)); x.fillStyle = sg0; x.shadowColor = 'rgba(0,0,0,.45)'; x.shadowBlur = 3 * u; x.shadowOffsetY = 1.2 * u; x.fill(); x.shadowColor = 'transparent'; x.strokeStyle = yel ? G : Y; x.lineWidth = 0.7 * u; x.stroke(); x.restore();
          const k = back(K(ll, 0.05, 0.25)), name = BRN[b], fs = fit(name, 19 * u, W * 0.84, 800);
          x.save(); x.translate(W / 2, cy + 12 * u); x.scale(lerp(1.5, 1, k), lerp(1.5, 1, k)); x.globalAlpha = Math.min(1, k * 2); sg(name, fs, '#FFFFFF', 0, 0, 'center', 800); x.restore();
          const im = tinted(bi); if (im) { const ik = back(K(ll, 0.1, 0.25)); let iw = 30 * u, ih = iw * (im.height / im.width); if (ih > 12 * u) { ih = 12 * u; iw = ih * (im.width / im.height); } iw *= ik; ih *= ik; x.drawImage(im, W / 2 - iw / 2, cy - sh / 2 + 6 * u + (12 * u - ih) / 2, iw, ih); }
          const ck = K(ll, 0.15, 0.3); if (ck > 0) { const pw = 40 * u, ph = 8 * u, py = cy + sh / 2 + 6 * u; x.save(); x.translate(W / 2, py + ph / 2); x.scale(back(ck), back(ck)); x.fillStyle = yel ? G : Y; rr(x, -pw / 2, -ph / 2, pw, ph, ph / 2); x.fill(); mono(counter(BRP[b], K(ll, 0.15, 0.4)) + ' ' + T('PARTS'), 3.6 * u, yel ? Y : G, 0, 0.1 * u, 'center', 0.12); x.restore(); }
          mono('0' + (j + 1) + ' / 08', 2.6 * u, yel ? G : Y, W * 0.93, H * 0.1, 'right', 0.2);
          if (ll > 0 && ll < 0.7) { const q2 = K(ll, 0, 0.7); for (let q = 0; q < 14; q++) { const a = q / 14 * 6.283 + j, d0 = (14 + hash(q + j * 9) * 40) * u * eo3(q2); spark(W / 2 + Math.cos(a) * d0 * 1.3, cy + Math.sin(a) * d0 * 0.6, (0.9 + hash(q) * 1.4) * u * (1 - q2), 1 - q2, yel ? G : (q % 2 ? Y2 : '#FFFFFF')); } }
          if (ll < 0.12) { x.fillStyle = 'rgba(255,255,255,' + 0.5 * (1 - ll / 0.12) + ')'; x.fillRect(0, 0, W, H); }
          x.restore();
        } else {
          const w = l - WALL; bgDark(t);
          for (let r = 0; r < 8; r++) { const txt = ALLB.slice(r % 2 ? 7 : 0).concat(ALLB.slice(0, r % 2 ? 7 : 0)).join('  ·  '), yy = H * (0.07 + r * 0.124), enter = eo5(K(w, r * 0.05, 0.3)); x.save(); x.globalAlpha = enter; x.translate((r % 2 ? 1 : -1) * (1 - enter) * W, 0); marquee(txt, yy, 11.5 * u, r % 2 ? 1 : -1, l + r, r % 2 ? '#FFFFFF' : Y, r % 2 ? 0.55 : 0.95, r % 2 === 0); x.restore(); }
          const sk2 = K(w, 0.5, 0.3); if (sk2 > 0) { const k = back(sk2); x.save(); x.translate(W / 2, H * 0.5); x.rotate(-0.05); x.scale(lerp(2, 1, k), lerp(2, 1, k)); x.globalAlpha = Math.min(1, sk2 * 3); const bw = 90 * u, bh = 30 * u; x.shadowColor = 'rgba(0,0,0,.6)'; x.shadowBlur = 4 * u; x.fillStyle = Y; rr(x, -bw / 2, -bh / 2, bw, bh, 2 * u); x.fill(); x.shadowColor = 'transparent'; const tx = counter(15, K(w, 0.55, 0.6)) + ' ' + T('BRANDS'); sg(tx, fit(tx, 15 * u, bw - 8 * u, 800), G, 0, -3.5 * u, 'center', 800); mono(T('ALL IN STOCK'), 3.4 * u, G, 0, 8.5 * u, 'center', 0.3); x.restore(); }
          if (sk2 > 0 && sk2 < 1) { x.fillStyle = 'rgba(255,255,255,' + 0.5 * (1 - sk2) + ')'; x.fillRect(0, 0, W, H); }
        }
      } };
    S.push(shopShot(0, 'FIND MY PART', 'Find the exact part.', 1.15, 4.1, { bg: 'y', zoom: 1.2, zt: 1.1, focus: [0.5, 0.28], callouts: [[1.6, 'iPhone 16 Pro', 0.72, 0.2]] }));
    // 4 · THE BRANDS: marks pop in a grid, a yellow highlight runs through them (blinds in)
    S.push({ d: 3.0, in: 'blinds', f: (l, t) => {
      bgLight(t); const cols = 3, rows = 5, tw = 25 * u, th = 17 * u, gx = 3 * u, gy = 2.4 * u, x0 = (W - (cols * tw + (cols - 1) * gx)) / 2, y0 = H * 0.5 - (rows * th + (rows - 1) * gy) / 2 + 1 * u, hi = Math.floor(K(l, 0.6, 2.2) * 15);
      for (let i = 0; i < 15; i++) { const c = i % cols, r = Math.floor(i / cols), st = 0.05 + (c + r) * 0.07, k = back(K(l, st, 0.45)); if (k <= 0) continue; const px = x0 + c * (tw + gx) + tw / 2, py = y0 + r * (th + gy) + th / 2, on = i === hi;
        x.save(); x.translate(px, py); x.rotate((1 - k) * (c - 1) * 0.5); x.scale(k * (on ? 1.06 : 1), k * (on ? 1.06 : 1)); x.shadowColor = 'rgba(38,40,43,.4)'; x.shadowBlur = 2.8 * u; x.shadowOffsetY = 1 * u; if (on) glow(0, 0, tw * 0.9, '247,192,50', 0.7); bevel(-tw / 2, -th / 2, tw, th, 2.6 * u, on ? Y : '#34363A'); x.shadowColor = 'transparent';
        const im = on ? brands[i] : tinted(i); if (im && (im.width || im.naturalWidth)) { const nw = im.naturalWidth || im.width, nh = im.naturalHeight || im.height, iw = tw * 0.62, ih = iw * (nh / nw), cs = Math.min(1, (th * 0.5) / ih); x.globalAlpha = 0.97; x.drawImage(im, -iw * cs / 2, -ih * cs / 2, iw * cs, ih * cs); } x.restore(); }
      sg(counter(15, K(l, 0, 1.1)) + ' ' + T('BRANDS'), 4.2 * u, G, W / 2, H * 0.085); mono(T('ALL IN STOCK'), 2 * u, 'rgba(38,40,43,.7)', W / 2, H * 0.125); } });
    // 5 · THE GRADES as a price chart: each real tag with a bar that grows to its real price, on a light screen so every tag colour reads
    const GL = [['Original', 'Service Pack', 575, 'solid', '#26282B', Y], ['OLED Big', 'Repaired OLED', 385, 'grad', ['#A78BFA', '#7C3AED'], '#FFFFFF'], ['OLED Soft', 'YK', 330, 'solid', Y, G], ['AAA', 'GX', 260, 'ring', '#FFFFFF', G], ['Incell', 'ZY', 195, 'solid', '#E4E5E7', G]];
    S.push({ d: 4.2, in: 'open', f: (l, t) => {
      bgLight(t); glow(W * 0.9, H * 0.08, 55 * u, '247,192,50', 0.5, 'source-over'); glow(W * 0.05, H * 0.95, 45 * u, '124,58,237', 0.18, 'source-over');
      const hk = back(K(l, 0, 0.4)); x.save(); x.translate(W / 2, H * 0.085); x.scale(hk, hk); chip(T('iPhone 16 Pro Max screen'), 0, 0, { fs: 2.6, bg: G, fg: Y, a: 1 }); x.restore();
      const rh = 17 * u, gap = 6.2 * u, y0 = H * 0.15, bx = 34 * u, maxL = 46 * u;
      GL.forEach(([n, sub, pr, kind, bg, fg], i) => { const st = 0.2 + (4 - i) * 0.38, ll = l - st, k = back(K(ll, 0, 0.35)), gr = eo5(K(ll, 0.1, 0.8)); if (ll < 0) return; const py = y0 + i * (rh + gap), top = i === 0;
        x.save(); x.translate(0, py); x.globalAlpha = Math.min(1, k * 2);
        // the real tag
        const tf = 3.5 * u; x.font = '700 ' + tf + 'px ' + F.jb; const tw = x.measureText(T(n)).width + tf * 1.8, th = tf * 2.1, tx = 5 * u, ty = rh * 0.34 - th / 2; x.save(); x.translate(tx + tw / 2, ty + th / 2); x.scale(k, k); x.translate(-tw / 2, -th / 2);
        x.shadowColor = 'rgba(38,40,43,.3)'; x.shadowBlur = 1.6 * u; x.shadowOffsetY = 0.7 * u; if (kind === 'grad') { const g = x.createLinearGradient(0, 0, tw, th); g.addColorStop(0, bg[0]); g.addColorStop(0.6, bg[1]); x.fillStyle = g; } else x.fillStyle = bg; rr(x, 0, 0, tw, th, th / 2); x.fill(); x.shadowColor = 'transparent'; x.strokeStyle = kind === 'ring' ? Y : 'rgba(38,40,43,.25)'; x.lineWidth = kind === 'ring' ? 0.45 * u : 0.25 * u; x.stroke();
        x.fillStyle = fg; x.textAlign = 'left'; x.textBaseline = 'middle'; x.fillText(T(n), tf * 0.9, th / 2 + tf * 0.05); x.restore();
        mono(T(sub), 2.2 * u, 'rgba(38,40,43,.7)', 5.4 * u, rh * 0.78, 'left', 0.12);
        // the bar grows to its price
        const L = Math.max(6 * u, maxL * pr / 575) * gr, bt = rh * 0.34 - 4.2 * u, bhh = 8.4 * u; x.save(); x.shadowColor = 'rgba(38,40,43,.28)'; x.shadowBlur = 1.8 * u; x.shadowOffsetY = 0.8 * u;
        if (kind === 'grad') { const g = x.createLinearGradient(bx, 0, bx + L, 0); g.addColorStop(0, bg[0]); g.addColorStop(1, bg[1]); x.fillStyle = g; } else x.fillStyle = bg; rr(x, bx, bt, L, bhh, bhh / 2); x.fill(); x.shadowColor = 'transparent'; x.strokeStyle = kind === 'ring' ? Y : 'rgba(38,40,43,.25)'; x.lineWidth = kind === 'ring' ? 0.5 * u : 0.25 * u; x.stroke();
        if (top) { x.save(); rr(x, bx, bt, L, bhh, bhh / 2); x.clip(); const sx = bx + (((l * 0.6) % 1.5) - 0.25) * L, g2 = x.createLinearGradient(sx - 5 * u, 0, sx + 5 * u, 0); g2.addColorStop(0, 'rgba(255,255,255,0)'); g2.addColorStop(0.5, 'rgba(255,255,255,.35)'); g2.addColorStop(1, 'rgba(255,255,255,0)'); x.fillStyle = g2; x.fillRect(bx, bt, L, bhh); x.restore(); }
        x.restore();
        // the price chip rides the end of the bar
        const pk = K(ll, 0.55, 0.3); if (pk > 0) { x.save(); x.translate(bx + L + 10 * u, bt + bhh / 2); x.scale(back(pk), back(pk)); chip('AED ' + counter(pr, K(ll, 0.55, 0.7)), 0, 0, { fs: 2.7, bg: G, fg: '#FFFFFF', a: 1, left: true }); x.restore(); }
        x.restore(); });
    } });
    S.push(shopShot(11, 'CHOOSE THE GRADE', 'Pick the grade.', 1.15, 4.1, { bg: 'v', zoom: 1.15, zt: 1.2, focus: [0.5, 0.55], callouts: [[1.8, 'AED 330', 0.74, 0.5, '#FFFFFF']] }));
    // 7 · THE MAKERS: diagonal bands slam across a yellow screen, the maker's code at full size, the real part count beside it
    const MK = [['SERVICE PACK', 70], ['GX', 58], ['YK', 24], ['TAIWAN', 22], ['REPAIRED OLED', 18], ['ZY', 12]];
    S.push({ d: 4.4, in: 'zoom', f: (l, t) => {
      bgYellow(t); for (let r = 0; r < 5; r++) marquee('SERVICE PACK  GX  YK  ZY', H * (0.3 + r * 0.16), 20 * u, r % 2 ? 1 : -1, l, G, 0.12, false);
      let shx = 0, shy = 0; MK.forEach((m, i) => { const ll = l - (0.25 + i * 0.45); if (ll > 0 && ll < 0.3) { const a = (1 - ll / 0.3) * 1.2 * u; shx += Math.sin(ll * 90 + i) * a; shy += Math.cos(ll * 80 + i * 2) * a; } });
      x.save(); x.translate(shx, shy + 0 * u); x.translate(W / 2, H * 0.6); x.rotate(-0.05); x.translate(-W / 2, -H * 0.6);
      const bh = 15.5 * u, gap = 1.4 * u, y0 = H * 0.13;
      MK.forEach(([n, cnt], i) => { const st = 0.25 + i * 0.45, ll = l - st, k = eo5(K(ll, 0, 0.22)); if (ll < 0) return; const py = y0 + i * (bh + gap), dir = i % 2 ? 1 : -1, dark = i % 2 === 0, bgc = dark ? G : '#FFFFFF', fg = dark ? Y : G;
        x.save(); x.translate(dir * (1 - k) * W * 1.3, py); x.shadowColor = 'rgba(0,0,0,.4)'; x.shadowBlur = 2.5 * u; x.shadowOffsetY = 1 * u; x.fillStyle = bgc; x.fillRect(-W * 0.2, 0, W * 1.4, bh); x.shadowColor = 'transparent';
        const fs = fit(n, 9 * u, W * 0.47, 800); sg(n, fs, fg, 9 * u, bh * 0.5, 'left', 800);
        mono('0' + (i + 1), 2.4 * u, fg, 9 * u, bh * 0.14, 'left', 0.2); sg(counter(cnt, K(ll, 0.1, 0.6)), 9.5 * u, fg, W - 24 * u, bh * 0.5, 'right', 800); mono(T('PARTS'), 2.6 * u, fg, W - 22 * u, bh * 0.55, 'left', 0.16);
        x.restore();
        if (ll < 0.1) { x.fillStyle = 'rgba(255,255,255,' + 0.4 * (1 - ll / 0.1) + ')'; x.fillRect(-W * 0.2, py, W * 1.4, bh); }
        if (ll > 0.15 && ll < 0.8) { const q2 = K(ll, 0.15, 0.65); for (let q = 0; q < 8; q++) { const a = hash(q + i * 3) * 6.283, d0 = (4 + hash(q + i * 5) * 26) * u * eo3(q2); spark(W / 2 + Math.cos(a) * d0 * 2, py + bh / 2 + Math.sin(a) * 5 * u, (0.8 + hash(q)) * u * (1 - q2), 1 - q2, dark ? G : Y); } } });
      x.restore();
      const sk = K(l, 3.2, 0.2); if (sk > 0) { const k = back(sk), a = 1 - K(l, 4.15, 0.25); x.save(); x.globalAlpha = a; x.translate(W * 0.5, H * 0.945); x.rotate(-0.04); x.scale(lerp(2.2, 1, k), lerp(2.2, 1, k)); const tw = 86 * u, th = 10 * u; x.fillStyle = G; x.fillRect(-tw / 2, -th / 2, tw, th); x.save(); x.beginPath(); x.rect(-tw / 2, -th / 2, tw, th); x.clip(); x.fillStyle = Y; for (let s2 = -tw; s2 < tw; s2 += 5 * u) { x.beginPath(); x.moveTo(s2, th / 2); x.lineTo(s2 + 1.6 * u, th / 2); x.lineTo(s2 + 1.6 * u + th, -th / 2); x.lineTo(s2 + th, -th / 2); x.closePath(); x.fill(); } x.restore(); x.fillStyle = G; const ttl = T('TESTED BEFORE IT SHIPS'), tf = fit(ttl, 4 * u, tw * 0.62, 800); x.font = '800 ' + tf + 'px ' + F.sg; const lw = x.measureText(ttl).width + 6 * u; x.fillRect(-lw / 2, -th * 0.34, lw, th * 0.68); sg(ttl, tf, Y, 0, 0.2 * u, 'center', 800); x.restore(); }
    } });
    // 8 · WORLDWIDE: a dot globe turns and flights leave Deira (wipe in)
    S.push({ d: 3.0, in: 'wipe', f: (l, t) => {
      bgDark(t); const cx = W / 2, cy = H * 0.48, R = 33 * u, rot = 1.2 + l * 0.55 + 0.0; glow(cx, cy, 44 * u, '247,192,50', 0.22);
      const proj = (lat, lon) => { const la = lat * 0.01745, lo = lon * 0.01745 + rot, X = Math.cos(la) * Math.sin(lo), Yy = Math.sin(la), Z = Math.cos(la) * Math.cos(lo); return [cx + X * R, cy - Yy * R * 0.98, Z]; };
      for (let la = -75; la <= 75; la += 7.5) { const n = Math.max(6, Math.round(52 * Math.cos(la * 0.01745))); for (let j = 0; j < n; j++) { const [px, py, z] = proj(la, (j / n) * 360); if (z < -0.05) continue; x.fillStyle = 'rgba(255,226,150,' + (0.1 + 0.55 * z) + ')'; x.beginPath(); x.arc(px, py, (0.28 + 0.2 * z) * u, 0, 6.283); x.fill(); } }
      const home = proj(25.27, 55.3), cities = [[51.5, -0.1, 'LONDON'], [6.5, 3.4, 'LAGOS'], [19.1, 72.9, 'MUMBAI'], [-1.3, 36.8, 'NAIROBI'], [1.35, 103.8, 'SINGAPORE'], [40.7, -74, 'NEW YORK']];
      cities.forEach(([la, lo, nm], i) => { const [px, py, z] = proj(la, lo), st = 0.5 + i * 0.28, k = K(l, st, 0.9); if (z < 0.05 || k <= 0) return; const mx = (home[0] + px) / 2, my = Math.min(home[1], py) - 14 * u; x.save(); x.strokeStyle = 'rgba(247,192,50,.8)'; x.lineWidth = 0.35 * u; x.shadowColor = Y; x.shadowBlur = 2 * u; x.beginPath(); x.moveTo(home[0], home[1]);
        for (let s2 = 1; s2 <= 24; s2++) { const q = (s2 / 24) * eo3(k), ax = (1 - q) * (1 - q) * home[0] + 2 * (1 - q) * q * mx + q * q * px, ay = (1 - q) * (1 - q) * home[1] + 2 * (1 - q) * q * my + q * q * py; x.lineTo(ax, ay); } x.stroke(); x.restore(); const q = eo3(k), hx = (1 - q) * (1 - q) * home[0] + 2 * (1 - q) * q * mx + q * q * px, hy = (1 - q) * (1 - q) * home[1] + 2 * (1 - q) * q * my + q * q * py; glow(hx, hy, 3.6 * u, '255,226,150', 0.9); if (k >= 1) { x.fillStyle = Y; x.beginPath(); x.arc(px, py, 0.8 * u, 0, 6.283); x.fill(); mono(nm, 1.6 * u, '#FFFFFF', px, py - 2.2 * u); } });
      x.fillStyle = Y; x.beginPath(); x.arc(home[0], home[1], 1.2 * u, 0, 6.283); x.fill(); glow(home[0], home[1], 6 * u * (0.7 + 0.3 * Math.sin(t * 4)), '247,192,50', 0.7); mono('DEIRA', 1.7 * u, Y, home[0], home[1] + 3.2 * u);
      sg(T('SHIPPED WORLDWIDE'), 3.6 * u, '#FFFFFF', W / 2, H * 0.9); if (K(l, 0.2, 1) > 0.02) mono(Math.max(2, Math.round(24 * eo5(K(l, 0.2, 1)))) + ' ' + T('LANGUAGES'), 1.9 * u, Y, W / 2, H * 0.95); /* Nov: never "0 languages" */ } });
    S.push(shopShot(16.5, 'ADD TO CART', 'Order in a tap.', 1.1, 4.1, { bg: 'g' }));
    // 10 · THE ENDING: the screen is cracked, the glass falls away, and the shop is underneath
    const CRK = [[0.62, 0.4]]; const crackAngles = []; for (let q = 0; q < 14; q++) crackAngles.push(q / 14 * 6.283 + (hash(q + 3) - 0.5) * 0.4);
    S.push({ d: 4.8, in: 'flash', f: (l, t) => {
      const ix = W * 0.6, iy = H * 0.4, cx = W / 2;
      // the shop underneath
      const fl = K(l, 1.35, 0.5); twoTone(t, BG.y); glow(ix, iy, 70 * u * (0.3 + fl), '255,255,255', 0.55 * fl, 'screen');
      const tk = back(K(l, 1.7, 0.5)); if (tk > 0) { x.save(); x.translate(cx, H * 0.4); x.scale(0.7 + 0.3 * tk, 0.7 + 0.3 * tk); x.globalAlpha = Math.min(1, tk * 2); const w1 = T('SHOP NOW'); const fs = fit(w1, 17 * u, W * 0.84, 800); sg(w1, fs, G, 0, 0, 'center', 800); x.restore(); mono(T('IN STOCK IN DEIRA.'), 2.8 * u, 'rgba(38,40,43,.8)', cx, H * 0.4 + 14 * u, 'center', 0.22); }
      const bk = back(K(l, 2.2, 0.4)); if (bk > 0) { const pulse = 1 + 0.03 * Math.sin(Math.max(0, l - 2.8) * 7); x.save(); x.translate(cx, H * 0.62); x.scale(bk * pulse, bk * pulse); x.shadowColor = 'rgba(38,40,43,.45)'; x.shadowBlur = 3 * u; x.shadowOffsetY = 1.4 * u; x.fillStyle = G; rr(x, -30 * u, -7 * u, 60 * u, 14 * u, 7 * u); x.fill(); x.shadowColor = 'transparent'; x.font = '800 ' + 4.8 * u + 'px ' + F.sg; x.fillStyle = Y; x.textAlign = 'center'; x.textBaseline = 'middle'; x.fillText(T('Open the shop') + (AR() ? '  ←' : '  →'), 0, 0.3 * u); x.restore();
        // the tap
        const tp = K(l, 3.0, 0.6); if (tp > 0) { const cxp = cx + 12 * u - (1 - eo3(K(l, 2.6, 0.5))) * 16 * u, cyp = H * 0.62 + 6 * u + (1 - eo3(K(l, 2.6, 0.5))) * 12 * u; x.save(); x.strokeStyle = G; x.lineWidth = 0.8 * u; x.globalAlpha = 1 - tp; x.beginPath(); x.arc(cxp, cyp, (1 + tp * 9) * u, 0, 6.283); x.stroke(); x.restore(); }
        const cxp = cx + 12 * u - (1 - eo3(K(l, 2.6, 0.5))) * 16 * u, cyp = H * 0.62 + 6 * u + (1 - eo3(K(l, 2.6, 0.5))) * 12 * u; x.save(); x.translate(cxp, cyp); x.fillStyle = '#FFFFFF'; x.strokeStyle = G; x.lineWidth = 0.5 * u; x.beginPath(); x.moveTo(0, 0); x.lineTo(0, 7 * u); x.lineTo(1.9 * u, 5.3 * u); x.lineTo(3.4 * u, 8.2 * u); x.lineTo(4.7 * u, 7.5 * u); x.lineTo(3.2 * u, 4.7 * u); x.lineTo(5.4 * u, 4.5 * u); x.closePath(); x.fill(); x.stroke(); x.restore(); }
      mono(T('SHIPPED WORLDWIDE'), 2.3 * u, 'rgba(38,40,43,.75)', cx, H * 0.94, 'center', 0.22);
      // the broken glass on top: fan of shards from the impact point
      const N = 26, per = 2 * (W + H), pts = []; for (let q = 0; q <= N; q++) { const d = (q / N) * per; let px, py; if (d < W) { px = d; py = 0; } else if (d < W + H) { px = W; py = d - W; } else if (d < 2 * W + H) { px = W - (d - W - H); py = H; } else { px = 0; py = H - (d - 2 * W - H); } pts.push([px, py]); }
      const fall = K(l, 1.1, 1.3);
      if (fall < 1) {
        for (let q = 0; q < N; q++) { const a = pts[q], b = pts[q + 1], gx = (ix + a[0] + b[0]) / 3, gy = (iy + a[1] + b[1]) / 3, vx = (hash(q) - 0.5) * 60 * u, vy = (30 + hash(q + 5) * 60) * u, tt = fall * 1.3, dx = vx * tt, dy = vy * tt * tt * 2.4, rot = (hash(q + 9) - 0.5) * 3 * tt * tt;
          x.save(); x.translate(gx + dx, gy + dy); x.rotate(rot); x.translate(-gx, -gy); x.beginPath(); x.moveTo(ix, iy); x.lineTo(a[0], a[1]); x.lineTo(b[0], b[1]); x.closePath(); const sh = x.createLinearGradient(ix, iy, gx, gy); sh.addColorStop(0, '#3C3E41'); sh.addColorStop(1, hash(q) > 0.5 ? '#2A2C2F' : '#202123'); x.globalAlpha = 1 - K(fall, 0.7, 0.3); x.fillStyle = sh; x.fill(); x.strokeStyle = 'rgba(255,255,255,.55)'; x.lineWidth = 0.35 * u; x.stroke(); x.restore(); }
      }
      // the crack runs out from the impact before the glass lets go
      const ck = eo5(K(l, 0.35, 0.55)); if (fall <= 0 && ck > 0) { x.save(); x.strokeStyle = 'rgba(255,255,255,.9)'; x.lineWidth = 0.4 * u; x.shadowColor = '#FFFFFF'; x.shadowBlur = 2 * u; crackAngles.forEach((an, q) => { x.beginPath(); let px = ix, py = iy; x.moveTo(px, py); const len = (30 + hash(q) * 70) * u * ck; for (let s2 = 1; s2 <= 6; s2++) { const f2 = s2 / 6; px = ix + Math.cos(an + (hash(q * 7 + s2) - 0.5) * 0.35) * len * f2; py = iy + Math.sin(an + (hash(q * 7 + s2) - 0.5) * 0.35) * len * f2; x.lineTo(px, py); } x.stroke(); }); x.beginPath(); for (let r = 1; r <= 3; r++) { for (let q = 0; q <= 14; q++) { const an = q / 14 * 6.283, rr2 = r * 9 * u * ck * (0.8 + hash(q + r * 3) * 0.4); const px = ix + Math.cos(an) * rr2, py = iy + Math.sin(an) * rr2; if (q === 0) x.moveTo(px, py); else x.lineTo(px, py); } } x.stroke(); x.restore(); }
      if (l > 1.05 && l < 1.45) { x.fillStyle = 'rgba(255,255,255,' + (0.7 * (1 - (l - 1.05) / 0.4)) + ')'; x.fillRect(0, 0, W, H); }
    } });

    // ===== R16 · storyboard v2 (owner-approved): the shop is advertised in three acts (FIND · TRUST · ORDER); every scene has background, hero objects and live data =====
    const rigImg = img('/assets/pose/bench-phone-480.webp'), carton = img('/assets/pallet/carton-600.webp'), palletImg = img('/assets/pallet/pallet-600.webp'), batOld = img('/assets/repair/bat-old-640.webp'), batNew = img('/assets/repair/bat-new-640.webp');
    // Samsoom, drawn: a yellow phone with a face, blinking and bobbing
    const sam = (cx, cy, h, t) => { const w = h * 0.62; x.save(); x.translate(cx, cy); x.rotate(Math.sin(t * 2) * 0.04); x.shadowColor = 'rgba(0,0,0,.45)'; x.shadowBlur = 3 * u; x.shadowOffsetY = 1.2 * u;
      const g = x.createLinearGradient(0, -h / 2, 0, h / 2); g.addColorStop(0, '#FFE08A'); g.addColorStop(0.5, Y); g.addColorStop(1, '#D9A01C'); x.fillStyle = g; rr(x, -w / 2, -h / 2, w, h, w * 0.26); x.fill(); x.shadowColor = 'transparent';
      x.fillStyle = G2; rr(x, -w * 0.4, -h * 0.4, w * 0.8, h * 0.62, w * 0.2); x.fill();
      const bl = (t % 3.2) > 3.05 ? 0.12 : 1; x.fillStyle = '#FFFFFF'; x.beginPath(); x.ellipse(-w * 0.17, -h * 0.17, w * 0.065, w * 0.09 * bl, 0, 0, 6.283); x.ellipse(w * 0.17, -h * 0.17, w * 0.065, w * 0.09 * bl, 0, 0, 6.283); x.fill();
      x.strokeStyle = Y; x.lineWidth = Math.max(1, w * 0.045); x.lineCap = 'round'; x.beginPath(); x.arc(0, -h * 0.07, w * 0.17, 0.25, Math.PI - 0.25); x.stroke();
      x.strokeStyle = '#3D3E3F'; x.lineWidth = w * 0.05; x.beginPath(); x.moveTo(0, -h / 2); x.lineTo(w * 0.05, -h / 2 - h * 0.1); x.stroke(); x.fillStyle = '#2BD47D'; x.beginPath(); x.arc(w * 0.05, -h / 2 - h * 0.11, w * 0.06, 0, 6.283); x.fill(); x.restore(); };
    const bubble = (X, Yy, w, h, col, k, tail) => { x.save(); x.globalAlpha = cl(k); x.translate(X, Yy + (1 - cl(k)) * 2 * u); x.shadowColor = 'rgba(0,0,0,.4)'; x.shadowBlur = 2.4 * u; x.shadowOffsetY = 0.8 * u; bevel(-w / 2, -h / 2, w, h, h * 0.36, col); x.restore(); };
    // 6 · SAMSOOM answers a real question; the languages he speaks fly past
    S.push({ d: 3.8, in: 'open', f: (l, t) => {
      bgDark(t); const cx = W / 2, mk = back(K(l, 0.05, 0.5)); sam(W * 0.2, H * 0.17 + Math.sin(t * 3) * 0.7 * u, 17 * u * mk, t); mono(T('Ask Samsoom'), 1.9 * u, Y, W * 0.2, H * 0.17 + 14 * u);
      const q = 'iPhone 14 ?', nq = Math.floor(cl((l - 0.35) / 0.7) * q.length), k1 = K(l, 0.3, 0.2);
      if (k1 > 0) { bubble(W * 0.66, H * 0.2, 36 * u, 9 * u, '#F4F2EE', k1); sg(q.slice(0, nq), 3.8 * u, G, W * 0.66, H * 0.2 + 0.2 * u); }
      const dots = K(l, 1.15, 0.15) * (1 - K(l, 1.85, 0.12)); if (dots > 0) { bubble(W * 0.36, H * 0.32, 18 * u, 8 * u, '#3A3C40', dots); for (let i = 0; i < 3; i++) { x.fillStyle = Y; x.globalAlpha = dots * (0.4 + 0.6 * Math.abs(Math.sin(t * 6 + i))); x.beginPath(); x.arc(W * 0.36 + (i - 1) * 3.4 * u, H * 0.32, 0.9 * u, 0, 6.283); x.fill(); x.globalAlpha = 1; } }
      const k2 = K(l, 1.9, 0.3); if (k2 > 0) { bubble(W * 0.46, H * 0.35, 56 * u, 20 * u, Y, k2); x.globalAlpha = k2; sg('OLED  ·  AED 330', 4.2 * u, G, W * 0.46, H * 0.335); sg('Original  ·  AED 575', 4.2 * u, G, W * 0.46, H * 0.375, 'center', 600); x.globalAlpha = 1; chip('✓ ' + T('In stock'), W * 0.78, H * 0.43, { sc: back(K(l, 2.2, 0.35)), rot: -0.05, bg: '#2BD47D', fg: G2 }); }
      const langs = ['العربية', 'Español', 'हिन्दी', '中文', 'Русский', 'Français', 'Deutsch', 'አማርኛ']; langs.forEach((n, i) => { const st = 2.5 + i * 0.12, kk = back(K(l, st, 0.4)), col = i % 3 === 0 ? Y : i % 3 === 1 ? '#FFFFFF' : '#2E3033', px = W * (0.18 + (i % 4) * 0.215), py = H * (0.58 + Math.floor(i / 4) * 0.07) + Math.sin(t * 1.6 + i) * 0.7 * u; chip(n, px, py, { sc: kk, fs: 2.6, bg: col, fg: col === '#2E3033' ? Y : G, rot: (i % 2 ? 1 : -1) * 0.05 }); });
      if (K(l, 2.4, 1) > 0.02) sg(Math.max(2, Math.round(24 * eo5(K(l, 2.4, 1)))) + ' ' + T('LANGUAGES'), 4.6 * u, '#FFFFFF', cx, H * 0.78); /* Nov: never "0 languages" */ mono(T('Ask Samsoom'), 2 * u, Y, cx, H * 0.84, 'center', 0.2); } });
    // 7 · THE BENCH RIG: three gauges fill, then the part is stamped
    S.push({ d: 3.4, in: 'wipe', f: (l, t) => {
      bgDark(t); const cx = W / 2, k = back(K(l, 0, 0.6)); glow(cx, H * 0.36, 42 * u, '247,192,50', 0.28);
      if (ok(rigImg)) { const h = 62 * u * k, w = h * rigImg.naturalWidth / rigImg.naturalHeight, py = H * 0.36; x.save(); x.translate(cx, py); x.rotate(-0.05); x.shadowColor = 'rgba(0,0,0,.6)'; x.shadowBlur = 6 * u; x.shadowOffsetY = 2.6 * u; x.drawImage(rigImg, -w / 2, -h / 2, w, h); x.shadowColor = 'transparent';
        // a soft band of light scans down the screen while the tests run
        const sy = -h / 2 + (h * 1.2) * ((l * 0.5) % 1) - h * 0.1; const sgd = x.createLinearGradient(0, sy - 5 * u, 0, sy + 5 * u); sgd.addColorStop(0, 'rgba(247,192,50,0)'); sgd.addColorStop(0.5, 'rgba(255,224,138,.38)'); sgd.addColorStop(1, 'rgba(247,192,50,0)'); rr(x, -w * 0.46, -h * 0.47, w * 0.92, h * 0.94, w * 0.1); x.clip(); x.globalCompositeOperation = 'screen'; x.fillStyle = sgd; x.fillRect(-w / 2, sy - 5 * u, w, 10 * u); x.restore(); }
      ['Display', 'Touch', 'Battery'].forEach((n, i) => { const px = W * (0.2 + i * 0.3), py = H * 0.72, st = 0.6 + i * 0.55, pg = eio(K(l, st, 0.7)), R = 8.5 * u; x.save(); x.lineWidth = 1.4 * u; x.lineCap = 'round'; x.strokeStyle = 'rgba(255,255,255,.14)'; x.beginPath(); x.arc(px, py, R, 0, 6.283); x.stroke();
        x.strokeStyle = pg >= 1 ? '#2BD47D' : Y; x.shadowColor = pg >= 1 ? '#2BD47D' : Y; x.shadowBlur = 2.4 * u; x.beginPath(); x.arc(px, py, R, -Math.PI / 2, -Math.PI / 2 + 6.283 * pg); x.stroke(); x.restore();
        sg(pg >= 1 ? '✓' : Math.round(pg * 100) + '', 3.6 * u, pg >= 1 ? '#2BD47D' : '#FFFFFF', px, py); mono(T(n), 1.7 * u, '#C9CCD0', px, py + R + 3.2 * u); });
      const sk = back(K(l, 2.35, 0.35)); if (sk > 0) { x.save(); x.translate(cx, H * 0.9); x.rotate(-0.1); x.scale(0.4 + 0.6 * sk, 0.4 + 0.6 * sk); x.globalAlpha = cl(sk); x.shadowColor = '#2BD47D'; x.shadowBlur = 4 * u; x.strokeStyle = '#2BD47D'; x.lineWidth = 0.9 * u; rr(x, -26 * u, -5.4 * u, 52 * u, 10.8 * u, 2 * u); x.stroke(); x.shadowColor = 'transparent'; sg(T('TESTED.'), 6 * u, '#2BD47D', 0, 0.3 * u); x.restore(); glow(cx, H * 0.9, 30 * u * (1 - K(l, 2.4, 0.8)), '43,212,125', 0.5 * (1 - K(l, 2.4, 0.8))); }
      mono(T('Tested before it ships'), 1.9 * u, Y, cx, H * 0.06); } });
    // the repair and pallet renders carry a lot of transparent margin: draw only their opaque box
    const BB = { bat: [215, 147, 233, 144], carton: [105, 158, 176, 154], pallet: [29, 237, 516, 230] };
    const dcrop = (im, bb, cx, cy, w) => { if (!ok(im)) return 0; const h = w * bb[3] / bb[2]; x.drawImage(im, bb[0], bb[1], bb[2], bb[3], cx - w / 2, cy - h / 2, w, h); return h; };
    // 8 · THE REPAIR LAB: the old battery gives way to the new one under a moving handle
    S.push({ d: 3.0, in: 'iris', f: (l, t) => {
      bgYellow(t); const cx = W / 2, cy = H * 0.44, w = 84 * u, split = lerp(0.12, 0.9, eio(K(l, 0.5, 1.6))), hh = w * BB.bat[3] / BB.bat[2];
      glow(cx, cy, 46 * u, '255,255,255', 0.5);
      [batOld, batNew].forEach((im, i) => { x.save(); x.beginPath(); if (i === 0) x.rect(0, 0, W * split, H); else x.rect(W * split, 0, W, H); x.clip(); x.shadowColor = 'rgba(80,50,0,.5)'; x.shadowBlur = 4 * u; x.shadowOffsetY = 2 * u; x.globalAlpha = i ? 1 : 0.9; dcrop(im, BB.bat, cx, cy, w); x.restore(); });
      const hx = W * split; x.save(); x.shadowColor = 'rgba(0,0,0,.4)'; x.shadowBlur = 2.4 * u; bevel(hx - 2.8 * u, cy - 6.5 * u, 5.6 * u, 19 * u, 2.8 * u, '#FFFFFF'); x.restore(); mono('‹ ›', 2.6 * u, G, hx, cy);
      chip(T('NEW'), W * 0.76, cy - hh / 2 - 4 * u, { sc: back(K(l, 1.6, 0.35)), bg: G, fg: Y, rot: 0.06 });
      sg(T('Fitted while you wait'), 4.8 * u, G, cx, H * 0.72); mono(counter(23, K(l, 0.3, 1.4)) + 'h  ' + T('SAME-DAY REPAIRS'), 2 * u, 'rgba(38,40,43,.75)', cx, H * 0.78); } });
    // 9 · WHOLESALE: cartons drop onto a pallet and the trade price lands
    S.push({ d: 3.2, in: 'tiles', f: (l, t) => {
      bgLight(t); const cx = W / 2, pw = 86 * u, py = H * 0.68, ph = pw * BB.pallet[3] / BB.pallet[2], top = py - ph / 2;
      const kp = back(K(l, 0, 0.5)); x.save(); x.shadowColor = 'rgba(60,40,0,.4)'; x.shadowBlur = 5 * u; x.shadowOffsetY = 2 * u; dcrop(palletImg, BB.pallet, cx, py, pw * kp); x.restore();
      for (let i = 0; i < 6; i++) { const st = 0.35 + i * 0.22, kk = eo3(K(l, st, 0.4)), land = K(l, st + 0.4, 0.2), cw = 25 * u, ch = cw * BB.carton[3] / BB.carton[2], px = cx + ((i % 3) - 1) * 26 * u, y0 = top - ch * 0.4 - Math.floor(i / 3) * ch * 0.82, y = lerp(-20 * u, y0, kk) - Math.sin(land * Math.PI) * 0.8 * u; if (kk <= 0) continue; x.save(); x.shadowColor = 'rgba(60,40,0,.4)'; x.shadowBlur = 2.4 * u; x.shadowOffsetY = 1 * u; dcrop(carton, BB.carton, px, y, cw); x.restore(); if (land > 0 && land < 1) spark(px, y + ch * 0.45, 3 * u * Math.sin(land * Math.PI), 0.9, '#C58A10'); }
      const pk = back(K(l, 1.9, 0.4)); chip('AED 96', W * 0.26, H * 0.22, { sc: pk, bg: '#FFFFFF', fg: '#8E939A', rot: -0.06 }); x.save(); x.globalAlpha = pk; x.strokeStyle = '#E5484D'; x.lineWidth = 0.5 * u; x.beginPath(); x.moveTo(W * 0.26 - 7 * u, H * 0.22); x.lineTo(W * 0.26 + 7 * u, H * 0.22); x.stroke(); x.restore();
      chip('AED 84', W * 0.72, H * 0.19, { sc: back(K(l, 2.25, 0.4)), bg: Y, fg: G, rot: 0.06, fs: 3.4 });
      sg(T('Trade prices.'), 4.8 * u, G, cx, H * 0.08); mono(T('TRADE PRICES FROM'), 1.8 * u, 'rgba(38,40,43,.7)', cx, H * 0.12); } });
    // 12 · THE MEMBERSHIP CARDS (Sam Charge): three cards fan out and catch the light
    const memCard = (cx, cy, w, rot, kind, tier) => { const h = w * 0.63, c = { y: ['#FFE08A', Y, '#D9A01C', G], g: ['#4A4D52', '#2A2C2F', '#18191B', '#F7C032'], w: ['#FFFFFF', '#EDEBE6', '#D3CFC6', G] }[kind]; x.save(); x.translate(cx, cy); x.rotate(rot); x.shadowColor = 'rgba(0,0,0,.55)'; x.shadowBlur = 5 * u; x.shadowOffsetY = 2 * u;
      const g = x.createLinearGradient(-w / 2, -h / 2, w / 2, h / 2); g.addColorStop(0, c[0]); g.addColorStop(0.5, c[1]); g.addColorStop(1, c[2]); x.fillStyle = g; rr(x, -w / 2, -h / 2, w, h, w * 0.06); x.fill(); x.shadowColor = 'transparent'; x.save(); rr(x, -w / 2, -h / 2, w, h, w * 0.06); x.clip();
      x.strokeStyle = kind === 'g' ? 'rgba(247,192,50,.22)' : 'rgba(38,40,43,.16)'; x.lineWidth = 0.18 * u; for (let i = 1; i < 16; i++) { x.beginPath(); x.ellipse(w * 0.22, h * 0.1, w * i * 0.065, h * i * 0.055, 0.2, 0, 6.283); x.stroke(); }
      const sw = ((x0) => x0)(0); x.restore(); x.fillStyle = c[3]; x.font = '700 ' + w * 0.075 + 'px ' + F.jb; x.textAlign = 'left'; x.textBaseline = 'middle'; if ('letterSpacing' in x) x.letterSpacing = w * 0.012 + 'px'; x.fillText('SAM CHARGE', -w * 0.43, -h * 0.34); x.font = '600 ' + w * 0.05 + 'px ' + F.jb; x.globalAlpha = 0.8; x.fillText(tier, -w * 0.43, -h * 0.2); x.globalAlpha = 1;
      const cg = x.createLinearGradient(-w * 0.43, 0, -w * 0.43 + w * 0.17, h * 0.15); cg.addColorStop(0, '#FFE9A8'); cg.addColorStop(1, '#C99A1B'); x.fillStyle = cg; rr(x, -w * 0.43, -h * 0.02, w * 0.17, h * 0.2, w * 0.025); x.fill(); x.strokeStyle = 'rgba(60,40,0,.45)'; x.lineWidth = 0.15 * u; x.beginPath(); x.moveTo(-w * 0.43, h * 0.08); x.lineTo(-w * 0.26, h * 0.08); x.moveTo(-w * 0.345, -h * 0.02); x.lineTo(-w * 0.345, h * 0.18); x.stroke();
      x.fillStyle = c[3]; x.font = '600 ' + w * 0.06 + 'px ' + F.jb; x.fillText('•••• •••• 2731', -w * 0.43, h * 0.34); if (ok(logo)) { x.globalAlpha = 0.95; x.drawImage(logo, w * 0.28, h * 0.12, w * 0.15, w * 0.15); x.globalAlpha = 1; } x.restore(); };
    S.push({ d: 3.2, in: 'open', f: (l, t) => {
      bgDark(t); const cx = W / 2, cy = H * 0.46; glow(cx, cy, 44 * u, '247,192,50', 0.3);
      [['y', 'SPARK', -0.2, -15, 0.2], ['g', 'VOLT', 0.18, 15, 0.45], ['w', 'SURGE', -0.02, 0, 0.7]].forEach(([kind, tier, rot, dx, st], i) => { const k = back(K(l, st * 0.6, 0.6)); const px = cx + dx * u * k, py = cy + (i === 2 ? 6 : i === 0 ? -14 : 14) * u * k + Math.sin(t * 1.3 + i) * 0.8 * u; if (k > 0) memCard(px, py, 52 * u, rot * k, kind, tier); });
      const sx = ((l * 0.55) % 1.4 - 0.2) * W; const sg2 = x.createLinearGradient(sx - W * 0.12, 0, sx + W * 0.12, H * 0.6); sg2.addColorStop(0, 'rgba(255,255,255,0)'); sg2.addColorStop(0.5, 'rgba(255,255,255,.16)'); sg2.addColorStop(1, 'rgba(255,255,255,0)'); x.save(); x.globalCompositeOperation = 'screen'; x.fillStyle = sg2; x.fillRect(0, H * 0.2, W, H * 0.5); x.restore();
      sg('SAM CHARGE', 5 * u, '#FFFFFF', cx, H * 0.84); mono(T('AED 1 = 1 POINT'), 1.9 * u, Y, cx, H * 0.9, 'center', 0.18); } });

    const compare = shopShot(22.32, 'COMPARE', 'Compare side by side.', 1, 4.1, { bg: 'w' });
    compare.vid = true;
    const compareIndex = S.push(compare) - 1;
    [2, 5, 8].forEach((index) => { S[index].vid = true; });

    // SAMSOOM, the character: springs in, changes mood (happy, wow, thinking, love), speaks, and the 24 languages orbit him
    // the REAL Samsoom: sprite frames captured from the site's own mascot (happy waving · eyes open · looking aside)
    const SAMF = {}; for (let n = 7; n <= 19; n++) SAMF[n] = img('/assets/samsoom/sam-' + String(n).padStart(2, '0') + '.webp');
    const SAMSETS = { happy: [10, 11, 12, 13, 14, 15], love: [10, 11, 12, 13, 14, 15], wow: [7, 8, 9, 8], think: [16, 17, 18, 19, 18, 17] };
    const samFace = (cx, cy, h, t, mood, bob, flip) => { const set = SAMSETS[mood] || SAMSETS.happy, fr = SAMF[set[Math.floor(t * 7) % set.length]]; if (!ok(fr)) return; const w = h * fr.naturalWidth / fr.naturalHeight;
      x.save(); x.translate(cx, cy + bob); if (flip) x.scale(-1, 1); x.rotate(Math.sin(t * 2) * 0.03); glow(0, h * 0.05, h * 0.62, '247,192,50', 0.18); x.shadowColor = 'rgba(0,0,0,.45)'; x.shadowBlur = 4 * u; x.shadowOffsetY = 1.6 * u; x.drawImage(fr, -w / 2, -h / 2, w, h); x.restore(); };
    const LANGN = ['العربية', 'Español', 'हिन्दी', '中文', 'Русский', 'Français', 'Deutsch', 'አማርኛ', 'Kiswahili', 'فارسی', 'اردو', 'Italiano', 'Português', 'മലയാളം', 'Filipino', 'Română'];
    S.push({ d: 5.6, in: 'open', f: (l, t) => {
      // violet stage; Samsoom (smaller, never clipped) looks left and right while chats in different languages pop out from both sides
      const g = x.createLinearGradient(0, 0, W, H); g.addColorStop(0, '#7C3AED'); g.addColorStop(1, '#3B1A82'); x.fillStyle = g; x.fillRect(0, 0, W, H); glow(W * 0.5, H * 0.52, 55 * u, '255,255,255', 0.2, 'screen'); glow(W * 0.5, H * 0.52, 36 * u, '247,192,50', 0.28);
      const cx = W / 2, cy = H * 0.5, ent = back(K(l, 0.05, 0.6)), bob = Math.sin(t * 2.4) * 1.1 * u + (1 - eo5(K(l, 0, 0.5))) * 40 * u;
      const look = Math.floor(l / 1.05), mood = (l < 0.9 || look % 2 === 0) ? 'happy' : 'think', flip = look % 4 === 3;
      const CH = [['مرحبا، شاشة A54؟', -1, 0.2], ['Hola, ¿batería S23?', 1, 0.3], ['Bonjour, écran iPhone 15 ?', -1, 0.46], ['नमस्ते, A54 स्क्रीन?', 1, 0.57], ['你好，iPhone 屏幕？', -1, 0.72], ['Hallo, Akku fürs P30?', 1, 0.43], ['Привет, экран Redmi?', -1, 0.34], ['Ciao, display Oppo?', 1, 0.66], ['Habari, skrini ya A54?', -1, 0.58], ['Olá, bateria A14?', 1, 0.8]];
      const cols = [['#FFFFFF', G], [Y, G], [G, '#FFFFFF']];
      CH.forEach(([txt, side, fy], i) => { const st = 0.55 + i * 0.42, ll = l - st; if (ll < 0 || ll > 2.3) return; const k = back(K(ll, 0, 0.3)), out = 1 - K(ll, 1.8, 0.45), c = cols[i % 3], bw = 41 * u, bhh = 9 * u, px = side < 0 ? 2 * u + bw / 2 : W - 2 * u - bw / 2, py = H * fy - ll * 1.2 * u;
        x.save(); x.globalAlpha = Math.min(1, k * 2) * out; x.translate(px + side * (1 - k) * -12 * u, py); x.scale(0.6 + 0.4 * k, 0.6 + 0.4 * k);
        x.shadowColor = 'rgba(20,10,50,.45)'; x.shadowBlur = 2.4 * u; x.shadowOffsetY = 0.9 * u; x.fillStyle = c[0]; rr(x, -bw / 2, -bhh / 2, bw, bhh, 3 * u); x.fill(); { const sx = side < 0 ? 1 : -1; x.beginPath(); x.moveTo(sx * (bw / 2 - 9 * u), bhh / 2 - 0.4 * u); x.lineTo(sx * (bw / 2 - 2 * u), bhh / 2 - 0.4 * u); x.lineTo(sx * (bw / 2 + 1.5 * u), bhh / 2 + 3.8 * u); x.closePath(); x.fill(); } x.shadowColor = 'transparent';
        const fs = fit(txt, 3.4 * u, bw - 6 * u, 700); x.font = '700 ' + fs + 'px ' + F.sg; x.fillStyle = c[1]; x.textAlign = 'center'; x.textBaseline = 'middle'; x.direction = 'ltr'; x.fillText(txt, 0, 0.25 * u); x.restore(); });
      samFace(cx, cy, 44 * u * ent, t, mood, bob, flip);
      const rk = back(K(l, 4.0, 0.35)); if (l > 3.3) { const n24 = Math.max(3, Math.round(24 * eo5(K(l, 3.4, 1.0)))); mono(n24 + ' ' + T('LANGUAGES'), 2.4 * u, Y, cx, H * 0.92, 'center', 0.2); } if (l > 4.0 && rk > 0) { bubble(cx, H * 0.84, 46 * u, 9 * u, '#F4F2EE', rk); x.save(); x.globalAlpha = cl(rk); sg(T("Hi, I'm Samsoom."), 3.4 * u, G, cx, H * 0.84 + 0.2 * u); x.restore(); }
    } });
    const samBeat = S[S.length - 1];
    const samClip = shopShot(49.57, 'ASK SAMSOOM', 'Real answers, real prices.', 1.0, 6.4, { bg: 'b', zoom: 1.12, zt: 3.0, focus: [0.5, 0.45], callouts: [[4.2, 'AAA · AED 165', 0.7, 0.3, '#FFFFFF']] }); samClip.vid = true;
    const samBeatIndex = S.indexOf(samBeat), samClipIndex = S.push(samClip) - 1;
    const brandIndex = S.push(brandBeat) - 1;
    const brandClip = shopShot(32.27, 'BROWSE BY BRAND', 'Tap a brand, see its parts.', 1.8, 5, { bg: 'o', zoom: 1.18, zt: 0.9, focus: [0.5, 0.3], callouts: [[0.7, 'APPLE · 210', 0.7, 0.2], [2.5, 'SAMSUNG · 84', 0.7, 0.3, '#FFFFFF']] }); brandClip.vid = true; const brandClipIndex = S.push(brandClip) - 1;
    // ======================================================================================================
    // v3 · the cinema cut. One type system, backgrounds only in our brand colours (graphite · yellow · white), live shop numbers,
    //      every scene with its own entrance.
    // ======================================================================================================
    const LV = (() => { const fb = { total: 614, models: 801, brands: 15, brandParts: { apple: 210, samsung: 84, xiaomi: 34, redmi: 45, poco: 34, huawei: 38, honor: 32, oppo: 32 }, brandNames: {}, gradeParts: { OR: 208, OL: 23, OB: 13, IN: 17, AQ: 167 }, makerParts: { 'service-pack': 208, gx: 171, taiwan: 70, yk: 64, oem: 24, zy: 17 }, price: (c) => ({ OR: 575, OL: 330, OB: 385, IN: 195, AQ: 260 })[c] };
      try { const D = window.SE_DATA; if (!D || !D.products || !D.products.length) return fb; const pr = D.products, cnt = (f) => { const o = {}; pr.forEach((p) => { const k = f(p); o[k] = (o[k] || 0) + 1; }); return o; }, mb = {}; D.models.forEach((m) => { mb[m.id] = m.brand_id; }); const bn = {}; D.brands.forEach((b) => { bn[b.id] = b.name; });
        return { total: pr.length, models: D.models.length, brands: D.brands.length, brandParts: cnt((p) => mb[p.model_id]), brandModels: (() => { const o = {}; D.models.forEach((m) => { o[m.brand_id] = (o[m.brand_id] || 0) + 1; }); return o; })(), brandNames: bn, gradeParts: cnt((p) => p.grade), makerParts: cnt((p) => p.manufacturer), price: (c) => { const p = pr.find((q) => q.grade === c && /iPhone 16 Pro Max Screen/i.test(q.title)); return p ? p.retail_price : fb.price(c); } }; } catch (e) { return fb; } })();
    // ---- the type system: every title one size, every sub-line one size, every label one size, every big number one size
    const SZ = { sub: 3.8 * u, lab: 2.4 * u, num: 9 * u };
    let tszKey = '', tszVal = 10 * u;
    const TITLES = ['Every brand you repair.', 'Pick the quality you need.', 'Know who made your part.', 'He answers in your language.'];
    const tRows = (str) => { const w = T(str).split(' '), h = Math.ceil(w.length / 2); return [w.slice(0, h).join(' '), w.slice(h).join(' ') || ' ']; };
    const TSZ = () => { const key = TITLES.map(T).join('|'); if (key !== tszKey) { tszKey = key; tszVal = Math.min(...TITLES.map((k) => Math.min(...tRows(k).map((r) => fit(r, 9.4 * u, W - 14 * u, 800))))); } return tszVal; };
    const BGF = { g: bgDark, y: bgYellow, w: bgLight }, INK = { g: '#FFFFFF', y: G, w: G }, ACC = { g: Y, y: G, w: G };
    const title = (l, key, bk, st) => { const s0 = st || 0.05, e1 = eo5(K(l, s0, 0.5)), e2 = eo5(K(l, s0 + 0.12, 0.5)), rtl = AR(), X0 = rtl ? W - 7 * u : 7 * u, s = TSZ(), [r1, r2] = tRows(key), al = rtl ? 'right' : 'left';
      x.save(); x.globalAlpha = Math.min(1, e1 * 2.5); x.translate((rtl ? 1 : -1) * (1 - e1) * W * 0.8, 0); sg(r1, s, INK[bk], X0, H * 0.075, al, 800); x.restore();
      x.save(); x.globalAlpha = Math.min(1, e2 * 2.5); x.translate((rtl ? -1 : 1) * (1 - e2) * W * 0.8, 0); sg(r2, s, bk === 'y' ? '#FFFFFF' : Y, X0, H * 0.075 + s * 1.08, al, 800); x.restore(); };
    // ---- kinetic words
    const kword = (txt, cx, cy, size, col, l, kind, dir) => { x.save(); x.font = '800 ' + size + 'px ' + F.sg; x.textBaseline = 'middle'; x.textAlign = 'left'; const rtl = AR(), w = x.measureText(txt).width, X0 = cx - w / 2; x.fillStyle = col;
      if (kind === 'rise' && !rtl) { for (let i = 0; i < txt.length; i++) { const e = back(K(l, i * 0.04, 0.35)); x.globalAlpha = Math.min(1, e * 3); x.fillText(txt[i], X0 + x.measureText(txt.slice(0, i)).width, cy + (1 - e) * size * 1.5); } }
      else if (kind === 'slide') { const e = eo5(K(l, 0, 0.42)), dx = (1 - e) * W * 1.15 * (dir || 1); for (let q = 4; q >= 0; q--) { x.globalAlpha = q ? 0.16 * (1 - e) : Math.min(1, e * 3); x.save(); x.transform(1, 0, -0.22 * (1 - e) * (dir || 1), 1, 0, 0); x.fillText(txt, X0 + dx - q * 3 * u * (dir || 1) * (1 - e), cy); x.restore(); } }
      else if (kind === 'slam') { const e = back(K(l, 0, 0.32)), s = lerp(3, 1, e); x.globalAlpha = Math.min(1, K(l, 0, 0.1) * 2); x.translate(cx, cy); x.scale(s, s); x.fillText(txt, -w / 2, 0); }
      else { const e = eo5(K(l, 0, 0.4)); x.globalAlpha = e; x.fillText(txt, X0, cy + (1 - e) * size * 1.5); }
      x.restore(); };
    const flood = (l, st, from, to, dir) => { // the new colour sweeps over the old one at an angle
      BGF[from](l); const e = eio(K(l, st, 0.28)); if (e <= 0) return; const sk = H * 0.12, E = lerp(-sk, W + sk, e); x.save(); x.beginPath(); if (dir > 0) { x.moveTo(0, 0); x.lineTo(E + sk, 0); x.lineTo(E - sk, H); x.lineTo(0, H); } else { x.moveTo(W, 0); x.lineTo(W - E - sk, 0); x.lineTo(W - E + sk, H); x.lineTo(W, H); } x.closePath(); x.clip(); BGF[to](l); x.restore(); if (e < 1) { x.save(); x.strokeStyle = to === 'y' ? G : Y; x.lineWidth = 1.2 * u; x.beginPath(); if (dir > 0) { x.moveTo(E + sk, 0); x.lineTo(E - sk, H); } else { x.moveTo(W - E - sk, 0); x.lineTo(W - E + sk, H); } x.stroke(); x.restore(); } };
    // ================= INTRO (graphite → yellow → white → graphite): three words, each its own effect, then SAM ELECTRONICS fills the screen from both sides
    const lay = (txt, size) => { x.font = '800 ' + size + 'px ' + F.sg; const tot = x.measureText(txt).width; if (AR()) return { tot, g: [{ c: txt, x: 0, w: tot }] }; const g = []; for (let i = 0; i < txt.length; i++) g.push({ c: txt[i], x: x.measureText(txt.slice(0, i)).width, w: x.measureText(txt[i]).width }); return { tot, g }; };
    const echoRows = (txt, size, col, a, l, k) => { for (let r = -4; r <= 4; r++) { if (!r) continue; const e = K(l, 0.18 + Math.abs(r) * 0.07, 0.25); if (e <= 0) continue; marquee(txt, H * 0.5 + r * size * 0.92, size, r % 2 ? 1 : -1, l * k + r, col, a / Math.abs(r) * e, true); } };
    const NAMEW = 'SAM ELECTRONICS', IW1 = 1.5, IW2 = 1.5, IW3 = 1.4, IWN = 5.2;
    const introScene = { d: IW1 + IW2 + IW3 + IWN, f: (l, t) => {
      const cx = W / 2, cy = H * 0.5;
      if (l < IW1) { BGF.g(t); const w = T('QUALITY') + '.', s0 = fit(w, 30 * u, W * 0.92, 800); echoRows(w, s0, '#FFFFFF', 0.3, l, 1.2);
        const L = lay(w, s0); x.save(); x.font = '800 ' + s0 + 'px ' + F.sg; x.textBaseline = 'middle'; x.textAlign = 'left'; const gl = K(l, 1.1, 0.4);
        const draw = (dx, col, clipY0, clipY1) => { x.save(); if (clipY1 !== undefined) { x.beginPath(); x.rect(0, clipY0, W, clipY1 - clipY0); x.clip(); } x.fillStyle = col; L.g.forEach((q, i) => { const e = back(K(l, i * 0.05, 0.4)); x.globalAlpha = Math.min(1, e * 3); x.fillText(q.c, cx - L.tot / 2 + q.x + dx, cy + (1 - e) * -H * 0.55); }); x.restore(); };
        if (gl > 0 && gl < 1) { for (let k = 0; k < 9; k++) { const y0 = cy - s0 * 0.6 + k * s0 * 0.133, dx = (hash(k * 7 + Math.floor(l * 30)) - 0.5) * 9 * u * Math.sin(gl * 3.14); draw(dx, k % 2 ? '#FFFFFF' : Y, y0, y0 + s0 * 0.14); } } else draw(0, '#FFFFFF');
        x.restore(); x.fillStyle = Y; x.fillRect(0, cy + s0 * 0.62, W * eo5(K(l, 0.5, 0.35)), 1.4 * u); }
      else if (l < IW1 + IW2) { const ll = l - IW1; flood(ll, 0, 'g', 'y', 1); const w = T('WARRANTY') + '.', s0 = fit(w, 30 * u, W * 0.92, 800); echoRows(w, s0, G, 0.22, ll, 1.2);
        const zk = Math.pow(K(ll, 1.1, 0.4), 2.2), L = lay(w, s0); x.save(); x.translate(cx, cy); x.scale(1 + zk * 7, 1 + zk * 7); x.font = '800 ' + s0 + 'px ' + F.sg; x.textBaseline = 'middle'; x.textAlign = 'left'; x.fillStyle = G;
        L.g.forEach((q, i) => { const e = K(ll, 0.15 + i * 0.05, 0.35), sy = Math.max(0.001, Math.sin(Math.min(1, e) * 1.5708)), ov = 1 + 0.12 * Math.sin(Math.min(1, e) * 3.14); x.save(); x.globalAlpha = e > 0 ? 1 : 0; x.translate(-L.tot / 2 + q.x + q.w / 2, 0); x.scale(1, sy * ov); x.fillText(q.c, -q.w / 2, 0); x.restore(); }); x.restore(); }
      else if (l < IW1 + IW2 + IW3) { const ll = l - IW1 - IW2; flood(ll, 0, 'y', 'w', -1); const w = T('PRICE') + '.', s0 = fit(w, 30 * u, W * 0.92, 800); echoRows(w, s0, G, 0.1, ll, 1.2);
        const dr = eo5(K(ll, 0.4, 0.35)); x.save(); x.fillStyle = Y; x.beginPath(); x.arc(cx, cy, W * 0.62 * dr, 0, 6.2832); x.fill(); x.restore();
        const L = lay(w, s0), shk = ll > 0.5 && ll < 0.8 ? (Math.sin(ll * 90) * 1.2 * u) : 0; x.save(); x.font = '800 ' + s0 + 'px ' + F.sg; x.textBaseline = 'middle'; x.textAlign = 'left'; x.fillStyle = G; L.g.forEach((q, i) => { const e = K(ll, 0.05 + i * 0.07, 0.25), sc = lerp(3, 1, eo5(e)); x.save(); x.globalAlpha = Math.min(1, e * 4); x.translate(cx - L.tot / 2 + q.x + q.w / 2 + shk, cy + shk * 0.6); x.scale(sc, sc); x.fillText(q.c, -q.w / 2, 0); x.restore(); }); x.restore(); }
      else { const ll = l - IW1 - IW2 - IW3; flood(ll, 0, 'w', 'g', 1);
        // many rows of the name running side to side without a stop, then they go out one by one while the middle one stops, shines, drops, and the logo lands
        const rs = 9.2 * u, rowH = rs * 1.12, tail = ll > 2.3, outK = K(ll, 2.3, 1.2);
        for (let i = 0; i < 9; i++) { const r = i - 4, ab = Math.abs(r); const inK = K(ll, 0.1 + i * 0.03, 0.25); let al = inK; if (tail) al *= (r === 0 ? 1 - K(ll, 2.9, 0.3) : 1 - K(ll, 2.3 + (4 - ab) * 0.1, 0.35));
          if (al <= 0) continue; const yy = cy + r * rowH * (1 - 0.35 * outK); x.save(); x.translate(0, 0); marquee(NAMEW, yy, rs, i % 2 ? 1 : -1, ll * (1.6 + Math.min(ll, 2.6) * 0.5) + i, i % 2 ? '#FFFFFF' : Y, al * (i % 2 ? 0.9 : 1), true); x.restore(); }
        const stK = K(ll, 2.9, 0.3), shine = K(ll, 3.1, 0.5), dropK = back(K(ll, 3.55, 0.45)), fs = fit(NAMEW, 8.8 * u, W - 14 * u, 800), fsBig = fit(NAMEW, 11 * u, W - 10 * u, 800);
        if (stK > 0) { const yy = lerp(cy, H * 0.69, dropK), sz = lerp(fsBig, fs, dropK); x.save(); x.globalAlpha = Math.min(1, stK * 2); x.font = '800 ' + sz + 'px ' + F.sg; x.textAlign = 'center'; x.textBaseline = 'middle'; const g = x.createLinearGradient(0, yy - sz / 2, 0, yy + sz / 2); g.addColorStop(0, '#FFFFFF'); g.addColorStop(0.45, '#D9DCE0'); g.addColorStop(0.55, '#A9AEB5'); g.addColorStop(1, '#EEF0F2'); x.fillStyle = g; x.shadowColor = 'rgba(0,0,0,.45)'; x.shadowBlur = 2.4 * u; x.shadowOffsetY = 0.8 * u; x.fillText(NAMEW, cx, yy);
          if (shine > 0 && shine < 1) { x.shadowColor = 'transparent'; x.globalCompositeOperation = 'source-atop'; const sx = lerp(-W * 0.3, W * 1.3, shine), gg = x.createLinearGradient(sx - 8 * u, 0, sx + 8 * u, 0); gg.addColorStop(0, 'rgba(247,192,50,0)'); gg.addColorStop(0.5, 'rgba(255,240,190,.95)'); gg.addColorStop(1, 'rgba(247,192,50,0)'); x.fillStyle = gg; x.fillRect(0, yy - sz, W, sz * 2); } x.restore();
          if (ll > 3.5) { const lk = K(ll, 3.9, 0.55); x.fillStyle = Y; x.shadowColor = 'rgba(247,192,50,.8)'; x.shadowBlur = 2 * u; x.fillRect(W / 2 - (W - 14 * u) / 2 * lk, H * 0.69 + fs * 0.66, (W - 14 * u) * lk, 0.55 * u); x.shadowColor = 'transparent'; } }
        // the logo: ring draws, metal logo lands with a flare
        if (ll > 3.55) { const k0 = ll - 3.55, lcx = cx, lcy = H * 0.4, R = 17 * u, rk = eo5(K(k0, 0, 0.55)), lk = back(K(k0, 0.35, 0.5));
          x.save(); x.strokeStyle = Y; x.lineWidth = 0.8 * u; x.shadowColor = 'rgba(247,192,50,.9)'; x.shadowBlur = 2.6 * u; x.beginPath(); x.arc(lcx, lcy, R + 2 * u, -1.5708, -1.5708 + 6.2832 * rk); x.stroke(); x.restore();
          if (ok(logoM) && lk > 0) { const sz = R * 2 * lk; x.save(); x.globalAlpha = Math.min(1, lk * 2); x.shadowColor = 'rgba(0,0,0,.5)'; x.shadowBlur = 4 * u; x.shadowOffsetY = 2 * u; x.drawImage(logoM, lcx - sz / 2, lcy - sz / 2, sz, sz); x.restore(); }
          const fl = K(k0, 0.4, 0.7); if (fl > 0 && fl < 1) { const fw = W * 1.2 * Math.sin(fl * 3.14), g = x.createLinearGradient(lcx - fw / 2, 0, lcx + fw / 2, 0); g.addColorStop(0, 'rgba(255,214,110,0)'); g.addColorStop(0.5, 'rgba(255,255,255,.95)'); g.addColorStop(1, 'rgba(255,214,110,0)'); x.save(); x.globalCompositeOperation = 'lighter'; x.fillStyle = g; x.fillRect(lcx - fw / 2, lcy - 0.35 * u, fw, 0.7 * u); x.restore(); }
          const tg = [T('QUALITY'), T('WARRANTY'), T('PRICE')].join('  ·  '), n = Math.floor(tg.length * eo5(K(k0, 0.9, 0.8))); mono(tg.slice(0, n), SZ.lab, Y, cx, H * 0.78, 'center', 0.18); mono('AL MURAR · DEIRA · SINCE 2003', SZ.lab * 0.85, '#8C9096', cx, H * 0.82, 'center', 0.16); } } } };
    // ================= BRANDS: one card per brand, the brand's own colour and mark, live numbers; the pace quickens, then the wall
    const BIDS3 = (() => { const ids = Object.keys(LV.brandParts).filter((k) => BR.indexOf(k) >= 0).sort((a, b) => LV.brandParts[b] - LV.brandParts[a]).slice(0, 8); return ids.length >= 6 ? ids : ['apple', 'samsung', 'redmi', 'huawei', 'xiaomi', 'poco', 'honor', 'oppo']; })();
    const BCOL = { apple: '#1D1D1F', samsung: '#1428A0', xiaomi: '#FF6900', redmi: '#E3382B', poco: '#F5B800', huawei: '#CF0A2C', honor: '#0A8FD6', oppo: '#1D8F4F', google: '#4285F4', oneplus: '#EB0028', realme: '#FFC915', vivo: '#415FFF', infinix: '#00B67A', tecno: '#0A6CFF', nokia: '#124191' };
    const BDUR = [0.85, 0.62, 0.5, 0.45, 0.4, 0.4, 0.4, 0.4], BSTART = [0]; BDUR.forEach((d, i) => BSTART.push(BSTART[i] + d)); const BWALL = BSTART[8] + 0.2, BTOT = BWALL + 1.9;
    const BKIND = ['y', 'g', 'w', 'y', 'g', 'w', 'y', 'g'], CARD = { y: ['#26282B', '#FFFFFF', true], g: ['#FFFFFF', G, false], w: ['#26282B', '#FFFFFF', true] }, LIGHTB = { poco: 1, realme: 1 };
    const brandScene = { d: BTOT, f: (l, t) => {
      if (l < BWALL) {
        let j = 0; for (let q = 0; q < 8; q++) if (l >= BSTART[q]) j = q; const ll = l - BSTART[j], bk = BKIND[j], pk = BKIND[Math.max(0, j - 1)], id = BIDS3[j] || BIDS3[0], bi = BR.indexOf(id), nm = ((LV.brandNames[id] || id) + '').toUpperCase();
        if (j > 0) flood(ll, 0, pk, bk, j % 2 ? 1 : -1); else BGF[bk](t);
        const ghost = nm; marquee(ghost, H * 0.3, 22 * u, j % 2 ? 1 : -1, l, INK[bk], 0.12, false); marquee(ghost, H * 0.85, 22 * u, j % 2 ? -1 : 1, l, INK[bk], 0.12, false);
        title(l, 'Every brand you repair.', bk, 0.05); mono('0' + (j + 1) + ' / 08', SZ.lab, INK[bk], W - 7 * u, H * 0.205, 'right', 0.2);
        // the card
        const [cc, ct0, dk0] = CARD[bk], ct = LIGHTB[id] ? G : '#FFFFFF', dk = !LIGHTB[id], e = (() => { const kk = j % 6, p = K(ll, 0.05, 0.3); return kk === 3 ? eo5(p) : back(p); })(), cw = 80 * u, ch = 62 * u, cxx = W / 2, cyy = H * 0.52, kind = j % 6;
        x.save(); x.translate(cxx, cyy);
        if (kind === 0) x.translate(0, -(1 - e) * H * 0.7); else if (kind === 1) { x.translate(-(1 - e) * W * 1.1, 0); x.transform(1, 0, 0.2 * (1 - e), 1, 0, 0); } else if (kind === 2) x.scale(Math.max(0.02, e), 1); else if (kind === 3) x.translate(0, (1 - e) * H * 0.7); else if (kind === 4) { const s = lerp(2.2, 1, eo5(K(ll, 0.05, 0.3))); x.scale(s, s); } else { x.translate((1 - e) * W * 1.1, 0); x.transform(1, 0, -0.2 * (1 - e), 1, 0, 0); }
        x.globalAlpha = Math.min(1, e * 2.5); x.shadowColor = 'rgba(0,0,0,.4)'; x.shadowBlur = 3 * u; x.shadowOffsetY = 1.4 * u; const bc = BCOL[id] || cc, onL = !!LIGHTB[id]; x.fillStyle = bc; rr(x, -cw / 2, -ch / 2, cw, ch, 3.5 * u); x.fill(); x.shadowColor = 'transparent'; { const gg = x.createLinearGradient(-cw / 2, -ch / 2, cw / 2, ch / 2); gg.addColorStop(0, 'rgba(255,255,255,.22)'); gg.addColorStop(0.5, 'rgba(255,255,255,0)'); gg.addColorStop(1, 'rgba(0,0,0,.28)'); x.fillStyle = gg; rr(x, -cw / 2, -ch / 2, cw, ch, 3.5 * u); x.fill(); }
        // the brand colour band
        const band = eo5(K(ll, 0.18, 0.3)); x.save(); rr(x, -cw / 2, -ch / 2, cw, ch, 3.5 * u); x.clip(); x.fillStyle = 'rgba(255,255,255,.9)'; x.fillRect(-cw / 2, ch / 2 - 1.4 * u, cw * band, 1.4 * u); x.restore();
        const im = dk ? tinted(bi) : brands[bi]; if (im && (im.width || im.naturalWidth)) { const nw = im.naturalWidth || im.width, nh = im.naturalHeight || im.height; let iw = 36 * u, ih = iw * nh / nw; if (ih > 14 * u) { ih = 14 * u; iw = ih * nw / nh; } x.drawImage(im, -iw / 2, -ch / 2 + 6 * u + (14 * u - ih) / 2, iw, ih); }
        const fsn = Math.min(TSZ(), fit(nm, TSZ(), cw - 10 * u, 800)); sg(nm, fsn, ct, 0, -ch / 2 + 28 * u, 'center', 800);
        const dk1 = K(ll, 0.25, 0.4), p1 = counter(LV.brandParts[id] || 0, dk1), m1 = counter(LV.brandModels && LV.brandModels[id] ? LV.brandModels[id] : 0, dk1);
        const hasM = !!(LV.brandModels && LV.brandModels[id]); const cols = hasM ? 2 : 1; [[p1, 'PARTS'], [m1, 'MODELS']].slice(0, cols).forEach(([v, lab], q) => { const px = cols === 1 ? 0 : (q ? 1 : -1) * cw * 0.22; sg(v, SZ.num * 0.9, ct, px, ch / 2 - 18 * u, 'center', 800); mono(T(lab), SZ.lab, ct, px, ch / 2 - 10.2 * u, 'center', 0.2); });
        x.restore();
        if (ll < 0.45 && ll > 0.12) { const sh = (1 - (ll - 0.12) / 0.33) * 0.9 * u; x.save(); x.translate(Math.sin(ll * 120) * sh, Math.cos(ll * 100) * sh); x.restore(); }
      } else {
        const w = l - BWALL; BGF.g(t); const names = BIDS3.concat(Object.keys(LV.brandParts).filter((k) => BIDS3.indexOf(k) < 0 && BR.indexOf(k) >= 0)).map((k) => ((LV.brandNames[k] || k) + '').toUpperCase());
        for (let r = 0; r < 8; r++) { const txt = names.slice(r % names.length).concat(names.slice(0, r % names.length)).join('  ·  '), yy = H * (0.27 + r * 0.088), en = eo5(K(w, r * 0.04, 0.3)); x.save(); x.globalAlpha = en; x.translate((r % 2 ? 1 : -1) * (1 - en) * W, 0); marquee(txt, yy, 11 * u, r % 2 ? 1 : -1, l + r, r % 2 ? '#FFFFFF' : Y, r % 2 ? 0.55 : 0.95, r % 2 === 0); x.restore(); }
        const sk = K(w, 0.5, 0.3); if (sk > 0) { const k = back(sk); x.save(); x.translate(W / 2, H * 0.5); x.rotate(-0.04); x.scale(lerp(1.8, 1, k), lerp(1.8, 1, k)); x.globalAlpha = Math.min(1, sk * 3); const bw = 88 * u, bh = 34 * u; /* live totals */ x.shadowColor = 'rgba(0,0,0,.5)'; x.shadowBlur = 4 * u; x.fillStyle = Y; rr(x, -bw / 2, -bh / 2, bw, bh, 2 * u); x.fill(); x.shadowColor = 'transparent'; const tx = counter(LV.brands, K(w, 0.55, 0.5)) + ' ' + T('BRANDS'); sg(tx, fit(tx, 16 * u, bw - 8 * u, 800), G, 0, -5 * u, 'center', 800); mono(counter(LV.total, K(w, 0.6, 0.8)) + ' ' + T('PARTS') + '  ·  ' + counter(LV.models, K(w, 0.6, 0.8)) + ' ' + T('MODELS'), SZ.lab * 1.15, G, 0, 8 * u, 'center', 0.2); mono(T('ALL IN STOCK'), SZ.lab, 'rgba(38,40,43,.75)', 0, 12.5 * u, 'center', 0.28); x.restore(); }
        title(l, 'Every brand you repair.', 'g', 0.0); } } };
    // ================= GRADES: five real tags, one at a time, each with its own entrance, its real price, its maker and live stock; then the ladder
    const GR3 = [['IN', 'Incell', 'ZY', 'solid', '#E4E5E7', G], ['AQ', 'AAA', 'GX', 'ring', '#FFFFFF', G], ['OL', 'OLED Soft', 'YK', 'solid', Y, G], ['OB', 'OLED Big', 'Repaired OLED', 'grad', ['#A78BFA', '#7C3AED'], '#FFFFFF'], ['OR', 'Original', 'Service Pack', 'solid', '#26282B', Y]];
    const GBK = ['w', 'g', 'y', 'w', 'g'], GD = 0.78, GT0 = 0.2, GLAD = GT0 + 5 * GD, GTOT = GLAD + 1.9;
    const tag3 = (name, kind, bg, fg, s, a) => { x.save(); x.font = '700 ' + s + 'px ' + F.jb; const tw = x.measureText(name).width + s * 1.8, th = s * 2.1; x.globalAlpha = a === undefined ? 1 : a; x.shadowColor = 'rgba(0,0,0,.35)'; x.shadowBlur = 2.4 * u; x.shadowOffsetY = 1 * u; if (kind === 'grad') { const g = x.createLinearGradient(-tw / 2, -th / 2, tw / 2, th / 2); g.addColorStop(0, bg[0]); g.addColorStop(0.6, bg[1]); x.fillStyle = g; } else x.fillStyle = bg; rr(x, -tw / 2, -th / 2, tw, th, th / 2); x.fill(); x.shadowColor = 'transparent'; if (kind === 'ring') { x.strokeStyle = Y; x.lineWidth = s * 0.12; x.stroke(); } x.fillStyle = fg; x.textAlign = 'center'; x.textBaseline = 'middle'; x.fillText(name, 0, th * 0.04); x.restore(); return [tw, th]; };
    const gradeScene = { d: GTOT, f: (l, t) => {
      if (l < GLAD) {
        let j = Math.min(4, Math.max(0, Math.floor((l - GT0) / GD))); const ll = l - GT0 - j * GD, [code, nm, mk, kind, bg, fg] = GR3[j], bk = GBK[j], pk = GBK[Math.max(0, j - 1)];
        if (j > 0 || l > GT0) { if (j > 0) flood(ll, 0, pk, bk, j % 2 ? 1 : -1); else BGF[bk](t); } else BGF[bk](t);
        marquee(T('GRADE') + ' 0' + (j + 1), H * 0.4, 30 * u, j % 2 ? 1 : -1, l, INK[bk], 0.1, false); marquee(T('GRADE') + ' 0' + (j + 1), H * 0.78, 30 * u, j % 2 ? -1 : 1, l, INK[bk], 0.1, false);
        title(l, 'Pick the quality you need.', bk, 0.05); mono('0' + (j + 1) + ' / 05  ·  ' + T('iPhone 16 Pro Max screen'), SZ.lab, INK[bk], W / 2, H * 0.215, 'center', 0.16);
        const kk = j % 5, p = K(ll, 0.04, 0.35), e = back(p), cx = W / 2, cy = H * 0.43; x.save(); x.translate(cx, cy);
        if (kk === 0) x.translate(0, -(1 - e) * H * 0.6); else if (kk === 1) x.translate((1 - e) * W, 0); else if (kk === 2) { const s = lerp(0.2, 1, e); x.scale(s, s); x.rotate((1 - e) * 1.2); } else if (kk === 3) x.translate(-(1 - e) * W, 0); else x.translate(0, (1 - e) * H * 0.6);
        const s0 = fit(T(nm), 8.5 * u, 70 * u, 700) * 1; const tf = Math.min(8.6 * u, s0); const [tw, th] = tag3(T(nm), kind, bg, fg, tf, Math.min(1, e * 2)); x.restore();
        // pom-pom: a burst of rings and confetti at the landing
        if (ll > 0.15 && ll < 0.85) { const q2 = K(ll, 0.15, 0.7); x.save(); x.strokeStyle = bk === 'g' ? Y : G; x.globalAlpha = 1 - q2; x.lineWidth = 0.8 * u; rr(x, cx - tw / 2 - q2 * 14 * u, cy - th / 2 - q2 * 9 * u, tw + q2 * 28 * u, th + q2 * 18 * u, (th + q2 * 18 * u) / 2); x.stroke(); x.restore(); for (let q = 0; q < 16; q++) { const a = hash(q + j * 5) * 6.283, d0 = (10 + hash(q * 3 + j) * 34) * u * eo3(q2); x.save(); x.globalAlpha = 1 - q2; x.translate(cx + Math.cos(a) * d0 * 1.3, cy + Math.sin(a) * d0 * 0.7); x.rotate(a + q2 * 4); x.fillStyle = q % 3 === 0 ? Y : q % 3 === 1 ? (bk === 'g' ? '#FFFFFF' : G) : (kind === 'grad' ? '#A78BFA' : Y); x.fillRect(-0.6 * u, -1.2 * u, 1.2 * u, 2.4 * u); x.restore(); } }
        // real price, maker, live stock
        const pk2 = K(ll, 0.3, 0.45), price = LV.price(code); if (pk2 > 0) { x.save(); x.translate(cx, H * 0.6); x.scale(back(pk2), back(pk2)); sg('AED ' + counter(price || 0, K(ll, 0.3, 0.5)), SZ.num * 1.5, INK[bk], 0, 0, 'center', 800); x.restore(); }
        const ck = K(ll, 0.45, 0.35); if (ck > 0) { const row = [[T(mk), 'MAKER'], [counter(LV.gradeParts[code] || 0, K(ll, 0.45, 0.5)), 'PARTS']]; row.forEach(([v, lab], q) => { x.save(); x.globalAlpha = Math.min(1, ck * 2); x.translate(W / 2 + (q ? 1 : -1) * 22 * u, H * 0.74 + (1 - eo3(ck)) * 6 * u); const wv = Math.max(34 * u, 12 * u); x.fillStyle = bk === 'g' ? 'rgba(255,255,255,.1)' : bk === 'y' ? 'rgba(38,40,43,.9)' : G; rr(x, -wv / 2, -6.5 * u, wv, 13 * u, 2 * u); x.fill(); x.strokeStyle = Y; x.lineWidth = 0.35 * u; x.stroke(); sg(v, fit(v, 4.6 * u, wv - 5 * u, 800), bk === 'y' ? '#FFFFFF' : Y, 0, -1.4 * u, 'center', 800); mono(lab === 'MAKER' ? T('MAKER') : T(lab), SZ.lab * 0.85, 'rgba(255,255,255,.8)', 0, 3.6 * u, 'center', 0.2); x.restore(); }); }
        // a bar scaled to the price, the whole ladder in one line
        const bwid = 76 * u, bx = (W - bwid) / 2, by = H * 0.87; x.fillStyle = bk === 'g' ? 'rgba(255,255,255,.18)' : 'rgba(38,40,43,.2)'; rr(x, bx, by, bwid, 2.2 * u, 1.1 * u); x.fill(); x.fillStyle = bk === 'g' ? Y : G; rr(x, bx, by, Math.max(2.2 * u, bwid * ((price || 0) / (LV.price('OR') || 575)) * eo5(K(ll, 0.35, 0.5))), 2.2 * u, 1.1 * u); x.fill();
      } else {
        // the ladder: all five tags with price, maker and stock; rows pop in, a highlight sweeps down
        const w = l - GLAD; flood(w, 0, 'g', 'y', 1); title(l, 'Pick the quality you need.', 'y', 0.0);
        const rows = GR3.slice().reverse(), y0 = H * 0.23, rh = 16 * u; rows.forEach(([code, nm, mk, kind, bg, fg], i) => { const st = 0.3 + i * 0.16, e = back(K(w, st, 0.35)); if (e <= 0) return; const py = y0 + i * (rh + 1.6 * u); x.save(); x.translate(0, py); x.globalAlpha = Math.min(1, e * 2); x.translate((i % 2 ? 1 : -1) * (1 - e) * W * 0.3, 0); x.fillStyle = G; x.shadowColor = 'rgba(0,0,0,.35)'; x.shadowBlur = 2 * u; x.shadowOffsetY = 0.8 * u; rr(x, 5 * u, 0, 90 * u, rh, 2.5 * u); x.fill(); x.shadowColor = 'transparent';
          x.save(); x.translate(5 * u + 22 * u, rh / 2); tag3(T(nm), kind, bg, fg, 3.6 * u); x.restore(); mono(T(mk), SZ.lab, 'rgba(255,255,255,.75)', 5 * u + 40 * u, rh * 0.36, 'left', 0.12); mono(counter(LV.gradeParts[code] || 0, K(w, st + 0.1, 0.5)) + ' ' + T('PARTS'), SZ.lab, Y, 5 * u + 40 * u, rh * 0.68, 'left', 0.12); sg('AED ' + counter(LV.price(code) || 0, K(w, st + 0.1, 0.5)), SZ.num * 0.62, '#FFFFFF', 95 * u - 3 * u, rh / 2, 'right', 800);
          const hs = K(w, 1.0, 0.7); if (hs > 0 && hs < 1) { x.save(); rr(x, 5 * u, 0, 90 * u, rh, 2.5 * u); x.clip(); const sx = (hs * 1.6 - 0.3) * W; x.fillStyle = 'rgba(255,255,255,.18)'; x.beginPath(); x.moveTo(sx, 0); x.lineTo(sx + 6 * u, 0); x.lineTo(sx - 4 * u, rh); x.lineTo(sx - 10 * u, rh); x.fill(); x.restore(); } x.restore(); }); } } };
    // ================= MAKERS: a departure board, every name flips through letters and lands on the real count
    const MKR = [['service-pack', 'SERVICE PACK'], ['gx', 'GX'], ['taiwan', 'TAIWAN'], ['yk', 'YK'], ['oem', 'OEM'], ['zy', 'ZY']];
    const FL = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789';
    const makerScene = { d: 4.6, f: (l, t) => {
      BGF.g(t); title(l, 'Know who made your part.', 'g', 0.05); const rows = MKR, y0 = H * 0.23, rh = 13.6 * u, gp = 1.6 * u;
      rows.forEach(([id, nm], r) => { const st = 0.35 + r * 0.38, ll = l - st; if (ll < -0.05) return; const py = y0 + r * (rh + gp), n = nm.length, tw = Math.min(5 * u, 50 * u / n), th = rh * 0.74, e = eo5(K(ll, 0, 0.2)); x.save(); x.translate((r % 2 ? 1 : -1) * (1 - e) * W * 0.5, py); x.globalAlpha = Math.min(1, e * 2);
        mono('0' + (r + 1), SZ.lab, Y, 4 * u, rh / 2, 'left', 0.2);
        for (let i = 0; i < n; i++) { const ch = nm[i], land = 0.25 + i * 0.07, fl = K(ll, 0, land), cur = fl >= 1 ? ch : ch === ' ' ? ' ' : FL[Math.floor((hash(i * 7 + r) + ll * 22) * 36) % 36], px = 10 * u + i * (tw + 0.5 * u), sq = fl < 1 ? 0.6 + 0.4 * Math.abs(Math.sin(ll * 30 + i)) : 1; if (ch === ' ') continue;
          x.save(); x.translate(px + tw / 2, rh / 2); x.scale(1, sq); x.fillStyle = Y; rr(x, -tw / 2, -th / 2, tw, th, 0.8 * u); x.fill(); x.fillStyle = 'rgba(38,40,43,.35)'; x.fillRect(-tw / 2, -0.12 * u, tw, 0.24 * u); sg(cur, th * 0.66, G, 0, 0.2 * u, 'center', 800); x.restore(); }
        const cnt = LV.makerParts[id] || 0, cs = counter(cnt, K(ll, 0.2, 0.7)); sg(cs, SZ.num, '#FFFFFF', W - 15 * u, rh * 0.42, 'right', 800); mono(T('PARTS'), SZ.lab * 0.9, 'rgba(255,255,255,.7)', W - 13.5 * u, rh * 0.5, 'left', 0.1);
        const bwid = Math.max(1, cnt / 208) * 0; x.restore(); });
      // the hazard tape ticker along the bottom
      { const k = eo5(K(l, 2.9, 0.4)); if (k > 0) { x.save(); x.translate(0, H * 0.935 + (1 - k) * 12 * u); x.fillStyle = Y; x.fillRect(0, 0, W, 8.5 * u); x.save(); x.beginPath(); x.rect(0, 0, W, 8.5 * u); x.clip(); x.fillStyle = G; const off = (l * 14 * u) % (6 * u); for (let s2 = -10 * u; s2 < W + 10 * u; s2 += 6 * u) { x.beginPath(); x.moveTo(s2 + off, 8.5 * u); x.lineTo(s2 + off + 1.8 * u, 8.5 * u); x.lineTo(s2 + off + 1.8 * u + 8.5 * u, 0); x.lineTo(s2 + off + 8.5 * u, 0); x.closePath(); x.fill(); } x.restore(); const ttl = T('TESTED BEFORE IT SHIPS'); x.font = '800 ' + 3.6 * u + 'px ' + F.sg; const lw = x.measureText(ttl).width + 8 * u; x.fillStyle = G; x.fillRect(W / 2 - lw / 2, 1.2 * u, lw, 6.1 * u); sg(ttl, 3.6 * u, Y, W / 2, 4.4 * u, 'center', 800); x.restore(); } } } };
    // ================= THE SHOP CLIPS: the whole real screen (never cropped) in a custom tech box on a brand-colour stage, each clip with its own entrance and live numbers
    const clip3 = (from, eyebrow, head, dur, opt) => ({ seg: segOf(from), vid: true, d: dur, tr: opt.tr, f: (el, t) => {
      const bk = opt.bk, c = ACC[bk]; BGF[bk](t || 0);
      marquee(opt.word, H * 0.2, 24 * u, -1, el, INK[bk], 0.13, false); marquee(opt.word, H * 0.84, 24 * u, 1, el, INK[bk], 0.13, false);
      x.save(); x.fillStyle = bk === 'g' ? 'rgba(247,192,50,.13)' : 'rgba(38,40,43,.09)'; x.beginPath(); x.moveTo(W * 0.66, 0); x.lineTo(W, 0); x.lineTo(W, H); x.lineTo(W * 0.38, H); x.closePath(); x.fill(); x.restore();
      sg(opt.step, SZ.num * 1.3, c, 7 * u, H * 0.082, 'left', 800); mono(T(eyebrow), SZ.lab, INK[bk], 7 * u + 21 * u, H * 0.082, 'left', 0.22);
      const video = VID, md = video && video.readyState >= 1 && video.videoWidth > 0, ratio = md ? video.videoWidth / video.videoHeight : 880 / 1244, inset = 1.1 * u, bar = 6.4 * u, ih = 79 * u, iw = ih * ratio, bw = iw + 2 * inset, bh = ih + bar + inset, cy = H * 0.505, en = back(K(el, 0, 0.55)), kd = opt.entry || 0;
      if (md) { const wanted = (opt.seg || segOf(from)) + el; if (video.playbackRate !== 1) video.playbackRate = 1; if (!video.seeking && Math.abs(video.currentTime - wanted) > 0.6) video.currentTime = wanted; if (video.paused) video.play().catch(() => {}); }
      x.save(); x.translate(W / 2, cy + Math.sin(el * 1.3) * 0.5 * u); const pe = eo5(K(el, 0, 0.6));
      if (kd === 0) { x.translate(0, -(1 - en) * H * 0.7); x.rotate(-(1 - en) * 0.1); } else if (kd === 1) { x.translate(-(1 - pe) * W, 0); x.transform(1, 0, 0.18 * (1 - pe), 1, 0, 0); } else if (kd === 2) { x.translate((1 - pe) * W, 0); x.transform(1, 0, -0.18 * (1 - pe), 1, 0, 0); } else if (kd === 3) { const s = lerp(2.4, 1, pe); x.scale(s, s); x.globalAlpha = Math.min(1, pe * 2); } else if (kd === 4) { x.translate(0, (1 - pe) * H * 0.7); x.rotate((1 - pe) * 0.08); } else { x.scale(Math.max(0.02, pe), 1); }
      const X0 = -bw / 2, Y0 = -bh / 2, ch = 5 * u;
      x.strokeStyle = bk === 'g' ? 'rgba(247,192,50,.55)' : 'rgba(38,40,43,.35)'; x.lineWidth = 0.5 * u; chamfer(X0 - 2.2 * u, Y0 - 2.2 * u, bw, bh, ch); x.stroke(); chamfer(X0 + 4.4 * u, Y0 + 4.4 * u, bw, bh, ch); x.stroke();
      x.fillStyle = bk === 'g' ? Y : G; chamfer(X0 + 2.4 * u, Y0 + 2.4 * u, bw, bh, ch); x.fill();
      x.fillStyle = G; chamfer(X0, Y0, bw, bh, ch); x.fill(); x.strokeStyle = Y; x.lineWidth = 0.5 * u; chamfer(X0 + 0.3 * u, Y0 + 0.3 * u, bw - 0.6 * u, bh - 0.6 * u, ch); x.stroke();
      [Y, '#FFFFFF', 'rgba(255,255,255,.4)'].forEach((cc, q) => { x.fillStyle = cc; x.beginPath(); x.arc(X0 + (7 + q * 3.4) * u, Y0 + bar / 2, 0.95 * u, 0, 6.283); x.fill(); });
      mono('SAMELECTRONICS · SHOP', 1.7 * u, 'rgba(255,255,255,.7)', X0 + bw - 4 * u, Y0 + bar / 2 + 0.1 * u, 'right', 0.18);
      x.save(); chamfer(X0 + inset, Y0 + bar, iw, ih, ch * 0.7); x.clip(); x.translate(X0 + inset + iw / 2, Y0 + bar + ih / 2);
      if (md && video.readyState >= 2) x.drawImage(video, -iw / 2, -ih / 2, iw, ih); else { x.fillStyle = '#2E3033'; x.fillRect(-iw / 2, -ih / 2, iw, ih); const sy = ((el * 0.9) % 1) * ih - ih / 2; x.fillStyle = 'rgba(247,192,50,.14)'; x.fillRect(-iw / 2, sy - 3 * u, iw, 6 * u); }
      x.restore();
      { const sw = K(el, 0.5, 0.8); if (sw > 0 && sw < 1) { x.save(); chamfer(X0, Y0, bw, bh, ch); x.clip(); const sx = (sw * 2.4 - 1.2) * bw, g = x.createLinearGradient(sx - bw * 0.2, Y0, sx + bw * 0.2, Y0 + bh); g.addColorStop(0, 'rgba(255,255,255,0)'); g.addColorStop(0.5, 'rgba(255,255,255,.3)'); g.addColorStop(1, 'rgba(255,255,255,0)'); x.fillStyle = g; x.fillRect(X0, Y0, bw, bh); x.restore(); } }
      x.restore();
      (opt.chips || []).forEach(([txt, fx, fy, at]) => { const a = K(el, at, 0.3) * (1 - K(el, at + 1.7, 0.3)); callout(txt, W * fx, H * fy - (1 - eo3(K(el, at, 0.5))) * 3 * u, a, bk === 'g' ? Y : bk === 'y' ? '#FFFFFF' : Y); });
      // the sticker caption on the box's lower edge
      { const k = back(K(el, 0.5, 0.45)), out = 1 - K(el, dur - 0.3, 0.3), a = Math.min(1, k * 2) * out; if (a > 0) { const txt = T(head), fs = fit(txt, SZ.sub * 1.25, 62 * u, 800); x.font = '800 ' + fs + 'px ' + F.sg; const w = x.measureText(txt).width + 9 * u, h = fs + 8 * u; x.save(); x.globalAlpha = a; x.translate(W * 0.5, cy + bh / 2 + 3 * u + (1 - k) * 10 * u); x.rotate(-0.03); x.scale(0.8 + 0.2 * k, 0.8 + 0.2 * k); x.fillStyle = bk === 'g' ? Y : G; x.fillRect(-w / 2 + 1.6 * u, -h / 2 + 1.6 * u, w, h); x.fillStyle = '#FFFFFF'; x.fillRect(-w / 2, -h / 2, w, h); x.fillStyle = bk === 'g' ? Y : G; x.fillRect(-w / 2, -h / 2, 1.6 * u, h); sg(txt, fs, G, -w / 2 + 4.5 * u, 0.2 * u, 'left', 800); x.restore(); } }
    } });
    // ================= SAMSOOM: a small, steady Samsoom above a real chat; customers write in their own language, he answers in it
    const CHAT = [['¿Tienes pantalla A54?', 'Sí, en stock ✓'], ['شاشة A54 متوفرة؟', 'نعم، متوفرة ✓'], ['Écran iPhone 15 ?', 'Oui, en stock ✓'], ['A54 की स्क्रीन?', 'हाँ, उपलब्ध ✓'], ['有 iPhone 屏幕吗？', '有货 ✓'], ['Akku fürs P30?', 'Ja, auf Lager ✓']];
    const samScene = { d: 6.4, tr: 'bands', f: (l, t) => {
      BGF.g(t); for (let r = 0; r < 4; r++) marquee(LANGN.join('  ·  '), H * (0.27 + r * 0.22), 10 * u, r % 2 ? 1 : -1, l * 1.6 + r, r % 2 ? '#FFFFFF' : Y, 0.22, false);
      title(l, 'He answers in your language.', 'g', 0.05);
      const cx = W / 2, cy = H * 0.37, ent = back(K(l, 0.1, 0.6)), rad = 22 * u * ent; x.save(); x.fillStyle = '#F4F2EE'; x.shadowColor = 'rgba(0,0,0,.4)'; x.shadowBlur = 3 * u; x.beginPath(); x.arc(cx, cy, rad, 0, 6.283); x.fill(); x.shadowColor = 'transparent'; x.strokeStyle = Y; x.lineWidth = 1.2 * u; x.stroke(); x.restore();
      const PD = 1.55, pi = Math.min(CHAT.length - 1, Math.floor(Math.max(0, l - 0.5) / PD)), pl = Math.max(0, l - 0.5) - pi * PD, flip = pl > 0.95;
      const bob = Math.sin(t * 2.2) * 0.8 * u + (1 - eo5(K(l, 0, 0.5))) * 30 * u; samFace(cx, cy + 1 * u, 34 * u * ent, t, pl > 0.5 && pl < 1.0 ? 'think' : 'happy', bob, flip);
      if (l > 0.5) { const [q, a] = CHAT[pi], bwid = 62 * u, bhh = 10 * u, out = 1 - K(pl, PD - 0.25, 0.25), ke = back(K(pl, 0, 0.3)), re = back(K(pl, 0.95, 0.3));
        const bub = (txt, X, Yy, col, tc, k, side) => { x.save(); x.globalAlpha = Math.min(1, k * 2) * out; x.translate(X, Yy); x.scale(0.7 + 0.3 * k, 0.7 + 0.3 * k); x.shadowColor = 'rgba(0,0,0,.4)'; x.shadowBlur = 2.4 * u; x.shadowOffsetY = 0.9 * u; x.fillStyle = col; rr(x, -bwid / 2, -bhh / 2, bwid, bhh, 3 * u); x.fill(); x.beginPath(); const sx = side < 0 ? -1 : 1; x.moveTo(sx * (bwid / 2 - 9 * u), bhh / 2 - 0.4 * u); x.lineTo(sx * (bwid / 2 - 2 * u), bhh / 2 - 0.4 * u); x.lineTo(sx * (bwid / 2 - 1 * u), bhh / 2 + 3.6 * u); x.closePath(); x.fill(); x.shadowColor = 'transparent'; const fs = fit(txt, SZ.sub, bwid - 7 * u, 700); x.font = '700 ' + fs + 'px ' + F.sg; x.fillStyle = tc; x.textAlign = 'center'; x.textBaseline = 'middle'; x.direction = 'ltr'; x.fillText(txt, 0, 0.3 * u); x.restore(); };
        bub(q, 7 * u + bwid / 2, H * 0.63, '#FFFFFF', G, ke, -1);
        if (pl > 0.5 && pl < 0.95) { x.save(); x.globalAlpha = out; for (let d = 0; d < 3; d++) { x.fillStyle = Y; x.beginPath(); x.arc(W - 7 * u - bwid + 8 * u + d * 4.2 * u, H * 0.74 + Math.sin(pl * 14 + d) * 0.7 * u, 1.1 * u, 0, 6.283); x.fill(); } x.restore(); }
        if (pl > 0.95) bub(a, W - 7 * u - bwid / 2, H * 0.74, Y, G, re, 1); }
      if (l > 0.3) { const n24 = Math.max(3, Math.round(24 * eo5(K(l, 0.4, 1.2)))); sg(String(n24), SZ.num * 1.2, Y, W / 2 - 8 * u, H * 0.92, 'right', 800); mono(T('LANGUAGES'), SZ.lab, '#FFFFFF', W / 2 - 5 * u, H * 0.92, 'left', 0.22); } } };
    // ================= THE ENDING: words in the intro's style, then the iPad itself shatters (the real picture breaks into shards) and the shop is underneath
    const snapC = document.createElement('canvas'); snapC.width = W; snapC.height = H; const snapX = snapC.getContext('2d'); let snapKey = '';
    const MSG = ['Tested before it ships', 'Warranty on every grade', 'Trusted since 2003'], MD = 0.85, MT = MD * 3 + 0.5, BREAK = MT + 0.15;
    const msgScene = (l, t) => {
      const cx = W / 2, cy = H * 0.5, kinds = ['rise', 'slide', 'slam'], bks = ['g', 'y', 'w'];
      if (l < MD * 3) { const i = Math.min(2, Math.floor(l / MD)), ll = l - i * MD, txt = T(MSG[i]); if (i > 0) flood(ll, 0, bks[i - 1], bks[i], i % 2 ? 1 : -1); else BGF.g(t); const lines = txt.split(' '), half = Math.ceil(lines.length / 2), r1 = lines.slice(0, half).join(' '), r2 = lines.slice(half).join(' '), fs = Math.min(fit(r1, 14 * u, W * 0.9, 800), fit(r2 || ' ', 14 * u, W * 0.9, 800)); kword(r1, cx, cy - fs * 0.62, fs, INK[bks[i]], ll - 0.1, kinds[i], i % 2 ? -1 : 1); if (r2) kword(r2, cx, cy + fs * 0.62, fs, ACC[bks[i]] === G ? '#FFFFFF' : Y, ll - 0.2, kinds[i], i % 2 ? 1 : -1); }
      else { BGF.g(t); const fs = Math.min(...MSG.map((m) => fit(T(m), 9 * u, W * 0.88, 800))); MSG.forEach((m, i) => { const e = eo5(K(l - MD * 3, i * 0.08, 0.3)); x.save(); x.globalAlpha = e; sg(T(m), fs, i === 1 ? Y : '#FFFFFF', W / 2, H * (0.38 + i * 0.12), 'center', 800); x.restore(); }); } };
    const endScene = { d: BREAK + 3.4, tr: 'iris', f: (l, t) => {
      if (l < BREAK) { msgScene(Math.min(l, MT), t); return; }
      const key = (document.documentElement.lang || '') + '|' + W; if (key !== snapKey) { x.save(); msgScene(MT, 0); snapX.clearRect(0, 0, W, H); snapX.drawImage(cv, 0, 0); x.restore(); snapKey = key; }
      const bl = l - BREAK, ix = W * 0.62, iy = H * 0.4, cx = W / 2;
      // the shop underneath
      BGF.y(t); glow(ix, iy, 70 * u, '255,255,255', 0.5 * eo3(K(bl, 0.4, 0.8)), 'screen');
      const tk = back(K(bl, 1.0, 0.5)); if (tk > 0) { x.save(); x.translate(cx, H * 0.4); x.scale(0.7 + 0.3 * tk, 0.7 + 0.3 * tk); x.globalAlpha = Math.min(1, tk * 2); const w1 = T('SHOP NOW'); sg(w1, fit(w1, 17 * u, W * 0.84, 800), G, 0, 0, 'center', 800); x.restore(); mono(T('IN STOCK IN DEIRA.'), SZ.lab * 1.15, 'rgba(38,40,43,.8)', cx, H * 0.4 + 14 * u, 'center', 0.22); }
      const bk2 = back(K(bl, 1.6, 0.4)); if (bk2 > 0) { const pulse = 1 + 0.03 * Math.sin(Math.max(0, bl - 2.2) * 7), tp = K(bl, 2.2, 0.6), ex = eo3(K(bl, 1.9, 0.5)); x.save(); x.translate(cx, H * 0.62); x.scale(bk2 * pulse, bk2 * pulse); x.shadowColor = 'rgba(38,40,43,.45)'; x.shadowBlur = 3 * u; x.shadowOffsetY = 1.4 * u; x.fillStyle = G; rr(x, -30 * u, -7 * u, 60 * u, 14 * u, 7 * u); x.fill(); x.shadowColor = 'transparent'; const lbl = T('Open the shop') + (AR() ? '  ←' : '  →'); x.font = '800 ' + fit(lbl, 4.8 * u, 52 * u, 800) + 'px ' + F.sg; x.fillStyle = Y; x.textAlign = 'center'; x.textBaseline = 'middle'; x.fillText(lbl, 0, 0.3 * u); x.restore();
        const cxp = cx + 12 * u - (1 - ex) * 16 * u, cyp = H * 0.62 + 6 * u + (1 - ex) * 12 * u; if (tp > 0) { x.save(); x.strokeStyle = G; x.lineWidth = 0.8 * u; x.globalAlpha = 1 - tp; x.beginPath(); x.arc(cxp, cyp, (1 + tp * 9) * u, 0, 6.283); x.stroke(); x.restore(); } x.save(); x.translate(cxp, cyp); x.fillStyle = '#FFFFFF'; x.strokeStyle = G; x.lineWidth = 0.5 * u; x.beginPath(); x.moveTo(0, 0); x.lineTo(0, 7 * u); x.lineTo(1.9 * u, 5.3 * u); x.lineTo(3.4 * u, 8.2 * u); x.lineTo(4.7 * u, 7.5 * u); x.lineTo(3.2 * u, 4.7 * u); x.lineTo(5.4 * u, 4.5 * u); x.closePath(); x.fill(); x.stroke(); x.restore(); }
      mono(T('SHIPPED WORLDWIDE'), SZ.lab, 'rgba(38,40,43,.75)', cx, H * 0.94, 'center', 0.22);
      // the glass: a real picture of the screen broken into irregular shards that fall from the impact point outwards
      const COLS = 7, ROWS = 10, pts = []; for (let r = 0; r <= ROWS; r++) for (let c = 0; c <= COLS; c++) { const edge = c === 0 || c === COLS || r === 0 || r === ROWS; pts.push([c / COLS * W + (edge ? 0 : (hash(r * 11 + c) - 0.5) * W / COLS * 0.7), r / ROWS * H + (edge ? 0 : (hash(r * 7 + c * 3) - 0.5) * H / ROWS * 0.7)]); }
      const P = (r, c) => pts[r * (COLS + 1) + c], tris = []; for (let r = 0; r < ROWS; r++) for (let c = 0; c < COLS; c++) { const a = P(r, c), b = P(r, c + 1), d = P(r + 1, c + 1), e = P(r + 1, c); if ((r + c) % 2) { tris.push([a, b, e]); tris.push([b, d, e]); } else { tris.push([a, b, d]); tris.push([a, d, e]); } }
      const maxD = Math.hypot(W, H), fallT = bl - 0.7, quake = bl > 0.02 && bl < 0.4 ? (1 - bl / 0.4) * 1.1 * u : 0;
      x.save(); x.translate(Math.sin(bl * 130) * quake, Math.cos(bl * 110) * quake);
      tris.forEach((tr, q) => { const gx = (tr[0][0] + tr[1][0] + tr[2][0]) / 3, gy = (tr[0][1] + tr[1][1] + tr[2][1]) / 3, dist = Math.hypot(gx - ix, gy - iy), delay = (dist / maxD) * 0.55, tt = fallT - delay; let dx = 0, dy = 0, rot = 0, sx = 1, al = 1;
        if (tt > 0) { dx = (hash(q) - 0.5) * 50 * u * tt + (gx - ix) * 0.06 * tt; dy = 0.5 * 250 * u * tt * tt - 6 * u * tt * (1 - hash(q + 3)); rot = (hash(q + 9) - 0.5) * 5 * tt; sx = Math.cos((hash(q + 5) * 3 + 2) * tt); al = 1 - K(tt, 0.7, 0.5); } else if (bl > 0.1) { const lift = Math.sin(Math.min(1, (bl - 0.1) / 0.6) * 3.14) * 0.25 * u * hash(q + 2); dx = lift * (gx - ix) / 60; dy = lift; }
        if (al <= 0) return; x.save(); x.globalAlpha = al; x.translate(gx + dx, gy + dy); x.rotate(rot); x.scale(sx, 1); x.translate(-gx, -gy); x.beginPath(); x.moveTo(tr[0][0], tr[0][1]); x.lineTo(tr[1][0], tr[1][1]); x.lineTo(tr[2][0], tr[2][1]); x.closePath(); x.save(); x.clip(); x.drawImage(snapC, 0, 0); const gl = x.createLinearGradient(gx - 10 * u, gy - 10 * u, gx + 10 * u, gy + 10 * u); gl.addColorStop(0, 'rgba(255,255,255,' + (0.05 + hash(q) * 0.18) + ')'); gl.addColorStop(1, 'rgba(255,255,255,0)'); x.fillStyle = gl; x.fillRect(0, 0, W, H); x.restore(); x.strokeStyle = 'rgba(255,255,255,' + (tt > 0 ? 0.8 : 0.5) + ')'; x.lineWidth = 0.28 * u; x.stroke(); x.restore(); });
      x.restore();
      // the cracks run from the impact first
      const ck = eo5(K(bl, 0.0, 0.35)); if (ck > 0 && fallT < 0.1) { x.save(); x.strokeStyle = 'rgba(255,255,255,.95)'; x.lineWidth = 0.4 * u; x.shadowColor = '#FFFFFF'; x.shadowBlur = 2 * u; for (let q = 0; q < 16; q++) { const an = q / 16 * 6.283 + (hash(q + 3) - 0.5) * 0.4, len = (28 + hash(q) * 80) * u * ck; x.beginPath(); x.moveTo(ix, iy); for (let s2 = 1; s2 <= 6; s2++) { const f2 = s2 / 6; x.lineTo(ix + Math.cos(an + (hash(q * 7 + s2) - 0.5) * 0.35) * len * f2, iy + Math.sin(an + (hash(q * 7 + s2) - 0.5) * 0.35) * len * f2); } x.stroke(); } x.restore(); }
      // impact flash and dust
      if (bl < 0.3) { x.fillStyle = 'rgba(255,255,255,' + 0.85 * (1 - bl / 0.3) + ')'; x.fillRect(0, 0, W, H); }
      if (bl > 0.05 && bl < 1.6) { const q3 = K(bl, 0.05, 1.5); for (let q = 0; q < 40; q++) { const an = hash(q) * 6.283, d0 = (6 + hash(q * 3) * 60) * u * eo3(q3); x.save(); x.globalAlpha = (1 - q3) * 0.8; x.fillStyle = q % 2 ? '#FFFFFF' : 'rgba(255,255,255,.6)'; x.fillRect(ix + Math.cos(an) * d0, iy + Math.sin(an) * d0 + q3 * q3 * 20 * u * hash(q + 1), (0.3 + hash(q + 5)) * u, (0.3 + hash(q + 5)) * u); x.restore(); } } } };
    // v3 clip instances (the real shop footage, never cropped) and the final order
    const brandClip3 = clip3(32.27, 'BROWSE BY BRAND', 'Tap a brand, see its parts.', 5, { bk: 'w', word: T('BRANDS'), step: '01', entry: 3, tr: 'bands', chips: [[LV.brands + ' ' + T('BRANDS'), 0.83, 0.3, 0.8], ['APPLE · ' + (LV.brandParts.apple || 0), 0.17, 0.55, 2.5]] });
    const find3 = clip3(0, 'FIND MY PART', 'Find the exact part.', 4.1, { bk: 'g', word: T('SEARCH'), step: '02', entry: 0, tr: 'iris', chips: [[LV.models + ' ' + T('MODELS'), 0.83, 0.3, 0.8], [LV.total + ' ' + T('PARTS'), 0.17, 0.62, 1.7]] });
    const choose3 = clip3(11, 'CHOOSE THE GRADE', 'Pick the grade.', 4.1, { bk: 'w', word: T('GRADE'), step: '03', entry: 1, tr: 'bands', chips: [['OLED SOFT · AED ' + (LV.price('OL') || 330), 0.8, 0.5, 1.8]] });
    const add3 = clip3(16.5, 'ADD TO CART', 'Order in a tap.', 4.1, { bk: 'y', word: T('ADD TO CART'), step: '04', entry: 2, tr: 'iris' });
    const compare3 = clip3(22.32, 'COMPARE', 'Compare side by side.', 4.1, { bk: 'w', word: T('COMPARE'), step: '05', entry: 0, tr: 'blinds' });
    const samClip3 = clip3(49.57, 'ASK SAMSOOM', 'Real answers, real prices.', 6.4, { bk: 'y', word: 'SAMSOOM', step: '06', entry: 4, tr: 'slats', chips: [['24 ' + T('LANGUAGES'), 0.8, 0.3, 1.0]] });
    brandScene.tr = 'slats'; gradeScene.tr = 'blinds'; makerScene.tr = 'slats';
    const ORDER3 = [introScene, brandScene, brandClip3, find3, gradeScene, choose3, makerScene, add3, compare3, samScene, samClip3, endScene];
    const ORDER = [0, brandIndex, brandClipIndex, 2, 4, 5, 8, compareIndex, 6, samBeatIndex, samClipIndex, 9];
    const SS = ORDER3;
    const TOT = SS.reduce((a, s) => a + s.d, 0), TR = 0.6, TRC = ['#7C3AED', '#FB923C', '#22C55E', '#38BDF8', '#EA580C', '#A78BFA'];
    // entrances: each one clips the incoming scene differently, with a bright edge where it passes
    function reveal(kind, k) {
      const e = eio(k); x.beginPath();
      if (kind === 'wipe') { const o = e * (W + H * 0.5 + 2); x.moveTo(0, 0); x.lineTo(o, 0); x.lineTo(o - H * 0.45, H); x.lineTo(0, H); x.closePath(); }
      else if (kind === 'iris') { x.arc(W * 0.7, H * 0.7, e * Math.hypot(W, H) * 1.05, 0, 6.283); }
      else if (kind === 'blinds') { const n = 8, w = W / n; for (let i = 0; i < n; i++) x.rect(i * w, 0, w * cl(e * 1.6 - i * 0.07), H); }
      else if (kind === 'open') { const w = W * e; x.rect(W / 2 - w / 2, 0, w, H); }
      else if (kind === 'tiles') { const c = 6, r = 8, tw = W / c, th = H / r; for (let i = 0; i < c; i++) for (let j = 0; j < r; j++) { const d = cl(e * 1.7 - hash(i * 9 + j) * 0.7), s = Math.sqrt(d); x.rect(i * tw + tw * (1 - s) / 2, j * th + th * (1 - s) / 2, tw * s + 0.5, th * s + 0.5); } }
      else if (kind === 'zoom') { const s = lerp(0.5, 1.2, e); x.rect(W * (0.5 - s / 2), H * (0.5 - s / 2), W * s, H * s); }
      else x.rect(0, 0, W, H);
    }
    const grain = document.createElement('canvas'); grain.width = grain.height = 160; { const g = grain.getContext('2d'), id = g.createImageData(160, 160); for (let i = 0; i < id.data.length; i += 4) { const v = Math.random() * 255; id.data[i] = id.data[i + 1] = id.data[i + 2] = v; id.data[i + 3] = 255; } g.putImageData(id, 0, 0); }
    let grainPat = null;
    function draw(t) {
      if (AR() !== lang) loadParts();
      t = ((t % TOT) + TOT) % TOT; x.setTransform(1, 0, 0, 1, 0, 0); x.clearRect(0, 0, W, H);
      let acc = 0, i = 0; while (i < SS.length - 1 && t >= acc + SS[i].d) { acc += SS[i].d; i++; }
      const l = t - acc, sc = SS[i];
      if (VID && !sc.vid && !VID.paused) VID.pause();
      { const nx = SS[i + 1]; if (VID && nx && nx.vid && !sc.vid && l > sc.d - 1.4 && VID.readyState >= 1 && !VID.seeking && Math.abs(VID.currentTime - nx.seg) > 0.3) VID.currentTime = nx.seg; }
      const inTr = i > 0 && l < TR, tk = inTr ? l / TR : 1;
      if (sc.vid && !inTr) { sc.f(l, t); return; }
      // camera: a slow push through the scene (no big punch-in)
      const cam = sc.vid ? 1 : 1 + 0.03 * (l / sc.d);
      x.save(); x.translate(W / 2, H / 2); x.scale(cam, cam); x.translate(-W / 2, -H / 2);
      if (inTr) { // entrances in our three colours only; each scene has its own
        const pv = SS[i - 1], kind = sc.tr || 'bands', TC = [Y, G, '#FFFFFF'], drawOld = () => { if (pv.vid) { x.fillStyle = G; x.fillRect(0, 0, W, H); } else { x.save(); pv.f(pv.d, t); x.restore(); } };
        if (kind === 'slats' || kind === 'blinds') { const n = kind === 'slats' ? 9 : 8, cover = tk < 0.5; if (cover) drawOld(); else { x.save(); sc.f(l, t); x.restore(); }
          for (let q = 0; q < n; q++) { const st = q * 0.035, p = cover ? eo5(K(tk * 2, st, 0.55)) : 1 - eo5(K((tk - 0.5) * 2, st, 0.55)); if (p <= 0.001) continue; x.fillStyle = TC[q % 3]; if (kind === 'slats') { const h = H / n, w = W * p, left = (q % 2 === 0) === cover; x.fillRect(left ? 0 : W - w, q * h, w, h + 0.5); } else { const w = W / n, hh = H * p, top = (q % 2 === 0) === cover; x.fillRect(q * w, top ? 0 : H - hh, w + 0.5, hh); } } }
        else if (kind === 'iris') { drawOld(); const r = eio(tk) * Math.hypot(W, H) * 0.62, cx0 = i % 2 ? W * 0.2 : W * 0.8, cy0 = H * 0.5; x.save(); x.beginPath(); x.arc(cx0, cy0, r, 0, 6.283); x.clip(); sc.f(l, t); x.restore(); [[Y, 3.2], [G, 1.6], ['#FFFFFF', 0.7]].forEach(([c0, lw], q) => { x.save(); x.strokeStyle = c0; x.lineWidth = lw * u * Math.sin(Math.PI * Math.min(1, tk)); x.beginPath(); x.arc(cx0, cy0, r + q * 2.4 * u, 0, 6.283); x.stroke(); x.restore(); }); }
        else { drawOld(); const e = eio(tk), bw = W * 0.06, sk = H * 0.1, flip = i % 2 === 1, E = lerp(0, W + 4 * bw + sk * 2, e) - sk; x.save(); if (flip) { x.translate(W, 0); x.scale(-1, 1); }
          const poly = (x0, x1) => { x.beginPath(); x.moveTo(x0 + sk, 0); x.lineTo(x1 + sk, 0); x.lineTo(x1 - sk, H); x.lineTo(x0 - sk, H); x.closePath(); };
          x.save(); poly(-W, E - 4 * bw); x.clip(); if (flip) { x.scale(-1, 1); x.translate(-W, 0); } sc.f(l, t); x.restore();
          [Y, G, '#FFFFFF', Y].forEach((c0, j) => { poly(E - (j + 1) * bw, E - j * bw + 0.5 * u); x.fillStyle = c0; x.shadowColor = 'rgba(0,0,0,.35)'; x.shadowBlur = 2.5 * u; x.fill(); x.shadowColor = 'transparent'; }); x.restore(); }
      } else sc.f(l, t);
      x.restore();
      // finishing: a soft vignette and fine film grain over everything
      const vg = x.createRadialGradient(W / 2, H / 2, Math.min(W, H) * 0.45, W / 2, H / 2, Math.max(W, H) * 0.78); vg.addColorStop(0, 'rgba(0,0,0,0)'); vg.addColorStop(1, 'rgba(0,0,0,.38)'); x.fillStyle = vg; x.fillRect(0, 0, W, H);
      if (!grainPat) grainPat = x.createPattern(grain, 'repeat'); if (grainPat) { x.save(); x.globalAlpha = 0.07; x.globalCompositeOperation = 'overlay'; x.translate(Math.floor(Math.random() * 160), Math.floor(Math.random() * 160)); x.fillStyle = grainPat; x.fillRect(-160, -160, W + 320, H + 320); x.restore(); }
    }
    return { draw, dur: TOT, logoT: 0.9, closeStart: 0, closeLen: SS[0].d };
  }
  window.SEIpadAd = { create };
})();
