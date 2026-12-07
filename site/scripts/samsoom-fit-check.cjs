#!/usr/bin/env node
/**
 * Owner rule (6 Dec): Samsoom in a circle frame is as large as possible but never touches the frame.
 * Measures every circular frame that holds Samsoom ([data-sam-talk]) on the Home page, in the launcher and in the open chat:
 *   fill      = Samsoom's drawn height / frame height        (must be >= 0.70, he must not look small)
 *   clearance = gap between his drawn pixels and the circle edge, share of the frame (must be >= 0.04)
 * Run: NODE_PATH=$(npm root -g) node scripts/samsoom-fit-check.cjs [http://localhost:3200]
 */
const { chromium } = require('playwright');
const base = process.argv[2] || 'http://localhost:3200';
(async () => {
  const b = await chromium.launch(); const p = await (await b.newContext({ viewport: { width: 1440, height: 900 } })).newPage();
  await p.goto(base + '/', { waitUntil: 'domcontentloaded' }); await p.waitForTimeout(5000);
  try { await p.getByText('English').first().click({ timeout: 4000 }); } catch {}
  await p.waitForTimeout(3000); try { await p.getByText('Skip', { exact: true }).first().click({ timeout: 3000 }); } catch {}
  for (let i = 0; i < 6 && await p.locator('.st-veil').count(); i++) { await p.keyboard.press('Escape'); await p.waitForTimeout(500); }
  await p.getByText('Deny all').first().click({ timeout: 3000 }).catch(() => {});
  // pixel method: photograph each frame with and without Samsoom; the pixels that differ ARE his drawn extent
  const measure = async () => {
    await p.addStyleTag({ content: '*,*::before,*::after{animation:none!important;transition:none!important}' }); await p.waitForTimeout(300); // freeze him in his rest pose so the numbers do not depend on an emote
    const n = await p.evaluate(() => { let i = 0; document.querySelectorAll('[data-sam-talk]').forEach((s) => { let f = s.parentElement; while (f && !(getComputedStyle(f).borderRadius.includes('50%'))) f = f.parentElement; if (f && f.getBoundingClientRect().width >= 24) { f.setAttribute('data-sfit', String(i++)); } }); return i; });
    const out = [];
    for (let i = 0; i < n; i++) {
      const fr = p.locator(`[data-sfit="${i}"]`);
      const withS = (await fr.screenshot()).toString('base64');
      await p.evaluate((i) => document.querySelectorAll(`[data-sfit="${i}"] [data-sam-talk]`).forEach((e) => { e.style.visibility = 'hidden'; }), i);
      const without = (await fr.screenshot()).toString('base64');
      await p.evaluate((i) => document.querySelectorAll(`[data-sfit="${i}"] [data-sam-talk]`).forEach((e) => { e.style.visibility = ''; }), i);
      const r = await p.evaluate(async ([a, b]) => {
        const load = (d) => new Promise((res) => { const im = new Image(); im.onload = () => res(im); im.src = 'data:image/png;base64,' + d; });
        const [A, B] = await Promise.all([load(a), load(b)]); const W = A.width, H = A.height;
        const px = (im) => { const c = document.createElement('canvas'); c.width = W; c.height = H; const x = c.getContext('2d'); x.drawImage(im, 0, 0); return x.getImageData(0, 0, W, H).data; };
        const da = px(A), db = px(B); const R = W / 2; let minY = H, maxY = 0, maxD = 0, n = 0;
        for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) { const k = (y * W + x) * 4; if (Math.abs(da[k] - db[k]) + Math.abs(da[k + 1] - db[k + 1]) + Math.abs(da[k + 2] - db[k + 2]) > 90) { n++; const d = Math.hypot(x - R, y - H / 2); if (d > R) continue; /* outside the circle is not part of the frame */ if (y < minY) minY = y; if (y > maxY) maxY = y; if (d > maxD) maxD = d; } }
        return n ? { fill: +((maxY - minY) / H).toFixed(2), clearance: +((R - maxD) / W).toFixed(3), w: W } : null;
      }, [withS, without]);
      if (r) out.push({ frame: Math.round(r.w / (await p.evaluate(() => devicePixelRatio))), fill: r.fill, clearance: r.clearance });
    }
    await p.evaluate(() => document.querySelectorAll('[data-sfit]').forEach((e) => e.removeAttribute('data-sfit')));
    return out;
  };
  const rows = [...await measure()];
  await p.locator('[aria-label="Ask Samsoom"]').first().click(); await p.waitForTimeout(2000);
  rows.push(...await measure());
  let bad = 0;
  for (const r of rows) { const ok = r.fill >= 0.7 && r.clearance >= 0.04; if (!ok) bad++; console.log((ok ? 'OK   ' : 'FAIL ') + JSON.stringify(r)); }
  await b.close(); process.exit(bad ? 1 : 0);
})();
