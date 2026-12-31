#!/usr/bin/env node
/** Real pieces of the Shop for the Home films: photographed from the running Shop at phone size, 3x sharp.
 *  cd site && (server on :3100) node scripts/film/shoot.mjs [en|ar]   →  public/assets/film/<lang>/p-*.webp */
import fs from 'node:fs'; import { execFileSync } from 'node:child_process'; import { createRequire } from 'node:module';
const require = createRequire(import.meta.url); let pw; try { pw = require('playwright'); } catch { pw = require('/opt/node22/lib/node_modules/playwright'); }
const lang = process.argv[2] || 'en', out = `public/assets/film/${lang}`, tmp = fs.mkdtempSync('/tmp/film-'); fs.mkdirSync(out, { recursive: true });
const b = await pw.chromium.launch(), c = await b.newContext({ viewport: { width: 430, height: 932 }, deviceScaleFactor: 3 });
await c.route('**/rest/v1/rpc/**', (r) => r.fulfill({ status: 200, body: '{}' }));
await c.addInitScript((l) => { ['se-tour2', 'se-booted', 'se-lang-asked', 'se-shot-ok', 'se-cookie', 'se-rot-seen', 'se-pt:/', 'se-pt:/shop'].forEach((k) => { localStorage.setItem(k, '1'); sessionStorage.setItem(k, '1'); }); localStorage.setItem('se-lang', l); localStorage.setItem('se-prefs', JSON.stringify({ consent: { memory: true, signal: true, booster: true, at: 1 } })); }, lang);
const p = await c.newPage(); const save = (n) => { execFileSync('convert', [`${tmp}/${n}.png`, '-quality', '86', `${out}/p-${n}.webp`]); console.log(n, execFileSync('identify', ['-format', '%wx%h', `${out}/p-${n}.webp`]).toString()); };
const shot = async (n, loc) => { await loc.screenshot({ path: `${tmp}/${n}.png`, animations: 'disabled' }); save(n); };
await p.goto('http://localhost:3100/shop'); await p.waitForTimeout(3500);
const HIDE = { content: '.mdt-dock{display:none!important}.pc-qv,.pc-quick{display:none!important}' }; await p.addStyleTag(HIDE);
await p.addStyleTag({ content: '.se-fab,.askb,[class*="toast"],.sam-launch,.se-launch,.lvl,.mb-bar,.sm-fab{display:none!important}' });
const inp = p.locator('.shop-hd .ss input'); await inp.click(); await inp.pressSequentially('iPhone 14', { delay: 40 }); await p.waitForTimeout(1500);
const rows = p.locator('.ss button:has(img), .ss a:has(img), .ss [role="option"]'); console.log('rows', await rows.count());
for (let i = 0; i < 4; i++) await shot('row' + i, rows.nth(i));
await p.addStyleTag({ content: '.shop-hd .ss input{color:transparent!important;-webkit-text-fill-color:transparent!important;caret-color:transparent!important}' });
await shot('field', inp.locator('xpath=ancestor::*[self::form or contains(@class,"ss-")][1]'));
await p.goto('http://localhost:3100/shop?q=iphone+14+screen'); await p.waitForTimeout(4000); await p.addStyleTag(HIDE);
const pc = p.locator('.shop-grid .pc'); await pc.first().scrollIntoViewIfNeeded(); await p.waitForTimeout(1200);
for (let i = 0; i < 3; i++) { await pc.nth(i).scrollIntoViewIfNeeded(); await p.waitForTimeout(500); await shot('card' + i, pc.nth(i)); }
for (const i of [0, 1]) { await pc.nth(i).scrollIntoViewIfNeeded(); await pc.nth(i).locator('button').nth(2).click({ position: { x: 14, y: 14 } }); await p.waitForTimeout(500); }
await p.screenshot({ path: `${tmp}/v-cmp.png` });
await p.locator('button', { hasText: lang === 'ar' ? /قارن/ : /compare now/i }).last().click({ timeout: 6000 }); await p.waitForTimeout(1500); await p.screenshot({ path: `${tmp}/v-compare.png` });
console.log(await p.evaluate(() => [...document.querySelectorAll('[role=dialog]')].filter((e) => e.offsetWidth).map((e) => e.className + ' > ' + [...e.children].map((k) => k.className).join(' , ')).join(' | ')));
await shot('cmp', p.locator('.cv .cv-grid')); await p.keyboard.press('Escape'); await p.waitForTimeout(500);
await pc.nth(0).locator('.pc-add').click(); await p.waitForTimeout(900);
await p.evaluate(() => { const n = [...document.querySelectorAll('header button')].find((x) => /cart|سلة/i.test(x.getAttribute('aria-label') || '') && x.offsetWidth); n && n.click(); }); await p.waitForTimeout(1500); await p.screenshot({ path: `${tmp}/v-cart.png` });
await p.addStyleTag({ content: '[data-film-foot]{background:#fff!important;padding:14px!important}' });
const foot = await p.evaluateHandle(() => { const f = document.querySelector('.cd-full').parentElement; f.setAttribute('data-film-foot', ''); return f; }); await shot('foot', foot.asElement());
const item = await p.evaluateHandle(() => { const plus = [...document.querySelectorAll('button')].filter((x) => x.offsetWidth && /^[+＋]$/.test(x.innerText.trim())).pop(); let e = plus; while (e && e.offsetWidth < 340) e = e.parentElement; return e; }); await shot('item', item.asElement());
await b.close(); console.log(tmp);
// two smaller sizes of every piece (small screens would otherwise shrink a big picture roughly)
for (const d of [out, 'public/assets/film/parts']) for (const f of fs.readdirSync(d).filter((x) => (d.endsWith('parts') || x.startsWith('p-')) && /[^-][^sm]?\.webp$/.test(x) && !/-[sm]\.webp$/.test(x))) for (const [k, v] of [['-s', 30], ['-m', 55]]) execFileSync('convert', [`${d}/${f}`, '-filter', 'Lanczos', '-resize', v + '%', '-quality', '90', `${d}/${f.replace('.webp', k + '.webp')}`]);
