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
      glow(W * (0.25 + 0.12 * Math.sin(t * 0.8)), H * (0.3 + 0.08 * Math.cos(t * 0.6)), W * 0.7, '247,192,50', 0.16); glow(W * (0.8 + 0.1 * Math.cos(t * 0.7)), H * (0.75 + 0.07 * Math.sin(t)), W * 0.6, '255,219,110', 0.1); dust(t, 26, 11, '255,226,150', 0.5); };
    const bgYellow = (t) => { const g = x.createLinearGradient(0, 0, W, H); g.addColorStop(0, '#FFE699'); g.addColorStop(0.5, Y); g.addColorStop(1, '#E9B02A'); x.fillStyle = g; x.fillRect(0, 0, W, H);
      glow(W * (0.3 + 0.1 * Math.sin(t * 0.9)), H * 0.25, W * 0.7, '255,255,255', 0.5); glow(W * 0.8, H * (0.8 + 0.05 * Math.cos(t)), W * 0.6, '190,120,0', 0.18, 'multiply'); dust(t, 20, 23, '255,255,255', 0.6); };
    const bgLight = (t) => { const g = x.createLinearGradient(0, 0, 0, H); g.addColorStop(0, '#FFFFFF'); g.addColorStop(1, '#E8E4DB'); x.fillStyle = g; x.fillRect(0, 0, W, H);
      glow(W * (0.7 + 0.1 * Math.sin(t)), H * 0.2, W * 0.7, '247,192,50', 0.3); glow(W * 0.2, H * 0.85, W * 0.6, '247,192,50', 0.18); dust(t, 14, 41, '200,150,30', 0.5); };
    const mono = (s, size, col, X, Yy, al, track) => { x.save(); x.font = '600 ' + size + 'px ' + F.jb; x.fillStyle = col; x.textAlign = al || 'center'; x.textBaseline = 'middle'; if ('letterSpacing' in x) x.letterSpacing = (track === undefined ? 0.16 : track) * size + 'px'; x.direction = AR() ? 'rtl' : 'ltr'; x.fillText(s, X, Yy); x.restore(); };
    const sg = (s, size, col, X, Yy, al, wt) => { x.save(); x.font = (wt || 700) + ' ' + size + 'px ' + F.sg; x.fillStyle = col; x.textAlign = al || 'center'; x.textBaseline = 'middle'; x.direction = AR() ? 'rtl' : 'ltr'; x.fillText(s, X, Yy); x.restore(); };
    const chip = (s, X, Yy, o) => { o = o || {}; const fs = (o.fs || 2.6) * u; x.save(); x.font = '700 ' + fs + 'px ' + F.jb; const w = x.measureText(s).width + fs * 1.9, h = fs * 2.2; x.translate(X, Yy); x.rotate(o.rot || 0); const sc = o.sc === undefined ? 1 : o.sc; x.scale(sc, sc); x.globalAlpha = cl(o.a === undefined ? 1 : o.a);
      x.shadowColor = 'rgba(0,0,0,.35)'; x.shadowBlur = 2.2 * u; x.shadowOffsetY = 0.7 * u; x.fillStyle = o.bg || Y; rr(x, -w / 2, -h / 2, w, h, h / 2); x.fill(); x.shadowColor = 'transparent';
      if (o.dot) { x.fillStyle = o.dot; x.beginPath(); x.arc(-w / 2 + fs * 0.95, 0, fs * 0.28, 0, 6.283); x.fill(); }
      x.fillStyle = o.fg || G; x.textAlign = 'center'; x.textBaseline = 'middle'; x.fillText(s, o.dot ? fs * 0.45 : 0, fs * 0.06); x.restore(); return w; };
    // the recorded shop in a tilted floating card
    function card(from, sp, l, cx, cy, wU, rot, a) {
      const v = VID, ready = v && v.readyState >= 2, w = wU * u, h = w * (1244 / 880); x.save(); x.translate(cx, cy); x.rotate(rot); x.globalAlpha = cl(a === undefined ? 1 : a);
      x.shadowColor = 'rgba(0,0,0,.5)'; x.shadowBlur = 7 * u; x.shadowOffsetY = 2.4 * u; x.fillStyle = G2; rr(x, -w / 2 - 0.5 * u, -h / 2 - 0.5 * u, w + 1 * u, h + 1 * u, 3.6 * u); x.fill(); x.shadowColor = 'transparent';
      rr(x, -w / 2, -h / 2, w, h, 3.2 * u); x.clip();
      if (ready) { const want = from + Math.min(l * sp, 5.45); if (v.playbackRate !== sp) v.playbackRate = sp; if (v.paused) { try { v.play(); } catch (e) { /* autoplay */ } } if (Math.abs(v.currentTime - want) > 0.4) { try { v.currentTime = want; } catch (e) { /* */ } } x.drawImage(v, -w / 2, -h / 2, w, h); }
      else { x.fillStyle = '#E9EAEC'; x.fillRect(-w / 2, -h / 2, w, h); }
      const g = x.createLinearGradient(-w / 2, -h / 2, w / 2, h / 2); g.addColorStop(0, 'rgba(255,255,255,.18)'); g.addColorStop(0.35, 'rgba(255,255,255,0)'); x.fillStyle = g; x.fillRect(-w / 2, -h / 2, w, h); x.restore(); }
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
        x.save(); x.translate(ex, ey); x.rotate((1 - eo3(K(l, st, 0.6))) * (i % 2 ? 2.2 : -2.2)); x.shadowColor = 'rgba(80,50,0,.4)'; x.shadowBlur = 3 * u; x.shadowOffsetY = 1.4 * u; if (ok(im)) x.drawImage(im, -s / 2, -s / 2, s, s); x.restore();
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
        x.save(); x.translate(px, py); x.rotate((1 - k) * (c - 1) * 0.5); x.scale(k * (on ? 1.06 : 1), k * (on ? 1.06 : 1)); x.shadowColor = 'rgba(38,40,43,.3)'; x.shadowBlur = 2.4 * u; x.shadowOffsetY = 0.8 * u; x.fillStyle = on ? Y : G; rr(x, -tw / 2, -th / 2, tw, th, 2.6 * u); x.fill(); x.shadowColor = 'transparent';
        const im = on ? brands[i] : tinted(i); if (im && (im.width || im.naturalWidth)) { const nw = im.naturalWidth || im.width, nh = im.naturalHeight || im.height, iw = tw * 0.62, ih = iw * (nh / nw), cs = Math.min(1, (th * 0.5) / ih); x.globalAlpha = 0.97; x.drawImage(im, -iw * cs / 2, -ih * cs / 2, iw * cs, ih * cs); } x.restore(); }
      sg(counter(15, K(l, 0, 1.1)) + ' ' + T('BRANDS'), 4.2 * u, G, W / 2, H * 0.085); mono(T('ALL IN STOCK'), 2 * u, 'rgba(38,40,43,.7)', W / 2, H * 0.125); } });
    // 5 · THE GRADES: stacked rows with live prices beside a floating product (doors open)
    S.push({ d: 3.2, in: 'open', f: (l, t) => {
      bgDark(t); x.save(); x.fillStyle = Y; x.beginPath(); const sh = 6 * Math.sin(l * 0.8); x.moveTo(W * 0.58, 0); x.lineTo(W, 0); x.lineTo(W, H); x.lineTo(W * (0.42 + sh * 0.004), H); x.closePath(); x.globalAlpha = 0.95 * eo5(K(l, 0, 0.5)); x.fill(); x.restore();
      const rows = [['ORIGINAL', 575, Y], ['OLED SOFT', 330, '#FF5C8A'], ['OLED BIG', 385, '#8B5CF6'], ['INCELL', 195, '#3B82F6'], ['AAA', 260, '#10B981']];
      rows.forEach(([n, p, c], i) => { const st = 0.15 + i * 0.16, k = eo5(K(l, st, 0.5)), X0 = W * 0.07, w = W * 0.5, h = 13 * u, py = H * 0.27 + i * (h + 2.2 * u); x.save(); x.translate((1 - k) * -W * 0.9, 0); x.shadowColor = 'rgba(0,0,0,.45)'; x.shadowBlur = 2.6 * u; x.fillStyle = '#2E3033'; rr(x, X0, py, w, h, 3 * u); x.fill(); x.shadowColor = 'transparent'; x.fillStyle = c; rr(x, X0, py, 1.6 * u, h, 0.8 * u); x.fill();
        sg(T(n), 3.2 * u, '#FFFFFF', X0 + 4.4 * u, py + h * 0.38, 'left'); mono('AED ' + counter(p, K(l, st + 0.1, 0.8)), 2.6 * u, Y, X0 + 4.4 * u, py + h * 0.74, 'left', 0.04); x.restore(); });
      const k = back(K(l, 0.3, 0.6)), im = parts[1], s = 46 * u * k; if (ok(im)) { x.save(); x.translate(W * 0.76, H * 0.5 + Math.sin(t * 1.4) * 1.2 * u); x.rotate(-0.12 + Math.sin(t) * 0.02); x.shadowColor = 'rgba(80,50,0,.45)'; x.shadowBlur = 5 * u; x.shadowOffsetY = 2 * u; x.drawImage(im, -s / 2, -s / 2, s, s); x.restore(); }
      mono(T('CHOOSE THE GRADE'), 2.1 * u, Y, W * 0.07, H * 0.16, 'left'); sg(T('Every grade.'), 5.4 * u, '#FFFFFF', W * 0.07, H * 0.2, 'left'); } });
    // 6 · PICK ONE: the real shop again on yellow (tiles in)
    S.push({ d: 3.6, in: 'tiles', f: (l, t) => {
      bgYellow(t); const cx = W / 2, cy = H * 0.52, k = back(K(l, 0.05, 0.5)); card(11.0, 1.45, l, cx, cy, 58 * k, 0.05, K(l, 0, 0.2));
      const fy = (n) => Math.sin(t * 1.4 + n) * 0.9 * u; chip('OLED SOFT', W * 0.2, H * 0.27 + fy(1), { sc: back(K(l, 0.7, 0.4)), rot: 0.08, bg: '#FF5C8A', fg: '#FFFFFF' }); chip('AED 330', W * 0.8, H * 0.7 + fy(2), { sc: back(K(l, 1.3, 0.4)), rot: -0.07, bg: G, fg: Y }); chip('VAT ' + T('INCLUDED'), W * 0.22, H * 0.78 + fy(3), { sc: back(K(l, 1.9, 0.4)), rot: -0.05, bg: '#FFFFFF' });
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
      sg(T('SHIPPED WORLDWIDE'), 3.6 * u, '#FFFFFF', W / 2, H * 0.9); mono(counter(24, K(l, 0.2, 1)) + ' ' + T('LANGUAGES'), 1.9 * u, Y, W / 2, H * 0.95); } });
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
      sg(T('IN STOCK IN DEIRA.'), 4.6 * u, G, cx, H * 0.62 + (1 - eo3(K(l, 0.5, 0.4))) * 2 * u); const pk = back(K(l, 0.8, 0.45)), bob = 1 + 0.04 * Math.sin(Math.max(0, l - 1.3) * 8) * cl(l - 1.3); x.save(); x.translate(cx, H * 0.72); x.scale(pk * bob, pk * bob); x.shadowColor = 'rgba(38,40,43,.35)'; x.shadowBlur = 3 * u; x.shadowOffsetY = 1 * u; x.fillStyle = G; rr(x, -22 * u, -4.6 * u, 44 * u, 9.2 * u, 4.6 * u); x.fill(); x.shadowColor = 'transparent'; x.font = '700 ' + 3.4 * u + 'px ' + F.sg; x.fillStyle = Y; x.textAlign = 'center'; x.textBaseline = 'middle'; x.fillText(T('SHOP NOW') + (AR() ? '  ←' : '  →'), 0, 0.2 * u); x.restore(); } });

    const TOT = S.reduce((a, s) => a + s.d, 0), TR = 0.55;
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
    function draw(t) {
      if (AR() !== lang) loadParts();
      t = ((t % TOT) + TOT) % TOT; x.setTransform(1, 0, 0, 1, 0, 0); x.clearRect(0, 0, W, H);
      let acc = 0, i = 0; while (i < S.length - 1 && t >= acc + S[i].d) { acc += S[i].d; i++; }
      const l = t - acc, sc = S[i];
      if (VID && ![2, 5, 8].includes(i) && !VID.paused) VID.pause();
      if (sc.in && l < TR && i > 0) { // the outgoing scene stays at its last frame while the new one arrives
        const pv = S[i - 1]; x.save(); pv.f(pv.d, t); x.restore(); const k = l / TR; x.save(); reveal(sc.in, k); x.clip(); sc.f(l, t);
        if (sc.in !== 'flash' && sc.in !== 'zoom') { x.restore(); } else x.restore();
        // a bright flash at the cut
        if (sc.in === 'flash') { x.globalAlpha = (1 - k) * 0.9; x.fillStyle = '#FFFFFF'; x.fillRect(0, 0, W, H); x.globalAlpha = 1; } else { x.globalAlpha = (1 - k) * 0.35 * Math.sin(Math.PI * k) * 2; x.fillStyle = Y2; x.fillRect(0, 0, W, H); x.globalAlpha = 1; }
      } else sc.f(l, t);
      // the glass is handled by the DOM (one soft sweep); nothing diagonal is drawn here
    }
    return { draw, dur: TOT, logoT: 0.9, closeStart: 0, closeLen: S[0].d };
  }
  window.SEIpadAd = { create };
})();
