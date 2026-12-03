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
    const logo = img((opts && opts.logo) || '/assets/se-logo-512.webp');
    const brands = BR.map((b) => img('/assets/brands/' + b + '.svg'));
    let lang = null, parts = [];
    const loadParts = () => { lang = AR(); parts = PARTS.map(([id]) => img(window.SE_SHOTS ? window.SE_SHOTS.url(id, 480) : '')); };
    loadParts();

    // ---------- pieces ----------
    const glow = (cx, cy, r, rgb, a, mode) => { const g = x.createRadialGradient(cx, cy, 0, cx, cy, r); g.addColorStop(0, 'rgba(' + rgb + ',' + a + ')'); g.addColorStop(0.45, 'rgba(' + rgb + ',' + a * 0.35 + ')'); g.addColorStop(1, 'rgba(' + rgb + ',0)'); x.save(); x.globalCompositeOperation = mode || 'screen'; x.fillStyle = g; x.fillRect(cx - r, cy - r, r * 2, r * 2); x.restore(); };
    const spark = (cx, cy, s, a, col) => { if (a <= 0 || s <= 0) return; x.save(); x.globalAlpha = cl(a); x.fillStyle = col || '#FFFFFF'; x.beginPath(); x.moveTo(cx, cy - s); x.quadraticCurveTo(cx, cy, cx + s * 0.28, cy); x.quadraticCurveTo(cx, cy, cx, cy + s); x.quadraticCurveTo(cx, cy, cx - s * 0.28, cy); x.quadraticCurveTo(cx, cy, cx, cy - s); x.fill(); x.restore(); };
    const dust = (t, n, seed, rgb, a0) => { for (let i = 0; i < n; i++) { const hx = hash(seed + i), hy = hash(seed + i * 3.1), sp = 0.3 + hash(seed + i * 7) * 0.7, px = ((hx + t * 0.015 * sp) % 1) * W, py = ((hy - t * 0.03 * sp) % 1 + 1) % 1 * H, tw = 0.5 + 0.5 * Math.sin(t * 2 + i); x.fillStyle = 'rgba(' + rgb + ',' + (a0 * tw) + ')'; x.beginPath(); x.arc(px, py, (0.25 + hash(seed + i * 5) * 0.5) * u, 0, 6.283); x.fill(); } };
    const bgDark = (t) => { const g = x.createRadialGradient(W * 0.5, H * 0.38, 0, W * 0.5, H * 0.38, H * 0.8); g.addColorStop(0, '#3C3E41'); g.addColorStop(0.55, '#26282B'); g.addColorStop(1, '#17181A'); x.fillStyle = g; x.fillRect(0, 0, W, H);
      glow(W * (0.25 + 0.12 * Math.sin(t * 0.8)), H * (0.3 + 0.08 * Math.cos(t * 0.6)), W * 0.7, '247,192,50', 0.16); glow(W * (0.8 + 0.1 * Math.cos(t * 0.7)), H * (0.75 + 0.07 * Math.sin(t)), W * 0.6, '255,219,110', 0.1); shafts(t, '255,226,150', 0.1); dust(t, 26, 11, '255,226,150', 0.5); };
    const bgYellow = (t) => { const g = x.createLinearGradient(0, 0, W, H); g.addColorStop(0, '#FFE699'); g.addColorStop(0.5, Y); g.addColorStop(1, '#E9B02A'); x.fillStyle = g; x.fillRect(0, 0, W, H);
      glow(W * (0.3 + 0.1 * Math.sin(t * 0.9)), H * 0.25, W * 0.7, '255,255,255', 0.5); glow(W * 0.8, H * (0.8 + 0.05 * Math.cos(t)), W * 0.6, '190,120,0', 0.18, 'multiply'); shafts(t, '255,255,255', 0.18); dust(t, 20, 23, '255,255,255', 0.6); };
    const bgLight = (t) => { const g = x.createLinearGradient(0, 0, 0, H); g.addColorStop(0, '#FFFFFF'); g.addColorStop(1, '#E8E4DB'); x.fillStyle = g; x.fillRect(0, 0, W, H);
      glow(W * (0.7 + 0.1 * Math.sin(t)), H * 0.2, W * 0.7, '247,192,50', 0.3); glow(W * 0.2, H * 0.85, W * 0.6, '247,192,50', 0.18); shafts(t, '255,214,120', 0.12); dust(t, 14, 41, '200,150,30', 0.5); };
    const mono = (s, size, col, X, Yy, al, track) => { x.save(); x.font = '600 ' + size + 'px ' + F.jb; x.fillStyle = col; x.textAlign = al || 'center'; x.textBaseline = 'middle'; if ('letterSpacing' in x) x.letterSpacing = (track === undefined ? 0.16 : track) * size + 'px'; x.direction = AR() ? 'rtl' : 'ltr'; x.fillText(s, X, Yy); x.restore(); };
    const sg = (s, size, col, X, Yy, al, wt) => { x.save(); x.font = (wt || 700) + ' ' + size + 'px ' + F.sg; x.fillStyle = col; x.textAlign = al || 'center'; x.textBaseline = 'middle'; x.direction = AR() ? 'rtl' : 'ltr'; x.fillText(s, X, Yy); x.restore(); };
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
      const w = Math.min(W * 0.88, H * 0.78 * ratio), h = w / ratio;
      if (metadata) {
        const wanted = from + elapsed * speed;
        if (video.playbackRate !== speed) video.playbackRate = speed;
        if (!video.seeking && Math.abs(video.currentTime - wanted) > 0.55) video.currentTime = wanted;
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
      else logoAt(0, 0, 24 * u, 1);
      { const sw = K(elapsed, 0.5, 0.9); if (sw > 0 && sw < 1) { const sx = (sw * 2.6 - 1.3) * w, g = x.createLinearGradient(sx - w * 0.2, -h / 2, sx + w * 0.2, h / 2); g.addColorStop(0, 'rgba(255,255,255,0)'); g.addColorStop(0.5, 'rgba(255,255,255,.22)'); g.addColorStop(1, 'rgba(255,255,255,0)'); x.fillStyle = g; x.fillRect(-w / 2, -h / 2, w, h); } }
      x.restore();
    }
    // the brand marks are dark artwork: tint them white once for the graphite tiles
    const tints = {}; const tinted = (i) => { if (tints[i]) return tints[i]; const im = brands[i]; if (!ok(im)) return null; const w = 320, h = Math.max(8, Math.round(w * (im.naturalHeight || 100) / (im.naturalWidth || 300))), c = document.createElement('canvas'); c.width = w; c.height = h; const g = c.getContext('2d'); g.drawImage(im, 0, 0, w, h); g.globalCompositeOperation = 'source-in'; g.fillStyle = '#FFFFFF'; g.fillRect(0, 0, w, h); tints[i] = c; return c; };
    const logoAt = (cx, cy, s, a) => { if (!ok(logo)) return; x.save(); x.globalAlpha = cl(a === undefined ? 1 : a); x.drawImage(logo, cx - s / 2, cy - s / 2, s, s); x.restore(); };
    const counter = (v, k) => Math.round(v * eo5(k)).toLocaleString('en-US');

    // ---------- the ten scenes ----------
    const S = [];
    // 1 · INTRO (also the pre-language loop): the emblem builds itself from light
    S.push({ d: 2.4, f: (l, t) => {
      bgDark(t); const cx = W / 2, cy = H * 0.5, k = back(K(l, 0.05, 0.55)), R = 21 * u;
      glow(cx, cy, 38 * u * k, '247,192,50', 0.55); for (let i = 0; i < 18; i++) { const a = (i / 18) * 6.283 + l * 0.6, kk = eo5(K(l, 0.1 + hash(i) * 0.3, 0.7)), r1 = (30 + hash(i + 4) * 24) * u * (1 - kk) + R * 1.1; spark(cx + Math.cos(a) * r1, cy + Math.sin(a) * r1, (0.8 + hash(i) * 1.3) * u, kk * (1 - K(l, 1.6, 0.8)), i % 3 ? Y2 : '#FFFFFF'); }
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
      x.save(); x.globalAlpha = out * Math.min(1, e1 * 2); x.translate((rtl ? 1 : -1) * (1 - e1) * W * 0.9, 0); sg(r1, 8.4 * u, '#FFFFFF', rtl ? W - X0 : X0, H * 0.125, rtl ? 'right' : 'left', 700); x.restore();
      x.save(); x.globalAlpha = out * Math.min(1, e2 * 2); x.translate((rtl ? -1 : 1) * (1 - e2) * W * 0.9, 0); sg(r2, 8.4 * u, Y, rtl ? W - X0 : X0, H * 0.19, rtl ? 'right' : 'left', 700); x.restore();
      const sb = K(l, 0.15, 0.9); if (sb > 0 && sb < 1) { const yy = H * (0.04 + eio(sb) * 0.9), g = x.createLinearGradient(0, yy - 3 * u, 0, yy + 3 * u); g.addColorStop(0, 'rgba(247,192,50,0)'); g.addColorStop(0.5, 'rgba(247,192,50,' + 0.5 * (1 - sb) + ')'); g.addColorStop(1, 'rgba(247,192,50,0)'); x.fillStyle = g; x.fillRect(0, yy - 3 * u, W, 6 * u); x.fillStyle = 'rgba(255,230,150,' + (1 - sb) + ')'; x.fillRect(0, yy - 0.12 * u, W, 0.24 * u); }
      x.strokeStyle = 'rgba(247,192,50,.55)'; x.lineWidth = 0.4 * u; const bk = eo5(K(l, 0.1, 0.5)), m = 3 * u, L = 6 * u * bk; [[m, m, 1, 1], [W - m, m, -1, 1], [m, H - m, 1, -1], [W - m, H - m, -1, -1]].forEach(([cx0, cy0, sx, sy]) => { x.beginPath(); x.moveTo(cx0, cy0 + sy * L); x.lineTo(cx0, cy0); x.lineTo(cx0 + sx * L, cy0); x.stroke(); });
      x.restore(); };
    const shopShot = (from, eyebrow, head, speed, dur, opt) => ({
      d: dur || 4.1,
      f: (elapsed, t) => {
        opt = opt || {};
        bgDark((t || 0) + from); tracks(t || elapsed);
        card(from, speed, elapsed, W / 2, H * .665, eo3(K(elapsed, 0, .28)), opt);
        (opt.callouts || []).forEach(([at, txt, fx, fy, col]) => { const a = K(elapsed, at, 0.3) * (1 - K(elapsed, at + 1.5, 0.3)); callout(txt, W * fx, H * fy - (1 - eo3(K(elapsed, at, 0.5))) * 3 * u, a, col);
          if (K(elapsed, at - 0.25, 0.5) > 0 && K(elapsed, at - 0.25, 0.5) < 1) { const rk = K(elapsed, at - 0.25, 0.5); x.save(); x.strokeStyle = 'rgba(247,192,50,' + (1 - rk) + ')'; x.lineWidth = 0.7 * u; x.beginPath(); x.arc(W * fx - 8 * u, H * fy + 6 * u, (2 + rk * 9) * u, 0, 6.283); x.stroke(); x.restore(); } });
        hud(elapsed, eyebrow, head, dur || 4.1);
      },
    });
    // THE BRANDS, one hit at a time: a round badge in the maker's own colour, the real mark, a ring of the site's light
    const BRC = { apple: '#3A3C40', samsung: '#1428A0', xiaomi: '#FF6900', huawei: '#CF0A2C', google: '#4285F4', oppo: '#1D8F4F', honor: '#0A8FD6', oneplus: '#EB0028' };
    const BRN = { apple: 'APPLE', samsung: 'SAMSUNG', xiaomi: 'XIAOMI', huawei: 'HUAWEI', google: 'GOOGLE', oppo: 'OPPO', honor: 'HONOR', oneplus: 'ONEPLUS' };
    const BEAT = 0.5, brandBeat = {
      d: 0.3 + 8 * BEAT + 0.9, in: 'iris', f: (l, t) => {
        bgDark(t); const cx = W / 2, cy = H * 0.56, ids = Object.keys(BRC), n = Math.min(ids.length, Math.max(0, Math.floor((l - 0.3) / BEAT) + 1));
        for (let j = 0; j < ids.length; j++) { // finished badges settle into a rail
          if (j >= n - 1 && l < 0.3 + (j + 1) * BEAT) continue; const bi = BR.indexOf(ids[j]), rx = W * (0.075 + j * 0.121), ry = H * 0.91, r = 5.2 * u, k = eo5(K(l, 0.3 + (j + 1) * BEAT - 0.05, 0.35));
          x.save(); x.translate(lerp(cx, rx, k), lerp(cy, ry, k)); x.beginPath(); x.arc(0, 0, lerp(19 * u, r, k), 0, 6.283); x.fillStyle = BRC[ids[j]]; x.shadowColor = 'rgba(0,0,0,.4)'; x.shadowBlur = 2 * u; x.fill(); x.shadowColor = 'transparent'; const im = tinted(bi); if (im) { const iw = lerp(22 * u, r * 1.25, k), ih = iw * (im.height / im.width); x.drawImage(im, -iw / 2, -ih / 2, iw, ih); } x.restore(); }
        if (n > 0 && n <= ids.length) { const j = n - 1, b = ids[j], ll = l - 0.3 - j * BEAT, k = back(K(ll, 0, 0.28)), ring = eo3(K(ll, 0, 0.45)), col = BRC[b], rgb = parseInt(col.slice(1, 3), 16) + ',' + parseInt(col.slice(3, 5), 16) + ',' + parseInt(col.slice(5, 7), 16);
          glow(cx, cy, 58 * u * (0.6 + ring * 0.6), rgb, 0.55 * (1 - ring * 0.5)); glow(cx, cy, 30 * u, '247,192,50', 0.35 * (1 - ring));
          x.save(); x.globalCompositeOperation = 'screen'; ['rgba(247,192,50,', 'rgba(255,255,255,', 'rgba(255,219,110,'].forEach((c, q) => { x.strokeStyle = c + (0.8 * (1 - ring)) + ')'; x.lineWidth = (1.6 - q * 0.4) * u; x.beginPath(); x.arc(cx, cy, (21 + ring * (30 + q * 10)) * u, 0, 6.283); x.stroke(); }); x.restore();
          for (let q = 0; q < 14; q++) { const a = q / 14 * 6.283 + hash(j) * 3, d0 = (16 + hash(q + j * 9) * 22) * u * ring; spark(cx + Math.cos(a) * d0, cy + Math.sin(a) * d0, (0.8 + hash(q) * 1.4) * u * (1 - ring), 1 - ring, q % 3 ? Y2 : '#FFFFFF'); }
          x.save(); x.translate(cx, cy); x.scale(k, k); x.beginPath(); x.arc(0, 0, 19 * u, 0, 6.283); const gg = x.createLinearGradient(0, -19 * u, 0, 19 * u); gg.addColorStop(0, shade(col, 0.18)); gg.addColorStop(1, shade(col, -0.22)); x.fillStyle = gg; x.shadowColor = 'rgba(0,0,0,.5)'; x.shadowBlur = 4 * u; x.shadowOffsetY = 1.4 * u; x.fill(); x.shadowColor = 'transparent'; x.lineWidth = 0.5 * u; x.strokeStyle = 'rgba(255,255,255,.45)'; x.stroke();
          const sx = (eio(K(ll, 0.05, 0.4)) * 2.4 - 1.2) * 19 * u; x.save(); x.beginPath(); x.arc(0, 0, 19 * u, 0, 6.283); x.clip(); const sw = x.createLinearGradient(sx - 6 * u, -19 * u, sx + 6 * u, 19 * u); sw.addColorStop(0, 'rgba(255,255,255,0)'); sw.addColorStop(0.5, 'rgba(255,255,255,.4)'); sw.addColorStop(1, 'rgba(255,255,255,0)'); x.fillStyle = sw; x.fillRect(-19 * u, -19 * u, 26 * u, 26 * u); x.restore();
          const im = tinted(BR.indexOf(b)); if (im) { const iw = 22 * u, ih = iw * (im.height / im.width); x.drawImage(im, -iw / 2, -ih / 2, iw, ih); } x.restore();
          x.save(); x.globalAlpha = K(ll, 0.12, 0.2); sg(BRN[b], 4.2 * u, '#FFFFFF', cx, cy + 27 * u, 'center', 700); x.restore(); }
        hud(l, 'EVERY BRAND, ONE SHELF', 'Every brand you repair.', 0.3 + 8 * BEAT + 0.9); } };
    S.push(shopShot(0, 'FIND MY PART', 'Find the exact part.', 1.15, 4.1, { zoom: 1.2, zt: 1.1, focus: [0.5, 0.28], callouts: [[1.6, 'iPhone 16 Pro', 0.72, 0.2]] }));
    // 4 · THE BRANDS: marks pop in a grid, a yellow highlight runs through them (blinds in)
    S.push({ d: 3.0, in: 'blinds', f: (l, t) => {
      bgLight(t); const cols = 3, rows = 5, tw = 25 * u, th = 17 * u, gx = 3 * u, gy = 2.4 * u, x0 = (W - (cols * tw + (cols - 1) * gx)) / 2, y0 = H * 0.5 - (rows * th + (rows - 1) * gy) / 2 + 1 * u, hi = Math.floor(K(l, 0.6, 2.2) * 15);
      for (let i = 0; i < 15; i++) { const c = i % cols, r = Math.floor(i / cols), st = 0.05 + (c + r) * 0.07, k = back(K(l, st, 0.45)); if (k <= 0) continue; const px = x0 + c * (tw + gx) + tw / 2, py = y0 + r * (th + gy) + th / 2, on = i === hi;
        x.save(); x.translate(px, py); x.rotate((1 - k) * (c - 1) * 0.5); x.scale(k * (on ? 1.06 : 1), k * (on ? 1.06 : 1)); x.shadowColor = 'rgba(38,40,43,.4)'; x.shadowBlur = 2.8 * u; x.shadowOffsetY = 1 * u; if (on) glow(0, 0, tw * 0.9, '247,192,50', 0.7); bevel(-tw / 2, -th / 2, tw, th, 2.6 * u, on ? Y : '#34363A'); x.shadowColor = 'transparent';
        const im = on ? brands[i] : tinted(i); if (im && (im.width || im.naturalWidth)) { const nw = im.naturalWidth || im.width, nh = im.naturalHeight || im.height, iw = tw * 0.62, ih = iw * (nh / nw), cs = Math.min(1, (th * 0.5) / ih); x.globalAlpha = 0.97; x.drawImage(im, -iw * cs / 2, -ih * cs / 2, iw * cs, ih * cs); } x.restore(); }
      sg(counter(15, K(l, 0, 1.1)) + ' ' + T('BRANDS'), 4.2 * u, G, W / 2, H * 0.085); mono(T('ALL IN STOCK'), 2 * u, 'rgba(38,40,43,.7)', W / 2, H * 0.125); } });
    // 5 · THE GRADE LADDER: the five qualities as real shop tags on rungs, climbed from the cheapest up to Original
    const GL = [['Original', 'Service Pack', 575, 'solid', '#26282B', Y], ['OLED Soft', 'YK', 330, 'solid', Y, G], ['OLED Big', 'Repaired OLED', 385, 'grad', ['#A78BFA', '#7C3AED'], '#FFFFFF'], ['Incell', 'ZY', 195, 'solid', '#E4E5E7', G], ['AAA', 'GX', 260, 'ring', '#FFFFFF', G]];
    S.push({ d: 4.4, in: 'open', f: (l, t) => {
      bgDark(t); tracks(t); const rw = 66 * u, rh = 14.5 * u, gap = 3.2 * u, y0 = H * 0.315, stepX = 6.5 * u, x0 = 4 * u;
      const rowX = (i) => x0 + (4 - i) * stepX, rowY = (i) => y0 + i * (rh + gap), hopT = (i) => 0.5 + (4 - i) * 0.55; // a screen part climbs from the bottom rung to the top
      mono(T('iPhone 16 Pro Max screen'), 1.9 * u, 'rgba(255,255,255,.7)', W / 2, H * 0.285, 'center', 0.1);
      GL.forEach(([n, sub, pr, kind, bg, fg], i) => { const st = 0.05 + (4 - i) * 0.12, k = eo5(K(l, st, 0.45)), px = rowX(i), py = rowY(i), landed = K(l, hopT(i), 0.35), pulse = landed > 0 ? Math.sin(Math.PI * cl(landed)) : 0, top = i === 0;
        x.save(); x.translate(px + (1 - k) * (i % 2 ? W : -W) * 0.5, py); x.globalAlpha = Math.min(1, k * 1.4); x.shadowColor = 'rgba(0,0,0,.5)'; x.shadowBlur = 3 * u; x.shadowOffsetY = 1 * u; bevel(0, 0, rw, rh, 3 * u, landed >= 1 ? '#3E4044' : '#34363A'); x.shadowColor = 'transparent';
        if (pulse > 0) { x.save(); x.globalCompositeOperation = 'screen'; glow(rw / 2, rh / 2, rw * 0.7, '247,192,50', 0.4 * pulse); x.restore(); }
        const tf = 3.7 * u * (1 + 0.12 * pulse); x.font = '700 ' + tf + 'px ' + F.jb; const tw = x.measureText(T(n)).width + tf * 1.8, th = tf * 2.1, tx = 3 * u, ty = rh * 0.36 - th / 2;
        x.save(); if (kind === 'grad') { const g = x.createLinearGradient(tx, ty, tx + tw, ty + th); g.addColorStop(0, bg[0]); g.addColorStop(0.6, bg[1]); x.fillStyle = g; } else x.fillStyle = bg; rr(x, tx, ty, tw, th, th / 2); x.fill(); if (kind === 'ring') { x.strokeStyle = Y; x.lineWidth = 0.35 * u; x.stroke(); } x.restore();
        x.fillStyle = fg; x.textAlign = 'left'; x.textBaseline = 'middle'; x.fillText(T(n), tx + tf * 0.9, ty + th / 2 + tf * 0.05);
        mono(T(sub), 2.2 * u, 'rgba(255,255,255,.65)', tx + 0.6 * u, rh * 0.82, 'left', 0.06);
        mono('AED ' + counter(pr, K(l, st + 0.15, 0.8)), 3.8 * u, Y, rw - 3 * u, rh * 0.5, 'right', 0.02); x.restore(); });
      // the part: it hops from rung to rung with a squash on every landing
      { const t0 = hopT(4) - 0.35, n = K(l, t0, hopT(0) - t0 + 0.05) * 4.0, seg = Math.min(3, Math.floor(n)), f2 = n - seg, from = 4 - seg, to = 3 - seg, ax = rowX(from) + rw * 0.84, bx = rowX(to) + rw * 0.84, ay = rowY(from) - 9 * u, by = rowY(to) - 9 * u;
        const hx = lerp(ax, bx, eio(f2)), hy = lerp(ay, by, eio(f2)) - Math.sin(Math.PI * f2) * 12 * u, sq = 1 + 0.12 * Math.max(0, 1 - f2 * 6) * (n < 4 ? 1 : 0), im = parts[1];
        if (l > t0 - 0.2 && ok(im)) { const ent = back(K(l, t0 - 0.2, 0.35)); x.save(); x.translate(hx, hy); x.rotate(Math.sin(f2 * 6.283) * 0.12); x.scale(ent / sq, ent * sq); x.shadowColor = 'rgba(0,0,0,.5)'; x.shadowBlur = 3 * u; x.shadowOffsetY = 1.5 * u; const sz = 24 * u; x.drawImage(im, -sz / 2, -sz / 2, sz, sz); x.restore(); }
        const fin = K(l, hopT(0) + 0.3, 0.7); if (fin > 0) { for (let q = 0; q < 14; q++) { const a = q / 14 * 6.283, d0 = (4 + hash(q) * 16) * u * eo3(fin); spark(rowX(0) + rw * 0.84 + Math.cos(a) * d0, rowY(0) - 9 * u + Math.sin(a) * d0, (0.9 + hash(q + 3)) * u * (1 - fin), 1 - fin, q % 2 ? Y2 : '#FFFFFF'); } } }
      hud(l, 'FIVE GRADES, ONE LADDER', 'Pick the quality you need.', 4.4); } });
    S.push(shopShot(11, 'CHOOSE THE GRADE', 'Pick the grade.', 1.15, 4.1, { zoom: 1.15, zt: 1.2, focus: [0.5, 0.55], callouts: [[1.8, 'AED 330', 0.74, 0.5, '#FFFFFF']] }));
    // 7 · THE MAKERS as stamped plates: each plate slams down with an impact, the screen shakes, the part count is engraved
    const MK = [['SERVICE PACK', 70], ['GX', 58], ['YK', 24], ['TAIWAN', 22], ['REPAIRED OLED', 18], ['ZY', 12]];
    S.push({ d: 4.4, in: 'zoom', f: (l, t) => {
      bgDark(t); tracks(t); let shx = 0, shy = 0; MK.forEach((m, i) => { const ll = l - (0.25 + i * 0.5); if (ll > 0 && ll < 0.3) { const a = (1 - ll / 0.3) * 1.1 * u; shx += Math.sin(ll * 90 + i) * a; shy += Math.cos(ll * 80 + i * 2) * a; } });
      x.save(); x.translate(shx, shy); const pw = 43 * u, ph = 27 * u, gx = 4 * u, gy = 4.5 * u, x0 = (W - (2 * pw + gx)) / 2, y0 = H * 0.3;
      MK.forEach(([n, cnt], i) => { const st = 0.25 + i * 0.5, ll = l - st, drop = eo5(K(ll, 0, 0.22)), c = i % 2, r = Math.floor(i / 2), px = x0 + c * (pw + gx), py = y0 + r * (ph + gy); if (ll < 0) return;
        const sc = lerp(1.7, 1, drop), al = Math.min(1, drop * 2);
        // the shock ring and sparks the moment it lands
        if (ll > 0.2 && ll < 0.9) { const k = K(ll, 0.2, 0.7); x.save(); x.globalCompositeOperation = 'screen'; x.strokeStyle = 'rgba(255,219,110,' + (0.7 * (1 - k)) + ')'; x.lineWidth = (1.4 - k) * u; x.beginPath(); x.ellipse(px + pw / 2, py + ph / 2, (pw * 0.5 + k * 22 * u), (ph * 0.5 + k * 12 * u), 0, 0, 6.283); x.stroke(); x.restore();
          for (let q = 0; q < 8; q++) { const a = q / 8 * 6.283 + i, d0 = (pw * 0.5 + hash(q + i * 7) * 18 * u) * eo3(k); spark(px + pw / 2 + Math.cos(a) * d0, py + ph / 2 + Math.sin(a) * d0 * 0.6, (0.8 + hash(q)) * u * (1 - k), 1 - k, q % 2 ? Y2 : '#FFFFFF'); } }
        x.save(); x.globalAlpha = al; x.translate(px + pw / 2, py + ph / 2); x.scale(sc, sc); x.translate(-pw / 2, -ph / 2);
        x.shadowColor = 'rgba(0,0,0,.55)'; x.shadowBlur = (2 + (1 - drop) * 6) * u; x.shadowOffsetY = (0.8 + (1 - drop) * 2.5) * u; bevel(0, 0, pw, ph, 2.2 * u, '#3A3C40'); x.shadowColor = 'transparent';
        // engraved rim, four rivets, a brushed highlight
        x.strokeStyle = 'rgba(247,192,50,.55)'; x.lineWidth = 0.3 * u; rr(x, 1.6 * u, 1.6 * u, pw - 3.2 * u, ph - 3.2 * u, 1.2 * u); x.stroke();
        [[2.6, 2.6], [pw / u - 2.6, 2.6], [2.6, ph / u - 2.6], [pw / u - 2.6, ph / u - 2.6]].forEach(([rxp, ryp]) => { const g = x.createRadialGradient(rxp * u - 0.2 * u, ryp * u - 0.2 * u, 0, rxp * u, ryp * u, 0.9 * u); g.addColorStop(0, '#FFFFFF'); g.addColorStop(1, '#7A7D82'); x.fillStyle = g; x.beginPath(); x.arc(rxp * u, ryp * u, 0.8 * u, 0, 6.283); x.fill(); });
        const big = n.length > 9 ? 4.3 : 6.8; x.save(); x.shadowColor = 'rgba(0,0,0,.7)'; x.shadowBlur = 0; x.shadowOffsetY = 0.35 * u; sg(n, big * u, Y, pw / 2, ph * 0.42, 'center', 700); x.restore();
        mono(counter(cnt, K(ll, 0.15, 0.7)) + ' ' + T('PARTS'), 2.5 * u, 'rgba(255,255,255,.75)', pw / 2, ph * 0.76, 'center', 0.14); x.restore(); });
      x.restore();
      // the last stamp lands across the board
      const sk = K(l, 3.35, 0.2); if (sk > 0) { const k = back(sk), a = 1 - K(l, 4.1, 0.3); x.save(); x.globalAlpha = a; x.translate(W * 0.5, H * 0.945); x.rotate(-0.06); x.scale(lerp(2.2, 1, k), lerp(2.2, 1, k)); x.strokeStyle = Y; x.lineWidth = 0.9 * u; x.fillStyle = 'rgba(38,40,43,.88)'; const tw = 62 * u, th = 9 * u; rr(x, -tw / 2, -th / 2, tw, th, 2 * u); x.fill(); x.stroke(); sg(T('TESTED BEFORE IT SHIPS'), 3.2 * u, Y, 0, 0.2 * u); x.restore(); }
      hud(l, 'EVERY MAKER, BY NAME', 'Know who made your part.', 4.4); } });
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
    S.push(shopShot(16.5, 'ADD TO CART', 'Order in a tap.', 1.1));
    // 10 · THE FINAL CALL: the home headline strikes in three rows from opposite sides, the emblem lights inside a ring on one centre, one button
    S.push({ d: 4.4, in: 'flash', f: (l, t) => {
      bgDark(t); tracks(t); const cx = W / 2, rows = [T('Every part.'), T('Every model.'), T('Every grade.')], rtl = AR(), X0 = W * 0.07;
      glow(cx, H * 0.7, 46 * u, '247,192,50', 0.22 + 0.06 * Math.sin(t * 3));
      rows.forEach((r, i) => { const e = eo5(K(l, 0.1 + i * 0.18, 0.5)); x.save(); x.globalAlpha = Math.min(1, e * 2); x.translate((i % 2 ? 1 : -1) * (1 - e) * W * 0.9, 0); sg(r, 11.4 * u, i === 2 ? Y : '#FFFFFF', rtl ? W - X0 : X0, H * (0.15 + i * 0.1), rtl ? 'right' : 'left', 700); x.restore(); });
      const ul = eo5(K(l, 0.8, 0.6)); x.fillStyle = Y; x.fillRect(rtl ? W - X0 - 38 * u * ul : X0, H * 0.455, 38 * u * ul, 0.8 * u);
      mono(T('IN STOCK IN DEIRA.'), 2.3 * u, 'rgba(255,255,255,.8)', rtl ? W - X0 : X0, H * 0.49, rtl ? 'right' : 'left', 0.16);
      // the emblem and its rings: ONE centre
      const ecy = H * 0.68, ek = back(K(l, 0.7, 0.6)), R = 17 * u;
      x.save(); x.strokeStyle = Y; x.lineWidth = 0.9 * u; x.shadowColor = Y; x.shadowBlur = 3 * u; x.lineCap = 'round'; x.beginPath(); x.arc(cx, ecy, R * 1.18 * ek, -Math.PI / 2, -Math.PI / 2 + 6.283 * eio(K(l, 0.8, 1.1))); x.stroke(); x.restore();
      for (let q = 0; q < 2; q++) { const k = (l * 0.5 + q * 0.5) % 1; x.save(); x.strokeStyle = 'rgba(247,192,50,' + (0.45 * (1 - k)) + ')'; x.lineWidth = 0.5 * u; x.beginPath(); x.arc(cx, ecy, R * (1.2 + k * 0.9), 0, 6.283); x.stroke(); x.restore(); }
      logoAt(cx, ecy, R * 1.9 * Math.max(0.01, ek), 1);
      // the button
      const pk = back(K(l, 1.5, 0.45)), bob = 1 + 0.04 * Math.sin(Math.max(0, l - 2.1) * 8) * cl(l - 2.1), by = H * 0.885; x.save(); x.translate(cx, by); x.scale(pk * bob, pk * bob);
      const pr = (l * 0.9) % 1; x.save(); x.strokeStyle = 'rgba(247,192,50,' + (0.6 * (1 - pr)) + ')'; x.lineWidth = 0.6 * u; rr(x, -26 * u - pr * 5 * u, -5.4 * u - pr * 3 * u, 52 * u + pr * 10 * u, 10.8 * u + pr * 6 * u, 5.4 * u + pr * 3 * u); x.stroke(); x.restore();
      x.shadowColor = 'rgba(0,0,0,.5)'; x.shadowBlur = 3 * u; x.shadowOffsetY = 1 * u; x.fillStyle = Y; rr(x, -26 * u, -5.4 * u, 52 * u, 10.8 * u, 5.4 * u); x.fill(); x.shadowColor = 'transparent'; x.font = '700 ' + 3.9 * u + 'px ' + F.sg; x.fillStyle = G; x.textAlign = 'center'; x.textBaseline = 'middle'; x.fillText(T('SHOP NOW') + (rtl ? '  ←' : '  →'), 0, 0.2 * u); x.restore();
      mono('SAM ELECTRONICS · DEIRA · 2003', 1.8 * u, 'rgba(255,255,255,.55)', cx, H * 0.965, 'center', 0.16);
      for (let q = 0; q < 16; q++) { const a = q / 16 * 6.283, kk = eo5(K(l, 0.75, 0.9)), r1 = (R * 1.2 + hash(q) * 24 * u) * kk; spark(cx + Math.cos(a) * r1, ecy + Math.sin(a) * r1, (0.7 + hash(q + 9)) * u, (1 - K(l, 1.4, 1.2)) * kk, q % 2 ? Y2 : '#FFFFFF'); }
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

    const compare = shopShot(22.32, 'COMPARE', 'Compare side by side.', 1);
    compare.vid = true;
    const compareIndex = S.push(compare) - 1;
    [2, 5, 8].forEach((index) => { S[index].vid = true; });

    // SAMSOOM, the character: springs in, changes mood (happy, wow, thinking, love), speaks, and the 24 languages orbit him
    const samFace = (cx, cy, h, t, mood, bob) => { const w = h * 0.62; x.save(); x.translate(cx, cy + bob); x.rotate(Math.sin(t * 2) * 0.05); x.shadowColor = 'rgba(0,0,0,.5)'; x.shadowBlur = 4 * u; x.shadowOffsetY = 1.6 * u;
      const g = x.createLinearGradient(0, -h / 2, 0, h / 2); g.addColorStop(0, '#FFE08A'); g.addColorStop(0.5, Y); g.addColorStop(1, '#D9A01C'); x.fillStyle = g; rr(x, -w / 2, -h / 2, w, h, w * 0.26); x.fill(); x.shadowColor = 'transparent';
      x.strokeStyle = 'rgba(255,255,255,.5)'; x.lineWidth = w * 0.02; rr(x, -w / 2 + w * 0.02, -h / 2 + w * 0.02, w - w * 0.04, h - w * 0.04, w * 0.24); x.stroke();
      x.fillStyle = G2; rr(x, -w * 0.4, -h * 0.4, w * 0.8, h * 0.62, w * 0.2); x.fill();
      const ex = w * 0.18, ey = -h * 0.17, bl = (t % 3.2) > 3.05 ? 0.12 : 1; x.fillStyle = '#FFFFFF'; x.strokeStyle = '#FFFFFF'; x.lineWidth = w * 0.05; x.lineCap = 'round';
      if (mood === 'happy' || mood === 'love') { [-1, 1].forEach((sd) => { if (mood === 'love') { x.fillStyle = '#FF6B8A'; x.beginPath(); const hx = sd * ex, hy = ey, r = w * 0.1; x.moveTo(hx, hy + r * 0.9); x.bezierCurveTo(hx - r * 1.6, hy - r * 0.2, hx - r * 0.6, hy - r * 1.5, hx, hy - r * 0.5); x.bezierCurveTo(hx + r * 0.6, hy - r * 1.5, hx + r * 1.6, hy - r * 0.2, hx, hy + r * 0.9); x.fill(); } else { x.beginPath(); x.arc(sd * ex, ey + w * 0.04, w * 0.08, Math.PI * 1.1, Math.PI * 1.9); x.stroke(); } }); }
      else if (mood === 'wow') { [-1, 1].forEach((sd) => { x.beginPath(); x.arc(sd * ex, ey, w * 0.1, 0, 6.283); x.fill(); x.fillStyle = G2; x.beginPath(); x.arc(sd * ex, ey, w * 0.045, 0, 6.283); x.fill(); x.fillStyle = '#FFFFFF'; }); }
      else if (mood === 'think') { [-1, 1].forEach((sd) => { x.beginPath(); x.ellipse(sd * ex, ey, w * 0.07, w * 0.09, 0, 0, 6.283); x.fill(); x.fillStyle = G2; x.beginPath(); x.arc(sd * ex + w * 0.025, ey - w * 0.03, w * 0.035, 0, 6.283); x.fill(); x.fillStyle = '#FFFFFF'; }); }
      else { [-1, 1].forEach((sd) => { x.beginPath(); x.ellipse(sd * ex, ey, w * 0.065, w * 0.09 * bl, 0, 0, 6.283); x.fill(); }); }
      x.strokeStyle = Y; x.lineWidth = w * 0.045; x.beginPath(); if (mood === 'wow') { x.fillStyle = Y; x.ellipse(0, h * 0.02, w * 0.07, w * 0.09, 0, 0, 6.283); x.fill(); } else if (mood === 'think') { x.moveTo(-w * 0.1, h * 0.03); x.lineTo(w * 0.1, h * 0.01); x.stroke(); } else { x.arc(0, -h * 0.05, w * (mood === 'happy' || mood === 'love' ? 0.2 : 0.17), 0.25, Math.PI - 0.25); x.stroke(); }
      x.strokeStyle = '#3D3E3F'; x.lineWidth = w * 0.05; x.beginPath(); x.moveTo(0, -h / 2); x.lineTo(w * 0.05, -h / 2 - h * 0.1); x.stroke(); const pu = 0.5 + 0.5 * Math.sin(t * 5); x.fillStyle = '#2BD47D'; x.shadowColor = '#2BD47D'; x.shadowBlur = (1 + pu * 3) * u; x.beginPath(); x.arc(w * 0.05, -h / 2 - h * 0.11, w * 0.06, 0, 6.283); x.fill(); x.restore(); };
    const LANGN = ['العربية', 'Español', 'हिन्दी', '中文', 'Русский', 'Français', 'Deutsch', 'አማርኛ', 'Kiswahili', 'فارسی', 'اردو', 'Italiano', 'Português', 'മലയാളം', 'Filipino', 'Română'];
    S.push({ d: 5.2, in: 'open', f: (l, t) => {
      bgDark(t); tracks(t); const cx = W / 2, cy = H * 0.57, ent = back(K(l, 0.05, 0.6)), bob = Math.sin(t * 2.4) * 1.2 * u + (1 - eo5(K(l, 0, 0.5))) * 40 * u;
      const mood = l < 1.3 ? 'happy' : l < 2.1 ? 'wow' : l < 3.0 ? 'think' : 'love';
      glow(cx, cy, 52 * u, '247,192,50', 0.3 + 0.1 * Math.sin(t * 3));
      // the 24 languages orbit him on two opposite rings
      LANGN.forEach((nm, i) => { const ring = i % 2, st = 1.5 + i * 0.07, kk = back(K(l, st, 0.4)), dir = ring ? 1 : -1, a = (i / LANGN.length) * 6.283 * 2 + t * 0.5 * dir, rx = (ring ? 45 : 36) * u, ry = (ring ? 24 : 17) * u, px = cx + Math.cos(a) * rx, py = cy + 4 * u + Math.sin(a) * ry, back_ = Math.sin(a) < -0.2; if (kk <= 0) return;
        x.save(); x.globalAlpha = back_ ? 0.5 : 1; chip(nm, px, py, { sc: kk * (back_ ? 0.8 : 1), fs: 2.9, bg: i % 3 === 0 ? Y : i % 3 === 1 ? '#FFFFFF' : '#2E3033', fg: i % 3 === 2 ? Y : G }); x.restore(); });
      samFace(cx, cy, 52 * u * ent, t, mood, bob);
      // emotes: sparks when he is surprised, three dots while thinking, hearts when he is happy
      if (mood === 'wow') for (let q = 0; q < 6; q++) { const a = q / 6 * 6.283, k = K(l, 1.3, 0.6); spark(cx + Math.cos(a) * 24 * u * eo3(k), cy - 8 * u + Math.sin(a) * 18 * u * eo3(k), 1.6 * u * (1 - k), 1 - k, '#FFFFFF'); }
      if (mood === 'think') for (let q = 0; q < 3; q++) { x.fillStyle = Y; x.globalAlpha = 0.4 + 0.6 * Math.abs(Math.sin(t * 6 + q)); x.beginPath(); x.arc(cx + 18 * u + q * 3.4 * u, cy - 38 * u - q * 1.4 * u, (1 + q * 0.3) * u, 0, 6.283); x.fill(); x.globalAlpha = 1; }
      if (mood === 'love') for (let q = 0; q < 5; q++) { const k = K(l, 3.0 + q * 0.18, 1.2); if (k > 0 && k < 1) { x.fillStyle = 'rgba(255,107,138,' + (1 - k) + ')'; const hx = cx + (q - 2) * 7 * u + Math.sin(k * 6 + q) * 2 * u, hy = cy - 34 * u - k * 24 * u, r = 1.7 * u; x.beginPath(); x.moveTo(hx, hy + r * 0.9); x.bezierCurveTo(hx - r * 1.6, hy - r * 0.2, hx - r * 0.6, hy - r * 1.5, hx, hy - r * 0.5); x.bezierCurveTo(hx + r * 0.6, hy - r * 1.5, hx + r * 1.6, hy - r * 0.2, hx, hy + r * 0.9); x.fill(); } }
      // what he says
      const msg = l < 2.4 ? T("Hi, I'm Samsoom.") : T('Ask me in your language.'), mk = l < 2.4 ? back(K(l, 0.5, 0.3)) : back(K(l, 2.4, 0.3)); x.save(); const bw = 52 * u; bubble(cx, H * 0.875, bw, 10 * u, '#F4F2EE', mk); x.globalAlpha = cl(mk); sg(msg, 3.1 * u, G, cx, H * 0.875 + 0.2 * u); x.restore();
      if (K(l, 1.6, 0.2) > 0) { const n24 = Math.max(2, Math.round(24 * eo5(K(l, 1.6, 1.2)))); mono(n24 + ' ' + T('LANGUAGES'), 2.2 * u, Y, cx, H * 0.94, 'center', 0.2); }
      hud(l, 'MEET SAMSOOM', 'He answers in your language.', 5.2); } });
    const samBeat = S[S.length - 1];
    const samClip = shopShot(49.57, 'ASK SAMSOOM', 'Real answers, real prices.', 1.0, 6.4, { zoom: 1.12, zt: 3.0, focus: [0.5, 0.45], callouts: [[4.2, 'AAA · AED 165', 0.7, 0.3, '#FFFFFF']] }); samClip.vid = true;
    const samBeatIndex = S.indexOf(samBeat), samClipIndex = S.push(samClip) - 1;
    const brandIndex = S.push(brandBeat) - 1;
    const brandClip = shopShot(32.27, 'BROWSE BY BRAND', 'Tap a brand, see its parts.', 1.8, 5, { zoom: 1.18, zt: 0.9, focus: [0.5, 0.3], callouts: [[0.7, 'APPLE · 210', 0.7, 0.2], [2.5, 'SAMSUNG · 84', 0.7, 0.3, '#FFFFFF']] }); brandClip.vid = true; const brandClipIndex = S.push(brandClip) - 1;
    const ORDER = [0, brandIndex, brandClipIndex, 2, 4, 5, 8, compareIndex, 6, samBeatIndex, samClipIndex, 9];
    const SS = ORDER.map((i2) => S[i2]);
    const TOT = SS.reduce((a, s) => a + s.d, 0), TR = 0.55;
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
      if (sc.vid) { sc.f(l, t); return; }
      // camera: a slow push through the scene and a punch-in at every cut
      const cam = 1 + 0.03 * (l / sc.d) + (i > 0 ? 0.055 * Math.pow(1 - K(l, 0, 0.4), 2) : 0);
      x.save(); x.translate(W / 2, H / 2); x.scale(cam, cam); x.translate(-W / 2, -H / 2);
      if (sc.in && l < TR && i > 0) { // the outgoing scene stays at its last frame while the new one arrives
        const pv = SS[i - 1]; if (pv.vid) { x.fillStyle = G; x.fillRect(0, 0, W, H); } else { x.save(); pv.f(pv.d, t); x.restore(); } const k = l / TR; x.save(); reveal(sc.in, k); x.clip(); sc.f(l, t); x.restore();
        if (sc.in === 'flash') { x.globalAlpha = (1 - k) * 0.9; x.fillStyle = '#FFFFFF'; x.fillRect(0, 0, W, H); x.globalAlpha = 1; } else { /* Nov: no yellow veil over the cut (it turned dark scenes to olive mud); the edge of the new scene carries the light instead */ x.save(); reveal(sc.in, k); x.lineWidth = 2.2 * u * Math.sin(Math.PI * Math.min(1, k)); x.strokeStyle = 'rgba(255,224,138,' + (0.85 * (1 - k)).toFixed(3) + ')'; x.shadowColor = 'rgba(247,192,50,.9)'; x.shadowBlur = 10 * u; x.stroke(); x.restore(); }
      } else sc.f(l, t);
      // the shock ring of light that leaves every cut
      if (i > 0 && l < 0.7) { const k = eo3(K(l, 0, 0.7)); x.save(); x.globalCompositeOperation = 'screen'; x.strokeStyle = 'rgba(255,219,110,' + (1 - k) * 0.7 + ')'; x.lineWidth = (1.6 - k) * u; x.shadowColor = Y; x.shadowBlur = 3 * u; x.beginPath(); x.arc(W / 2, H / 2, k * Math.hypot(W, H) * 0.6, 0, 6.283); x.stroke(); x.restore(); }
      x.restore();
      // finishing: a soft vignette and fine film grain over everything
      const vg = x.createRadialGradient(W / 2, H / 2, Math.min(W, H) * 0.45, W / 2, H / 2, Math.max(W, H) * 0.78); vg.addColorStop(0, 'rgba(0,0,0,0)'); vg.addColorStop(1, 'rgba(0,0,0,.38)'); x.fillStyle = vg; x.fillRect(0, 0, W, H);
      if (!grainPat) grainPat = x.createPattern(grain, 'repeat'); if (grainPat) { x.save(); x.globalAlpha = 0.07; x.globalCompositeOperation = 'overlay'; x.translate(Math.floor(Math.random() * 160), Math.floor(Math.random() * 160)); x.fillStyle = grainPat; x.fillRect(-160, -160, W + 320, H + 320); x.restore(); }
    }
    return { draw, dur: TOT, logoT: 0.9, closeStart: 0, closeLen: SS[0].d };
  }
  window.SEIpadAd = { create };
})();
