/* The two phone films (R43): the teardown's phone (a picture inside a 3D scene) and the test rig's phone, plus the Shop banner.
 * Same look as the hero iPad's film (src/components/home/film): a studio wall, one message per scene, one real object, a clear margin
 * all round, one kind of cut. A message about us (take any phone apart, tested, warranty, in stock) is words alone, no parts.
 * The wall is one clean colour with the scene's topic sliding across it in giant leaning letters (no circuits). The teardown tells "take any phone apart", the rig tells "tested, with a warranty".
 * API: window.SETdAd.create(canvas, { reel: 'td' | 'rig' }) -> { draw(t), dur, logoT, closeStart, closeLen, hold, setLib, scenes } */
(function () {
  const Y = '#F7C032', G = '#26282B';
  const cl = (v) => (v < 0 ? 0 : v > 1 ? 1 : v), K = (t, a, d) => cl((t - a) / d), mix = (a, b, k) => a + (b - a) * k;
  const out = (k) => (k >= 1 ? 1 : 1 - Math.pow(2, -10 * k)), io = (k) => (k < 0.5 ? 4 * k * k * k : 1 - Math.pow(-2 * k + 2, 3) / 2);
  const RTL = () => /^(ar|fa|ur)/.test(document.documentElement.lang || ''), T = (s) => (window.seI18n && window.seI18n.t ? window.seI18n.t(s) : s);
  const SG = '"Space Grotesk","IBM Plex Sans Arabic","Noto Sans",sans-serif', IN = 'Inter,"IBM Plex Sans Arabic","Noto Sans",sans-serif';
  // the Shop's families (src/content/families.ts): name, picture, categories
  const FAM = [['Display', 'samsung-sp', ['SCR']], ['Power & charging', 'part-bat-samsung', ['BAT', 'FLX']], ['Housing', 'part-bcv-samsung', ['BCV', 'FRM']], ['Cameras', 'part-cam-samsung', ['CAM']], ['Audio & sensors', 'part-aud', []], ['Flex & small parts', 'part-flx', ['SML']], ['Accessories', 'part-acc', []], ['Tools', 'part-tools', ['TLS'], 'Coming soon']];
  const BR = ['apple', 'samsung', 'xiaomi', 'huawei', 'google', 'oppo', 'honor', 'vivo', 'redmi', 'poco', 'oneplus', 'realme', 'infinix', 'tecno', 'nokia'];

  function create(cv, opts) {
    const x = cv.getContext('2d'), W = cv.width, H = cv.height, u = W / 100, M = 11 * u, REEL = (opts && opts.reel) || 'td', TOP = (REEL === 'td' ? 27 : 19) * u;
    const mk = (w, h) => { const c = document.createElement('canvas'); c.width = Math.max(1, Math.round(w)); c.height = Math.max(1, Math.round(h)); return c; };
    const img = (src) => { const im = new Image(); im.decoding = 'async'; im.src = src; return im; }, ok = (im) => im && im.complete && im.naturalWidth;
    const P = {}, pose = (id, n) => P[id] || (P[id] = img('/assets/pose/' + id + (RTL() && /^(part|apple|samsung)-/.test(id) ? '-ar' : '') + '-' + (n || 480) + '.webp')), cut = (id) => P['c' + id] || (P['c' + id] = img('/assets/film/parts/' + id + '-m.webp'));
    const logo = img('/assets/se-logo-320.webp'), brands = {};

    // ---------- the studio ----------
    const walls = {}, plain = (t) => {
      let c = walls[t]; if (!c) { c = walls[t] = mk(W, H); const q = c.getContext('2d'), g = q.createLinearGradient(0, 0, 0, H);
        (t === 'g' ? [[0, '#4C4D50'], [.34, '#3D3E41'], [.7, '#2B2D30'], [1, '#232528']] : t === 'y' ? [[0, '#F9C63E'], [.5, Y], [.82, '#EDB427'], [1, '#F2BA2C']] : [[0, '#FBFCFC'], [.58, '#EEF0F2'], [.8, '#E2E5E8'], [1, '#EBEDEF']]).forEach(([o, k]) => g.addColorStop(o, k)); q.fillStyle = g; q.fillRect(0, 0, W, H); }
      x.drawImage(c, 0, 0); };
    // the topic in giant leaning letters: they rush in, then glide, neighbours running against each other. Quiet behind the words.
    const WORD = { tested: ['Tested'], grades: ['Warranty'], brands: ['Brands'], since: ['2003'], apart: ['Screens', 'Batteries', 'Cameras'], shelf: ['In stock'], final: ['Quality', 'Warranty', 'Price'] }, rows = {}; let now = null, veil = null;
    const row = (id, t, hot) => { const k = id + t + hot + (document.documentElement.lang || ''); if (rows[k]) return rows[k]; const ws = WORD[id] || (id.slice(0, 3) === 'fam' ? [FAM[+id.slice(3)][0]] : ['Parts']), z = 26 * u, s = ws.map((w) => T(w).toLocaleUpperCase()).join('   ') + '   ', f = '800 ' + z + 'px ' + SG;
      x.save(); x.font = f; try { x.letterSpacing = -.045 * z + 'px'; } catch (e) { /* older browsers */ } const w = Math.max(1, x.measureText(s).width); x.restore(); const c = mk(w, z * 1.25), q = c.getContext('2d'); q.font = f; try { q.letterSpacing = -.045 * z + 'px'; } catch (e) { /* older browsers */ } q.textBaseline = 'alphabetic'; q.fillStyle = hot ? (t === 'y' ? 'rgba(38,40,43,.2)' : 'rgba(247,192,50,.85)') : t === 'g' ? 'rgba(255,255,255,.055)' : t === 'w' ? 'rgba(38,40,43,.06)' : 'rgba(38,40,43,.085)'; q.fillText(s, 0, z * .95); return (rows[k] = c); };
    // wall(tone, seconds into the scene, words alone?)
    const wall = (t, l, msg) => { plain(t); const id = now ? now.id : 'final', z = 26 * u, lh = z * .9, n = Math.ceil(H / lh) + 3, loud = !msg && id !== 'final' && id !== 'since' && id !== 'brands' ? 4 : -1; l = l || 0;
      if (!veil) veil = mk(W, H); const q = veil.getContext('2d'); q.setTransform(1, 0, 0, 1, 0, 0); q.globalCompositeOperation = 'source-over'; q.clearRect(0, 0, W, H); q.save(); q.translate(W / 2, H / 2); q.rotate(-.157); q.translate(-W / 2, -H / 2);
      for (let i = 0; i < n; i++) { const c = row(id, t, i === loud), d = i % 2 ? -1 : 1, p = d * (l * (i === loud ? 5.5 : 3.6) - (1 - out(K(l, i * .04, 1.5))) * 70) * u - i * 23 * u; let X = ((p % c.width) + c.width) % c.width - c.width - W * .3; for (; X < W * 1.3; X += c.width) q.drawImage(c, X, (i - 1.2) * lh); } q.restore();
      q.globalCompositeOperation = 'destination-in'; const g = q.createLinearGradient(0, 0, 0, H); (msg ? [[0, 1], [.4, 1], [.62, .4], [1, .4]] : [[0, .35], [.24, .35], [.44, 1], [1, 1]]).forEach(([o, a]) => g.addColorStop(o, 'rgba(0,0,0,' + a + ')')); q.fillStyle = g; q.fillRect(0, 0, W, H); x.drawImage(veil, 0, 0); };
    const shade = (t, y, z, h) => { const g = x.createLinearGradient(0, y + z * .1, 0, y + z * .95); (h && t === 'g' ? ['#FFD767', '#F0AE1B'] : t === 'g' ? ['#FFFFFF', '#C4C8CD'] : ['#55585D', '#1F2123']).forEach((c, i) => g.addColorStop(i, c)); return g; }; // letters lit from the top, deeper at the foot
    const ink = (t) => (t === 'g' ? '#fff' : G), hot = (t) => (t === 'g' ? Y : G);
    const contact = (cx, cy, r, t, a) => { x.save(); x.translate(cx, cy); x.scale(1, .16); const g = x.createRadialGradient(0, 0, 0, 0, 0, r), k = (t === 'g' ? .55 : .34) * a; g.addColorStop(0, 'rgba(26,27,29,' + k + ')'); g.addColorStop(1, 'rgba(26,27,29,0)'); x.fillStyle = g; x.fillRect(-r, -r, r * 2, r * 2); x.restore(); };
    // a picture that turns: its width follows the angle, its light follows the turn
    const put = (im, cx, cy, box, o) => { if (!ok(im)) return; o = o || {}; const k = box / Math.max(im.naturalWidth, im.naturalHeight), w = im.naturalWidth * k, h = im.naturalHeight * k; x.save(); x.globalAlpha *= o.a === undefined ? 1 : cl(o.a); x.translate(cx, cy); x.rotate(o.rot || 0); x.transform(Math.max(.04, Math.cos(o.turn || 0)), Math.sin(o.turn || 0) * .12, 0, 1, 0, 0); const z = o.z || 1; x.scale(z, z); x.imageSmoothingQuality = 'high'; x.drawImage(im, -w / 2, -h / 2, w, h); x.restore(); };

    // ---------- words: they climb out of a mask one after another; the last line fills with its colour ----------
    const font = (z, w, f) => (w || 700) + ' ' + z + 'px ' + (f || SG);
    const lay = {}, lines = (s, z0, max) => { const k = s + z0 + (document.documentElement.lang || ''); if (lay[k]) return lay[k]; let z = z0, L = [];
      for (let i = 0; i < 14; i++) { x.font = font(z); const ws = s.split(/\s+/); L = []; let ln = ''; ws.forEach((w) => { const c = ln ? ln + ' ' + w : w; if (ln && x.measureText(c).width > max) { L.push(ln); ln = w; } else ln = c; }); L.push(ln); if (L.length <= 3 && L.every((q) => x.measureText(q).width <= max)) break; z *= .94; }
      // even lines: as narrow as the same number of lines allows
      if (L.length > 1) { x.font = font(z); for (let m = max * .97; m > max * .45; m *= .97) { const Q = []; let ln = '', bad = false; s.split(/\s+/).forEach((w) => { if (x.measureText(w).width > m) bad = true; const c = ln ? ln + ' ' + w : w; if (ln && x.measureText(c).width > m) { Q.push(ln); ln = w; } else ln = c; }); Q.push(ln); if (bad || Q.length !== L.length) break; L = Q; } }
      return (lay[k] = { z, L }); };
    const head = (s, t, l, o) => { o = o || {}; const { z, L } = lines(s, (o.z || 13.4) * u, W - 2 * M), rt = RTL(), D = rt ? -1 : 1; let n = 0, y = o.y || TOP; x.textBaseline = 'alphabetic'; x.direction = rt ? 'rtl' : 'ltr';
      L.forEach((ln, i) => { const last = i === L.length - 1 && L.length > 1, base = y + z * .82; x.font = font(z); try { x.letterSpacing = (rt ? 0 : -.03 * z) + 'px'; } catch (e) { /* older browsers */ } const w = x.measureText(ln).width, X = o.mid ? W / 2 - D * w / 2 : rt ? W - M : M; x.textAlign = rt ? 'right' : 'left';
        const k = out(K(l, .1 + n * .1, .7)); x.save(); x.beginPath(); x.rect(0, y - z * .14, W, z * (k < .999 ? 1.2 : 1.6)); x.clip(); x.translate(0, (1 - k) * z * 1.15);
        if (last) { x.fillStyle = t === 'g' ? 'rgba(247,192,50,.25)' : 'rgba(38,40,43,.2)'; x.fillText(ln, X, base); const f = io(K(l, .4 + n * .1, .6)); if (f > 0) { x.beginPath(); const x0 = rt ? X : X, e = x0 + D * w * f * 1.06; x.moveTo(x0 - D * z, y - z); x.lineTo(e + z * .12, y - z); x.lineTo(e - z * .12, y + z * 2); x.lineTo(x0 - D * z, y + z * 2); x.closePath(); x.clip(); x.fillStyle = shade(t, y, z, 1); x.fillText(ln, X, base); } } else { x.fillStyle = shade(t, y, z); x.fillText(ln, X, base); }
        x.restore(); try { x.letterSpacing = '0px'; } catch (e) { /* older browsers */ } n += 1.4; y += z * 1.06; }); return y; };
    // a message alone: big shaded words standing on the board's main bus. Each line rolls in like a reel with its fading copies
    // running ahead; o.split cuts the last word in two along a line of light and snaps it shut again
    const FOOT = 108 * u, say = (s, t, l, o) => { o = o || {}; const { z, L } = lines(s, (o.z || 21) * u, W - 2 * M), rt = RTL(), n = L.length, lh = z * 1.04; let y = (o.foot || FOOT) - n * lh; const X = rt ? W - M : M;
      x.textBaseline = 'alphabetic'; x.direction = rt ? 'rtl' : 'ltr'; x.textAlign = rt ? 'right' : 'left'; x.font = font(z); try { x.letterSpacing = (rt ? 0 : -.035 * z) + 'px'; } catch (e) { /* older browsers */ }
      L.forEach((ln, i) => { const last = i === n - 1 && n > 1, k = out(K(l, .12 + i * .16, .95)), up = i % 2 ? -1 : 1, off = (1 - k) * 3 * lh * up, base = y + z * .8, f = shade(t, y, z, last), cp = K(l, .12 + i * .16, .1) * (1 - K(l, .4 + i * .16, .3));
        const word = (dy, a) => { x.globalAlpha = a; x.translate(0, dy); x.fillStyle = f; x.fillText(ln, X, base); x.translate(0, -dy); };
        x.save(); x.beginPath(); x.rect(0, y - z * .1, W, lh + z * (k < .999 ? .14 : .5)); x.clip(); if (k < .999) [1, 2, 3].forEach((m) => word(off - up * m * lh, cp * [.4, .2, .1][m - 1])); if (k < .999 || !(o.split && last)) word(off, 1); x.restore();
        if (o.split && last && k >= .999) { const q = K(l, o.split, 1.15), g = Math.sin(Math.min(1, q * 2.2) * 1.571) * (1 - io(K(q, .62, .3))), w = x.measureText(ln).width, mid = y + z * .55, D = rt ? -1 : 1;
          [-1, 1].forEach((d) => { x.save(); x.beginPath(); if (d < 0) x.rect(-W, y - z, W * 3, mid - y + z); else x.rect(-W, mid, W * 3, z * 1.4); x.translate(d * D * g * 3.2 * u, d * g * 1.5 * u); x.clip(); x.fillStyle = f; x.fillText(ln, X, base); x.restore(); });
          if (g > .02) { x.save(); const x0 = rt ? X - w : X, G2 = x.createLinearGradient(x0, 0, x0 + w, 0), c = t === 'y' ? '38,40,43' : '247,192,50'; G2.addColorStop(0, 'rgba(' + c + ',0)'); G2.addColorStop(.5, 'rgba(' + c + ',' + g + ')'); G2.addColorStop(1, 'rgba(' + c + ',0)'); x.fillStyle = G2; x.fillRect(x0, mid - .35 * u, w, .7 * u); x.restore(); } }
        y += lh; }); x.globalAlpha = 1; try { x.letterSpacing = '0px'; } catch (e) { /* older browsers */ } };
    const small = (s, X, y, col, z, o) => { o = o || {}; x.save(); x.globalAlpha *= o.a === undefined ? 1 : cl(o.a); x.font = font(z, o.w || 600, o.f || IN); x.fillStyle = col; x.textBaseline = 'middle'; x.textAlign = o.al || 'center'; x.direction = RTL() ? 'rtl' : 'ltr'; x.fillText(s, X, y); x.restore(); };
    const parts = (cats) => (cats.length && window.__seFamN ? window.__seFamN(cats) : 0); // the Shop's own count

    // ---------- scenes ----------
    const S = [], add = (id, d, t, f) => S.push({ id, d, t, f });
    const CY = H * .62, D = () => (RTL() ? -1 : 1);
    const close = (d) => add('final', d, 'g', (l) => { wall('g', l); const k = out(K(l, .05, .9)), s = 46 * u, cy = H * .36; const g = x.createRadialGradient(W / 2, cy, 0, W / 2, cy, 48 * u); g.addColorStop(0, 'rgba(247,192,50,.34)'); g.addColorStop(1, 'rgba(247,192,50,0)'); x.fillStyle = g; x.fillRect(0, 0, W, H); contact(W / 2, cy + s * .62, s * .6, 'g', k); put(logo, W / 2, cy, s, { turn: (1 - k) * -1.5, z: mix(.6, 1, k), a: K(l, 0, .2) }); head(T('Every part. One shop.'), 'g', l - .35, { y: H * .56, mid: true, z: 12 }); });

    if (REEL === 'rig') {
      // tested → the boxes, one by one → every brand → since 2003
      add('tested', 3.2, 'g', (l) => { wall('g', l, 1); say(T('Tested before it ships.'), 'g', l); });
      const Q = ['Original', 'Incell', 'AAA'];
      add('grades', 4.4, 'y', (l) => { wall('y', l, 1); say(T('Warranty on every grade.'), 'y', l, { z: 17, foot: 82 * u }); // the grade under it turns like a counter, one reel
        const z = 13 * u, y = 94 * u, q = 1 - out(K(l, .7, .7)) + 0, p = io(K(l, 2, .5)) + io(K(l, 3.1, .5)) - q * .9; x.save(); x.beginPath(); x.rect(0, y - z * .72, W, z * 1.44); x.clip(); Q.forEach((n, i) => { const d = i - p; if (Math.abs(d) > 1.2) return; const g = x.createLinearGradient(0, y - z * .4, 0, y + z * .4); g.addColorStop(0, '#55585D'); g.addColorStop(1, '#1F2123'); small(T(n), RTL() ? W - M : M, y + d * z * 1.4, g, z, { a: K(l, .7, .2) * (1 - Math.abs(d) * .7), w: 700, f: SG, al: RTL() ? 'right' : 'left' }); }); x.restore(); });
      add('brands', 3, 'w', (l) => { wall('w', l); head(T('Parts for every brand you fix.'), 'w', l, { z: 12 }); const cols = 3, cw = (W - 2 * M) / cols, y0 = H * .37, rh = 13.2 * u; BR.forEach((b, i) => { const im = brands[b] || (brands[b] = img('/assets/brands/' + b + '.svg')), k = out(K(l, .45 + i * .045, .6)); if (!ok(im) || k <= 0) return; const r = im.naturalWidth / im.naturalHeight || 3, w = Math.min(cw * .74, 7 * u * r), h = w / r, cx = M + (i % cols + .5) * cw, cy = y0 + Math.floor(i / cols) * rh; x.save(); x.globalAlpha = k; x.drawImage(im, cx - w / 2, cy - h / 2 + (1 - k) * 12 * u, w, h); x.restore(); }); });
      add('since', 2.6, 'g', (l) => { wall('g', l); const now = new Date().getFullYear(), k = io(K(l, .3, 1.3)), v = String(Math.round(mix(2003, now, k))); head(T('Trusted since 2003.'), 'g', l); x.save(); x.beginPath(); x.rect(M, 0, W - 2 * M, H); x.clip(); x.font = font(29.5 * u); x.textAlign = 'center'; x.textBaseline = 'middle'; x.direction = 'ltr'; x.fillStyle = Y; x.globalAlpha = K(l, .2, .3); x.fillText(v, W / 2, H * .52); x.restore(); const w = W - 2 * M; x.fillStyle = 'rgba(255,255,255,.14)'; x.fillRect(M, H * .52 + 24 * u, w, 1.4 * u); x.fillStyle = Y; x.fillRect(RTL() ? W - M - w * k : M, H * .52 + 24 * u, w * k, 1.4 * u); });
      close(3.4);
    } else {
      // the promise, words alone → each family with its carton → in stock, words alone → the close
      add('apart', 3.3, 'y', (l) => { wall('y', l, 1); say(T('Take any phone apart.'), 'y', l, { split: 1.35 }); });
      FAM.forEach(([n, id, code, soon], i) => { const t = ['w', 'g', 'y'][i % 3]; add('fam' + i, 1.5, t, (l) => { wall(t, l); head(T(n), t, l, { z: 14 }); const c = parts(code), sub = soon ? T(soon) : c ? c.toLocaleString('en-US') + ' ' + T('parts') : T('On request'); small(sub, RTL() ? W - M : M, H - 17 * u, ink(t), 6.6 * u, { al: RTL() ? 'right' : 'left', a: K(l, .3, .3), w: 600 });
        const k = out(K(l, .02, .75)), dir = i % 2 ? -1 : 1; contact(W / 2, CY + 27 * u, 38 * u * k, t, k); put(pose(id, 960), W / 2 + (1 - k) * W * .8 * dir, CY - 8 * u, 92 * u, { turn: (1 - k) * -1.2 * dir, z: mix(.8, 1.06, k) + l * .015 }); }); });
      add('shelf', 3, 'g', (l) => { wall('g', l, 1); say(T('In stock in Deira.') === 'In stock in Deira.' && (document.documentElement.lang || 'en').slice(0, 2) !== 'en' ? T('In stock') + ' ' + T('in Deira.') : T('In stock in Deira.'), 'g', l); });
      close(3.6);
    }

    // the teardown phone's own status bar, in the ink of the scene
    const status = (t) => { if (REEL !== 'td') return; const d = new Date(), c = ink(t), m = 13 * u, y = 8.4 * u; small(String(d.getHours()).padStart(2, '0') + ':' + String(d.getMinutes()).padStart(2, '0'), m, y, c, 3.9 * u, { al: 'left' }); x.fillStyle = c; for (let j = 0; j < 4; j++) x.fillRect(W - m - 12 * u + j * 1.4 * u, y + 1.2 * u - (j + 1) * .6 * u, .9 * u, (j + 1) * .6 * u); x.fillRect(W - m - 5 * u, y - 1.2 * u, 5 * u, 2.4 * u); };
    let TOT = 0; S.forEach((s) => { s.t0 = TOT; TOT += s.d; }); const CUT = .45;
    const run = (s, l) => { now = s; x.save(); try { s.f(l); } finally { x.restore(); } };
    function draw(t) { t = ((t % TOT) + TOT) % TOT; let i = S.length - 1; while (i > 0 && t < S[i].t0) i--; const s = S[i], l = t - s.t0; x.setTransform(1, 0, 0, 1, 0, 0); x.globalAlpha = 1;
      if (i > 0 && l < CUT) { const p = S[i - 1], k = io(l / CUT), e = mix(-.45 * W, W, k), R = RTL(); run(p, p.d + l); x.save(); x.beginPath(); if (R) { x.moveTo(W - e - .45 * W, 0); x.lineTo(W, 0); x.lineTo(W, H); x.lineTo(W - e, H); } else { x.moveTo(0, 0); x.lineTo(e + .45 * W, 0); x.lineTo(e, H); x.lineTo(0, H); } x.closePath(); x.clip(); run(s, l); x.restore(); status(l < CUT / 2 ? p.t : s.t); } else { run(s, l); status(s.t); } }
    // everything the film shows is asked for once, right away: each picture is small and shared with the Shop
    if (REEL === 'rig') BR.forEach((b) => (brands[b] = img('/assets/brands/' + b + '.svg'))); else FAM.forEach((q) => pose(q[1], 960));
    return { draw, dur: TOT, logoT: S[S.length - 1].t0 + .1, closeStart: S[S.length - 1].t0, closeLen: S[S.length - 1].d, hold: () => {}, setLib: () => {}, scenes: S.map((s) => ({ id: s.id, t0: s.t0, d: s.d })) };
  }
  window.SETdAd = { create };
})();
