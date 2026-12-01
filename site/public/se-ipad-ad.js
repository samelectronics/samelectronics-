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
    // a quad with softly rounded corners (for the perspective card)
    const quadPath = (p, r) => { x.beginPath(); for (let i = 0; i < 4; i++) { const a = p[(i + 3) % 4], b = p[i], c = p[(i + 1) % 4], d1 = Math.hypot(b[0] - a[0], b[1] - a[1]), d2 = Math.hypot(c[0] - b[0], c[1] - b[1]), r1 = Math.min(r, d1 / 2), r2 = Math.min(r, d2 / 2); const s1 = [b[0] + (a[0] - b[0]) * r1 / d1, b[1] + (a[1] - b[1]) * r1 / d1], s2 = [b[0] + (c[0] - b[0]) * r2 / d2, b[1] + (c[1] - b[1]) * r2 / d2]; if (i === 0) x.moveTo(s1[0], s1[1]); else x.lineTo(s1[0], s1[1]); x.quadraticCurveTo(b[0], b[1], s2[0], s2[1]); } x.closePath(); };
    // the recorded shop on a real-looking floating device: true perspective (strips), metal bezel, a moving specular, a floor shadow and a reflection
    const refl = document.createElement('canvas'), rctx = refl.getContext('2d');
    function card(from, sp, l, cx, cy, wU, rot, a, yaw) {
      const v = VID, ready = v && v.videoWidth > 0 && v.readyState >= 1, w = wU * u, h = w * (1244 / 880), N = 44; yaw = (yaw === undefined ? 0.55 : yaw) + Math.sin(l * 0.9) * 0.08;
      if (ready) { const want = from + Math.min(l * sp, 5.45); if (v.playbackRate !== sp) v.playbackRate = sp; if (v.paused) { try { v.play(); } catch (e) { /* autoplay */ } } if (!v.seeking && Math.abs(v.currentTime - want) > 1.0) { try { v.currentTime = want; } catch (e) { /* */ } } }
      const wp = w * (1 - Math.abs(yaw) * 0.12), hl = h * (1 - yaw * 0.13), hr = h * (1 + yaw * 0.13), vw = (ready && v.videoWidth) || 880, vh = (ready && v.videoHeight) || 1244;
      x.save(); x.translate(cx, cy); x.rotate(rot); x.globalAlpha = cl(a === undefined ? 1 : a);
      // floor shadow
      const fg = x.createRadialGradient(0, hr / 2 + 3 * u, 0, 0, hr / 2 + 3 * u, wp * 0.7); fg.addColorStop(0, 'rgba(0,0,0,.5)'); fg.addColorStop(1, 'rgba(0,0,0,0)'); x.save(); x.translate(0, hr / 2 + 3 * u); x.scale(1, 0.18); x.translate(0, -(hr / 2 + 3 * u)); x.fillStyle = fg; x.fillRect(-wp, hr / 2 - wp * 0.7, wp * 2, wp * 1.6); x.restore();
      const quad = (pad) => [[-wp / 2 - pad, -hl / 2 - pad], [wp / 2 + pad, -hr / 2 - pad], [wp / 2 + pad, hr / 2 + pad], [-wp / 2 - pad, hl / 2 + pad]];
      // metal bezel with a rim light
      x.save(); x.shadowColor = 'rgba(0,0,0,.55)'; x.shadowBlur = 7 * u; x.shadowOffsetY = 2.6 * u; const bz = x.createLinearGradient(-wp / 2, 0, wp / 2, 0); bz.addColorStop(0, '#6E7176'); bz.addColorStop(0.5, '#1E1F21'); bz.addColorStop(1, '#4A4D52'); x.fillStyle = bz; quadPath(quad(0.9 * u), 3.6 * u); x.fill(); x.restore();
      x.save(); quadPath(quad(0), 2.8 * u); x.clip();
      if (ready) for (let i = 0; i < N; i++) { const u0 = i / N, hi = lerp(hl, hr, u0 + 0.5 / N); x.drawImage(v, (i * vw) / N, 0, vw / N + 1, vh, -wp / 2 + (i * wp) / N, -hi / 2, wp / N + 0.7, hi); } else { const sk = x.createLinearGradient(0, -h / 2, 0, h / 2); sk.addColorStop(0, '#20242B'); sk.addColorStop(1, '#101216'); x.fillStyle = sk; x.fillRect(-wp / 2, -hr / 2, wp, hr); }
      // a specular band that crosses the glass, and a soft top-left light
      const sx = ((l * 0.35) % 1.6 - 0.3) * wp; const sg2 = x.createLinearGradient(-wp / 2 + sx - wp * 0.25, -h / 2, -wp / 2 + sx + wp * 0.25, h / 2); sg2.addColorStop(0, 'rgba(255,255,255,0)'); sg2.addColorStop(0.5, 'rgba(255,255,255,.2)'); sg2.addColorStop(1, 'rgba(255,255,255,0)'); x.fillStyle = sg2; x.fillRect(-wp / 2, -h / 2, wp, h);
      const tl = x.createLinearGradient(-wp / 2, -h / 2, wp * 0.1, h * 0.1); tl.addColorStop(0, 'rgba(255,255,255,.16)'); tl.addColorStop(1, 'rgba(255,255,255,0)'); x.fillStyle = tl; x.fillRect(-wp / 2, -h / 2, wp, h);
      x.restore();
      x.save(); x.strokeStyle = 'rgba(255,255,255,.35)'; x.lineWidth = Math.max(1, 0.2 * u); quadPath(quad(0.9 * u), 3.6 * u); x.stroke(); x.restore();
      // reflection on the floor
      const rh = Math.round(hr * 0.3); if (ready && rh > 4) { refl.width = Math.max(8, Math.round(wp)); refl.height = rh; rctx.clearRect(0, 0, refl.width, rh); rctx.save(); rctx.translate(0, rh); rctx.scale(1, -1);
        for (let i = 0; i < 22; i++) { const u0 = i / 22, hi = lerp(hl, hr, u0); rctx.drawImage(v, (i * vw) / 22, vh * 0.7, vw / 22 + 1, vh * 0.3, (i * refl.width) / 22, 0, refl.width / 22 + 1, hi * 0.3); } rctx.restore();
        rctx.globalCompositeOperation = 'destination-out'; const mg = rctx.createLinearGradient(0, 0, 0, rh); mg.addColorStop(0, 'rgba(0,0,0,.72)'); mg.addColorStop(1, 'rgba(0,0,0,1)'); rctx.fillStyle = mg; rctx.fillRect(0, 0, refl.width, rh); x.globalAlpha *= 0.5; x.drawImage(refl, -wp / 2, hr / 2 + 1.6 * u); }
      x.restore(); }
    // the brand marks are dark artwork: tint them white once for the graphite tiles
    const tints = {}; const tinted = (i) => { if (tints[i]) return tints[i]; const im = brands[i]; if (!ok(im)) return null; const w = 320, h = Math.max(8, Math.round(w * (im.naturalHeight || 100) / (im.naturalWidth || 300))), c = document.createElement('canvas'); c.width = w; c.height = h; const g = c.getContext('2d'); g.drawImage(im, 0, 0, w, h); g.globalCompositeOperation = 'source-in'; g.fillStyle = '#FFFFFF'; g.fillRect(0, 0, w, h); tints[i] = c; return c; };
    const logoAt = (cx, cy, s, a) => { if (!ok(logo)) return; x.save(); x.globalAlpha = cl(a === undefined ? 1 : a); x.drawImage(logo, cx - s / 2, cy - s / 2, s, s); x.restore(); };
    const counter = (v, k) => Math.round(v * eo5(k)).toLocaleString('en-US');

    // ---------- the ten scenes ----------
    const S = [];
    // 1 · INTRO (also the pre-language loop): the emblem builds itself from light
    S.push({ d: 2.4, f: (l, t) => {
      bgDark(t); const cx = W / 2, cy = H * 0.44, k = back(K(l, 0.05, 0.55)), R = 21 * u;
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
    // 3 · SEARCH on the real shop (iris in), with chips flying around the card
    S.push({ d: 3.6, in: 'iris', f: (l, t) => {
      bgDark(t); const cx = W / 2, cy = H * 0.52, k = back(K(l, 0.05, 0.5)); glow(cx, cy, 48 * u, '247,192,50', 0.3);
      for (let i = 0; i < 3; i++) { x.strokeStyle = 'rgba(247,192,50,' + 0.22 / (i + 1) + ')'; x.lineWidth = 0.3 * u; x.beginPath(); x.arc(cx, cy, (30 + i * 10 + (l * 6) % 10) * u, 0, 6.283); x.stroke(); }
      card(0, 1.45, l, cx, cy, 60 * k, -0.045, K(l, 0, 0.2));
      const fy = (n) => Math.sin(t * 1.5 + n) * 0.9 * u; chip('iPhone 16 Pro', W * 0.22, H * 0.2 + fy(1), { sc: back(K(l, 0.5, 0.4)), rot: -0.08, bg: '#FFFFFF', dot: Y }); chip('18 ' + T('PARTS'), W * 0.82, H * 0.31 + fy(2), { sc: back(K(l, 0.8, 0.4)), rot: 0.07, bg: Y }); chip('AED 32 →', W * 0.8, H * 0.78 + fy(3), { sc: back(K(l, 1.2, 0.4)), rot: -0.06, bg: '#FFFFFF' }); chip(T('IN STOCK'), W * 0.2, H * 0.74 + fy(4), { sc: back(K(l, 1.6, 0.4)), rot: 0.06, bg: '#2BD47D', fg: G2 });
      mono(T('FIND MY PART'), 2.1 * u, Y, W / 2, H * 0.06, 'center'); } });
    // 4 · THE BRANDS: marks pop in a grid, a yellow highlight runs through them (blinds in)
    S.push({ d: 3.0, in: 'blinds', f: (l, t) => {
      bgLight(t); const cols = 3, rows = 5, tw = 25 * u, th = 17 * u, gx = 3 * u, gy = 2.4 * u, x0 = (W - (cols * tw + (cols - 1) * gx)) / 2, y0 = H * 0.5 - (rows * th + (rows - 1) * gy) / 2 + 1 * u, hi = Math.floor(K(l, 0.6, 2.2) * 15);
      for (let i = 0; i < 15; i++) { const c = i % cols, r = Math.floor(i / cols), st = 0.05 + (c + r) * 0.07, k = back(K(l, st, 0.45)); if (k <= 0) continue; const px = x0 + c * (tw + gx) + tw / 2, py = y0 + r * (th + gy) + th / 2, on = i === hi;
        x.save(); x.translate(px, py); x.rotate((1 - k) * (c - 1) * 0.5); x.scale(k * (on ? 1.06 : 1), k * (on ? 1.06 : 1)); x.shadowColor = 'rgba(38,40,43,.4)'; x.shadowBlur = 2.8 * u; x.shadowOffsetY = 1 * u; if (on) glow(0, 0, tw * 0.9, '247,192,50', 0.7); bevel(-tw / 2, -th / 2, tw, th, 2.6 * u, on ? Y : '#34363A'); x.shadowColor = 'transparent';
        const im = on ? brands[i] : tinted(i); if (im && (im.width || im.naturalWidth)) { const nw = im.naturalWidth || im.width, nh = im.naturalHeight || im.height, iw = tw * 0.62, ih = iw * (nh / nw), cs = Math.min(1, (th * 0.5) / ih); x.globalAlpha = 0.97; x.drawImage(im, -iw * cs / 2, -ih * cs / 2, iw * cs, ih * cs); } x.restore(); }
      sg(counter(15, K(l, 0, 1.1)) + ' ' + T('BRANDS'), 4.2 * u, G, W / 2, H * 0.085); mono(T('ALL IN STOCK'), 2 * u, 'rgba(38,40,43,.7)', W / 2, H * 0.125); } });
    // 5 · THE GRADES: stacked rows with live prices beside a floating product (doors open)
    S.push({ d: 3.2, in: 'open', f: (l, t) => {
      bgDark(t); x.save(); x.fillStyle = Y; x.beginPath(); const sh = 6 * Math.sin(l * 0.8); x.moveTo(W * 0.58, 0); x.lineTo(W, 0); x.lineTo(W, H); x.lineTo(W * (0.42 + sh * 0.004), H); x.closePath(); x.globalAlpha = 0.95 * eo5(K(l, 0, 0.5)); x.fill(); x.restore();
      const rows = [['ORIGINAL', 575, Y], ['OLED SOFT', 330, '#16A34A'], ['OLED BIG', 385, '#0F7A3D'], ['INCELL', 195, '#2563EB'], ['AAA', 260, '#4F46E5']];
      rows.forEach(([n, p, c], i) => { const st = 0.15 + i * 0.16, k = eo5(K(l, st, 0.5)), X0 = W * 0.07, w = W * 0.5, h = 13 * u, py = H * 0.27 + i * (h + 2.2 * u); x.save(); x.translate((1 - k) * -W * 0.9, 0); x.shadowColor = 'rgba(0,0,0,.5)'; x.shadowBlur = 3 * u; x.shadowOffsetY = 1 * u; bevel(X0, py, w, h, 3 * u, '#3A3C40'); x.shadowColor = 'transparent'; glow(X0 + 0.8 * u, py + h / 2, 7 * u, parseInt(c.slice(1, 3), 16) + ',' + parseInt(c.slice(3, 5), 16) + ',' + parseInt(c.slice(5, 7), 16), 0.45); x.fillStyle = c; rr(x, X0, py, 1.6 * u, h, 0.8 * u); x.fill();
        sg(T(n), 3.2 * u, '#FFFFFF', X0 + 4.4 * u, py + h * 0.38, 'left'); mono('AED ' + counter(p, K(l, st + 0.1, 0.8)), 2.6 * u, Y, X0 + 4.4 * u, py + h * 0.74, 'left', 0.04); x.restore(); });
      const k = back(K(l, 0.3, 0.6)), im = parts[1], s = 46 * u * k; if (ok(im)) { x.save(); x.translate(W * 0.76, H * 0.5 + Math.sin(t * 1.4) * 1.2 * u); x.rotate(-0.12 + Math.sin(t) * 0.02); x.shadowColor = 'rgba(80,50,0,.45)'; x.shadowBlur = 5 * u; x.shadowOffsetY = 2 * u; x.drawImage(im, -s / 2, -s / 2, s, s); x.restore(); }
      mono(T('CHOOSE THE GRADE'), 2.1 * u, Y, W * 0.07, H * 0.16, 'left'); sg(T('Every grade.'), 5.4 * u, '#FFFFFF', W * 0.07, H * 0.2, 'left'); } });
    // 6 · PICK ONE: the real shop again on yellow (tiles in)
    S.push({ d: 3.6, in: 'tiles', f: (l, t) => {
      bgYellow(t); const cx = W / 2, cy = H * 0.52, k = back(K(l, 0.05, 0.5)); card(11.0, 1.45, l, cx, cy, 58 * k, 0.05, K(l, 0, 0.2));
      const fy = (n) => Math.sin(t * 1.4 + n) * 0.9 * u; chip('OLED SOFT', W * 0.2, H * 0.27 + fy(1), { sc: back(K(l, 0.7, 0.4)), rot: 0.08, bg: '#16A34A', fg: '#FFFFFF' }); chip('AED 330', W * 0.8, H * 0.7 + fy(2), { sc: back(K(l, 1.3, 0.4)), rot: -0.07, bg: G, fg: Y }); chip('VAT ' + T('INCLUDED'), W * 0.22, H * 0.78 + fy(3), { sc: back(K(l, 1.9, 0.4)), rot: -0.05, bg: '#FFFFFF' });
      mono(T('CHOOSE THE GRADE'), 2.1 * u, G, W / 2, H * 0.06); } });
    // 7 · THE MAKERS orbit the emblem on light trails (zoom through)
    S.push({ d: 2.8, in: 'zoom', f: (l, t) => {
      bgDark(t); const cx = W / 2, cy = H * 0.5, names = ['SERVICE PACK', 'OEM', 'GX', 'ZY', 'YK', 'TAIWAN']; glow(cx, cy, 36 * u, '247,192,50', 0.45);
      x.save(); x.strokeStyle = 'rgba(247,192,50,.28)'; x.lineWidth = 0.35 * u; x.beginPath(); x.ellipse(cx, cy, 36 * u, 22 * u, -0.35, 0, 6.283); x.stroke(); x.beginPath(); x.ellipse(cx, cy, 26 * u, 40 * u, 0.5, 0, 6.283); x.stroke(); x.restore();
      names.forEach((n, i) => { const st = 0.1 + i * 0.14, k = back(K(l, st, 0.45)), a = l * 1.3 + (i / 6) * 6.283, rx = i % 2 ? 36 * u : 26 * u, ry = i % 2 ? 22 * u : 40 * u, rot = i % 2 ? -0.35 : 0.5, ex = Math.cos(a) * rx, ey = Math.sin(a) * ry, px = cx + ex * Math.cos(rot) - ey * Math.sin(rot), py = cy + ex * Math.sin(rot) + ey * Math.cos(rot);
        for (let tr = 1; tr <= 5; tr++) { const a2 = a - tr * 0.1, e2x = Math.cos(a2) * rx, e2y = Math.sin(a2) * ry; x.fillStyle = 'rgba(247,192,50,' + 0.35 / tr * k + ')'; x.beginPath(); x.arc(cx + e2x * Math.cos(rot) - e2y * Math.sin(rot), cy + e2x * Math.sin(rot) + e2y * Math.cos(rot), (1.3 - tr * 0.18) * u, 0, 6.283); x.fill(); }
        chip(n, px, py, { sc: k, fs: 2.2, bg: i % 3 === 0 ? Y : i % 3 === 1 ? '#FFFFFF' : '#2E3033', fg: i % 3 === 2 ? Y : G }); });
      logoAt(cx, cy, 24 * u * back(K(l, 0, 0.5)), 1); mono(T('EVERY MAKER · BY NAME'), 2.1 * u, Y, W / 2, H * 0.92); } });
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
    // 9 · ORDER: add to cart then WhatsApp, on the real shop (iris in)
    S.push({ d: 3.6, in: 'iris', f: (l, t) => {
      bgLight(t); const cx = W / 2, cy = H * 0.52, k = back(K(l, 0.05, 0.5)); card(16.5, 1.45, l, cx, cy, 58 * k, -0.04, K(l, 0, 0.2));
      const fy = (n) => Math.sin(t * 1.4 + n) * 0.9 * u; chip(T('ADD TO CART'), W * 0.22, H * 0.25 + fy(1), { sc: back(K(l, 0.6, 0.4)), rot: -0.07, bg: Y }); chip('✓ ' + T('ADDED'), W * 0.78, H * 0.35 + fy(2), { sc: back(K(l, 1.4, 0.4)), rot: 0.07, bg: G, fg: Y }); chip('WhatsApp ✓', W * 0.8, H * 0.78 + fy(3), { sc: back(K(l, 2.1, 0.45)), rot: -0.06, bg: '#25D366', fg: '#0B3D1E' }); chip('WeChat', W * 0.22, H * 0.8 + fy(4), { sc: back(K(l, 2.4, 0.45)), rot: 0.06, bg: '#07C160', fg: '#FFFFFF' });
      mono(T('ORDER IN SECONDS.'), 2.1 * u, G, W / 2, H * 0.06); } });
    // 10 · THE CLOSE: a flash, the emblem, one line, one button
    S.push({ d: 3.0, in: 'flash', f: (l, t) => {
      bgYellow(t); const cx = W / 2, cy = H * 0.42, k = back(K(l, 0.1, 0.6)); glow(cx, cy, 36 * u, '255,255,255', 0.7);
      for (let i = 0; i < 24; i++) { const a = (i / 24) * 6.283, kk = eo5(K(l, 0.12, 0.8)), r1 = (14 + hash(i) * 26) * u * kk; spark(cx + Math.cos(a) * r1, cy + Math.sin(a) * r1, (0.7 + hash(i + 9) * 1.4) * u, (1 - K(l, 0.9, 1.4)) * kk, i % 2 ? '#FFFFFF' : G); }
      logoAt(cx, cy, 30 * u * Math.max(0.01, k), 1);
      sg(T('IN STOCK IN DEIRA.'), 4.6 * u, G, cx, H * 0.6 + (1 - eo3(K(l, 0.5, 0.4))) * 2 * u); mono(T('Every part.') + ' ' + T('Every model.') + ' ' + T('Every grade.'), 1.9 * u, 'rgba(38,40,43,.8)', cx, H * 0.645, 'center', 0.06); mono('SAM ELECTRONICS · DEIRA · 2003', 1.6 * u, 'rgba(38,40,43,.6)', cx, H * 0.915); const pk = back(K(l, 0.8, 0.45)), bob = 1 + 0.04 * Math.sin(Math.max(0, l - 1.3) * 8) * cl(l - 1.3); x.save(); x.translate(cx, H * 0.72); x.scale(pk * bob, pk * bob); x.shadowColor = 'rgba(38,40,43,.35)'; x.shadowBlur = 3 * u; x.shadowOffsetY = 1 * u; x.fillStyle = G; rr(x, -22 * u, -4.6 * u, 44 * u, 9.2 * u, 4.6 * u); x.fill(); x.shadowColor = 'transparent'; x.font = '700 ' + 3.4 * u + 'px ' + F.sg; x.fillStyle = Y; x.textAlign = 'center'; x.textBaseline = 'middle'; x.fillText(T('SHOP NOW') + (AR() ? '  ←' : '  →'), 0, 0.2 * u); x.restore(); } });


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
      const hx = W * split; x.save(); x.shadowColor = 'rgba(0,0,0,.4)'; x.shadowBlur = 2.4 * u; bevel(hx - 2.8 * u, cy - 6.5 * u, 5.6 * u, 13 * u, 2.8 * u, '#FFFFFF'); x.restore(); mono('‹ ›', 2.6 * u, G, hx, cy);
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

    S[2].vid = true; S[8].vid = true; // the two scenes that play the recorded shop
    const ORDER = [0, 1, 2, 3, 4, 10, 11, 12, 13, 6, 7, 14, 8, 9]; // FIND · TRUST · ORDER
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
      // camera: a slow push through the scene and a punch-in at every cut
      const cam = 1 + 0.03 * (l / sc.d) + (i > 0 ? 0.055 * Math.pow(1 - K(l, 0, 0.4), 2) : 0);
      x.save(); x.translate(W / 2, H / 2); x.scale(cam, cam); x.translate(-W / 2, -H / 2);
      if (sc.in && l < TR && i > 0) { // the outgoing scene stays at its last frame while the new one arrives
        const pv = SS[i - 1]; x.save(); pv.f(pv.d, t); x.restore(); const k = l / TR; x.save(); reveal(sc.in, k); x.clip(); sc.f(l, t); x.restore();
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
