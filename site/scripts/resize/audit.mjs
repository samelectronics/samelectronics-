// R32 audit: every visible text element on a page, laptop vs upright tablet / phone. Key = a class selector (own classes, else
// parent classes > tag). Skips the bar, the hero text (own rules), inputs, and anything drawn inside a zoomed / scaled mock-up.
import { chromium, devices } from 'playwright'; import fs from 'node:fs';
const [, , path, out, popName] = process.argv;
const OPEN = { whatsapp: async (p) => p.locator('#top [data-hero-text] :is(a,button):has-text("WhatsApp us")').first().click(), fmp: async (p) => p.locator('header :is(a,button):has-text("Find My Part")').first().click(), menu: async (p) => p.locator('header [aria-label*="enu"]').first().click(), offline: async (p, c) => c.setOffline(true), product: async (p) => { await p.waitForTimeout(1500); await p.locator('main :is(article, [class*="card"]) :is(a,button)').first().click(); }, wechat: async (p) => p.locator('#top [data-hero-text] :is(a,button):has-text("WeChat us")').first().click() };
const DEV = { laptop: { viewport: { width: 1440, height: 900 } }, tab: devices['iPad (gen 7)'], phone: devices['iPhone 13'] };
const b = await chromium.launch(); const res = {};
for (const [n, d] of Object.entries(DEV)) {
  const c = await b.newContext({ ...d }); await c.addInitScript(() => { ['se-tour2','se-booted','se-lang-asked','se-shot-ok','se-cookie','se-rot-seen'].forEach(k => { localStorage.setItem(k, '1'); sessionStorage.setItem(k,'1'); }); localStorage.setItem('se-prefs', JSON.stringify({ consent: { memory: true, signal: true, booster: true, at: 1 } })); });
  const p = await c.newPage(); await p.goto('http://localhost:3100' + path, { waitUntil: 'networkidle' }); await p.waitForTimeout(2500);
  if (popName) { await OPEN[popName](p, c); await p.waitForTimeout(1500); } else {
  const H = await p.evaluate(() => document.documentElement.scrollHeight);
  for (let y = 0; y < H; y += 500) { await p.evaluate((y) => scrollTo(0, y), y); await p.waitForTimeout(120); }
  await p.evaluate(() => scrollTo(0, 0)); await p.waitForTimeout(800); }
  res[n] = await p.evaluate((pop) => {
    const cls = (e) => [...e.classList].filter((c) => /^[a-zA-Z_-][\w-]*$/.test(c) && !/^(on|active|open|in|show|vis|t\d|sc|more|is-|has-)/.test(c)).sort();
    const key = (e) => { const own = cls(e); if (own.length) return own.map((c) => '.' + c).join(''); const p = e.parentElement; const pc = p ? cls(p) : []; return pc.length ? pc.map((c) => '.' + c).join('') + ' > ' + e.tagName.toLowerCase() : null; };
    const out = {};
    const POP = '[role="dialog"], [aria-modal="true"], [class*="-veil"], .sn2, .sn2-dock, [class*="sheet"]';
    for (const e of document.querySelectorAll('body *')) {
      if (pop ? !e.closest(POP) : !!e.closest(POP + ', header')) continue;
      if (e.closest('#top [data-hero-text], [data-hero-scene], svg, canvas, iframe, script, style, noscript, input, textarea, select, [aria-hidden="true"]')) continue;
      if (![...e.childNodes].some((t) => t.nodeType === 3 && t.textContent.trim().length > 1)) continue;
      const r = e.getBoundingClientRect(); if (r.width < 2 || r.height < 2) continue;
      const cs = getComputedStyle(e); if (cs.visibility === 'hidden' || +cs.opacity === 0) continue;
      let z = e.currentCSSZoom ?? 1, sc = e.offsetWidth ? r.width / e.offsetWidth : 1;
      const k = key(e); if (!k) continue;
      const secEl = pop ? null : e.closest('section[id], main > [id], [data-sec]'); const sec = secEl && /^[a-z][\w-]*$/i.test(secEl.id) ? secEl.id : '';
      const kk = (sec ? '#' + sec + ' ' : '') + k;
      const btn = e.closest('a, button'); const bb = btn && (btn.matches(k.split(' > ')[0]) || btn === e) ? btn : null; const bs = bb ? getComputedStyle(bb) : null;
      const deco = bs && (bs.backgroundColor !== 'rgba(0, 0, 0, 0)' || parseFloat(bs.borderTopWidth) > 0 || bs.backgroundImage !== 'none');
      const o = (out[kk] ||= { fs: {}, odd: 0, n: 0, sec, k, txt: e.textContent.trim().slice(0, 30), lh: cs.lineHeight === 'normal' ? 0 : parseFloat(cs.lineHeight) / parseFloat(cs.fontSize), ls: parseFloat(cs.letterSpacing) || 0,
        btn: deco && bb === e ? { p: [bs.paddingTop, bs.paddingRight, bs.paddingBottom, bs.paddingLeft].map(parseFloat), h: Math.round(bb.getBoundingClientRect().height), r: parseFloat(bs.borderTopLeftRadius) || 0 } : null });
      o.n++; if (Math.abs(z - 1) > 0.01 || Math.abs(sc - 1) > 0.02) o.odd++;
      const f = parseFloat(cs.fontSize); o.fs[f] = (o.fs[f] || 0) + 1;
    }
    return out;
  }, !!popName);
  await c.close();
}
await b.close();
fs.writeFileSync(out, JSON.stringify(res));
const mode = (fs_) => +Object.entries(fs_).sort((a, b) => b[1] - a[1])[0][0];
const T = { tab: 0.8, phone: 0.75 }; let bad = { tab: 0, phone: 0 }, tot = 0, gen = [];
for (const [k, L] of Object.entries(res.laptop)) {
  if (L.odd || Object.keys(L.fs).length > 1) continue; const lf = mode(L.fs); let row = []; let any = false;
  for (const dv of ['tab', 'phone']) { const D = res[dv][k]; if (!D || D.odd) { row.push('-'); continue; } const df = mode(D.fs), want = Math.max(Math.min(lf, 11), lf * T[dv]), dev = df / want; if (Math.abs(dev - 1) > 0.06) { bad[dv]++; any = true; } row.push(df + '(' + want.toFixed(1) + ')'); }
  tot++; if (any && process.env.V) console.log(lf, row.join(' '), '|', L.sec, '|', k.slice(0, 70), '|', L.txt);
  gen.push({ sel: k, lf, lh: L.lh, ls: L.ls, btn: L.btn, txt: L.txt });
}
console.log('keys', tot, 'off-rule tab', bad.tab, 'phone', bad.phone);
fs.writeFileSync(out.replace('.json', '-gen.json'), JSON.stringify(gen));
