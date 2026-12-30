#!/usr/bin/env node
/** Every Shop piece of the Home films in one language, photographed from the running Shop. Same pieces as shoot.mjs + cut.mjs (en, ar), but
 *  found by their class and their translated label, so it works for all languages.
 *  cd site && (server on :3100) node scripts/film/shoot-lang.mjs fr   →  public/assets/film/fr/p-*.webp   (about 50 s)
 *  ONLY=cards refreshes just the product cards, compare and cart; the device, filter and search rows of the live Shop now have another
 *  shape than the film's layout, so the film keeps its own for those. */
import fs from 'node:fs'; import { execFileSync } from 'node:child_process'; import { createRequire } from 'node:module';
const require = createRequire(import.meta.url); let pw; try { pw = require('playwright'); } catch { pw = require('/opt/node22/lib/node_modules/playwright'); }
const lang = process.argv[2], out = `public/assets/film/${lang}`, tmp = fs.mkdtempSync('/tmp/film-'); fs.mkdirSync(out, { recursive: true });
const b = await pw.chromium.launch();
const open = async (w, h, d) => { const c = await b.newContext({ viewport: { width: w, height: h }, deviceScaleFactor: d }); await c.route('**/rest/v1/rpc/**', (r) => r.fulfill({ status: 200, body: '{}' }));
  await c.addInitScript((l) => { ['se-tour2', 'se-booted', 'se-lang-asked', 'se-shot-ok', 'se-cookie', 'se-rot-seen', 'se-pt:/', 'se-pt:/shop'].forEach((k) => { localStorage.setItem(k, '1'); sessionStorage.setItem(k, '1'); }); localStorage.setItem('se-lang', l); localStorage.setItem('se-prefs', JSON.stringify({ consent: { memory: true, signal: true, booster: true, at: 1 } })); }, lang); return c.newPage(); };
const save = (n) => { for (const [k, v] of [['', 100], ['-m', 55], ['-s', 30]]) execFileSync('convert', [`${tmp}/${n}.png`, '-filter', 'Lanczos', '-resize', v + '%', '-quality', '86', `${out}/p-${n}${k}.webp`]); };
const shot = async (n, loc) => { await loc.screenshot({ path: `${tmp}/${n}.png`, animations: 'disabled' }); save(n); };
const HIDE = { content: '.mdt-dock,.se-fab,.askb,[class*="toast"],.sam-launch,.se-launch,.lvl,.mb-bar,.sm-fab{display:none!important}.pc-qv,.pc-quick{display:none!important}' };
const phone = async () => {
  const p = await open(430, 932, 3); await p.goto('http://localhost:3100/shop'); await p.waitForTimeout(3500); await p.addStyleTag(HIDE);
  if (process.env.ONLY !== 'cards') { const inp = p.locator('.shop-hd .ss input'); await inp.click(); await inp.pressSequentially('iPhone 14', { delay: 40 }); await p.waitForTimeout(1500);
  const rows = p.locator('.ss button:has(img), .ss a:has(img), .ss [role="option"]'); for (let i = 0; i < 4; i++) await shot('row' + i, rows.nth(i));
  await p.addStyleTag({ content: '.shop-hd .ss input{color:transparent!important;-webkit-text-fill-color:transparent!important;caret-color:transparent!important}' });
  await shot('field', inp.locator('xpath=ancestor::*[self::form or contains(@class,"ss-")][1]')); }
  await p.goto('http://localhost:3100/shop?q=iphone+14+screen'); await p.waitForTimeout(3800); await p.addStyleTag(HIDE);
  const T = (s) => p.evaluate((x) => window.seI18n.t(x), s), pc = p.locator('.shop-grid .pc'); await pc.first().scrollIntoViewIfNeeded(); await p.waitForTimeout(1000);
  for (let i = 0; i < 3; i++) { await pc.nth(i).scrollIntoViewIfNeeded(); await p.waitForTimeout(400); await shot('card' + i, pc.nth(i)); }
  for (const i of [0, 1]) { await pc.nth(i).scrollIntoViewIfNeeded(); await pc.nth(i).locator('button').nth(2).click({ position: { x: 14, y: 14 } }); await p.waitForTimeout(400); }
  await p.locator('button', { hasText: await T('Compare now') }).last().click({ timeout: 6000 }); await p.waitForTimeout(1300); await shot('cmp', p.locator('.cv .cv-grid')); await p.keyboard.press('Escape'); await p.waitForTimeout(400);
  await pc.nth(0).locator('.pc-add').click(); await p.waitForTimeout(800); await p.evaluate(() => window.dispatchEvent(new CustomEvent('se:open-cart'))); await p.waitForTimeout(500);
  if (!(await p.locator('.cd-full').count())) { await p.locator('header button:has(svg path[d*="M5 8h14"]), header button[aria-label*="' + (await T('Cart')) + '" i], header button[aria-label*="' + (await T('cart')) + '" i]').last().click({ timeout: 4000 }); }
  await p.waitForTimeout(1400); await p.addStyleTag({ content: '[data-film-foot]{background:#fff!important;padding:14px!important}' });
  const foot = await p.evaluateHandle(() => { const f = document.querySelector('.cd-full').parentElement; f.setAttribute('data-film-foot', ''); return f; }); await shot('foot', foot.asElement());
  const item = await p.evaluateHandle(() => { const plus = [...document.querySelectorAll('button')].filter((x) => x.offsetWidth && /^[+＋]$/.test(x.innerText.trim())).pop(); let e = plus; while (e && e.offsetWidth < 340) e = e.parentElement; return e; }); await shot('item', item.asElement());
};
const pad = async () => {
  const p = await open(780, 1120, 1.6); await p.goto('http://localhost:3100/shop'); await p.waitForTimeout(4200); await p.addStyleTag(HIDE); const T = (s) => p.evaluate((x) => window.seI18n.t(x), s);
  await p.locator('button', { hasText: await T('Add a device') }).first().click(); await p.waitForTimeout(1300); await p.keyboard.type('iPhone 15'); await p.waitForTimeout(1300); await p.mouse.move(4, 1100);
  const it = p.locator('.dvx-i:visible'); await shot('dev1o', it.nth(1)); await it.nth(1).click(); await p.waitForTimeout(900); await p.mouse.move(4, 1100); await p.waitForTimeout(300); for (let i = 0; i < 4; i++) await shot('dev' + i, it.nth(i));
  await p.goto('http://localhost:3100/shop?q=screen'); await p.waitForTimeout(4200); await p.addStyleTag(HIDE); await p.locator('.lbr-b.f').first().click(); await p.waitForTimeout(1700);
  const clip = async (n) => { await p.mouse.move(4, 1100); await p.waitForTimeout(900); const r = await p.evaluate(() => { const q = document.querySelector('.fwn-body').getBoundingClientRect(), s = document.querySelector('.fwn-range').closest('.fwn-sec').getBoundingClientRect(); return { l: q.left, r: q.right, t: s.top, sl: s.left, sr: s.right }; }); if (process.env.DBG) console.log(n, JSON.stringify(r)); const o = { x: r.sl + (r.sr - r.sl - 500) / 2, y: r.t + 2, width: 500, height: 514 }; await p.screenshot({ path: `${tmp}/${n}.png`, clip: o, animations: 'disabled' }); save(n); };
  await clip('cz0'); await p.locator('.fwn-body button', { hasText: /150.400/ }).first().click(); await clip('cz1'); await p.locator('.fwn-brand').first().click(); await clip('cz2');
};
const r = await Promise.allSettled(process.env.ONLY === 'cards' ? [phone()] : [phone(), pad()]); r.forEach((x) => x.reason && console.log(lang, 'FAIL', String(x.reason).slice(0, 300))); await b.close();
console.log(lang, fs.readdirSync(out).filter((f) => !/-[sm]\.webp$/.test(f)).length + '/19 pieces');
