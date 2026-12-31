// R32 sweep: pages x upright tablet/phone x languages: page overflow, text cut off, text past the screen edge.
import { chromium, devices } from 'playwright'; import fs from 'node:fs';
const [, , out, pagesArg, langsArg] = process.argv;
const pages = pagesArg.split(','), langs = langsArg.split(',');
const b = await chromium.launch(); const res = [];
const DEV = { tab: devices['iPad (gen 7)'], phone: devices['iPhone 13'] };
async function one(pg, dv, lang) {
  const c = await b.newContext({ ...DEV[dv], deviceScaleFactor: 1 });
  await c.addInitScript((l) => { ['se-tour2','se-booted','se-lang-asked','se-shot-ok','se-cookie','se-rot-seen'].forEach(k => { localStorage.setItem(k, '1'); sessionStorage.setItem(k,'1'); }); localStorage.setItem('se-lang', l); localStorage.setItem('se-prefs', JSON.stringify({ consent: { memory: true, signal: true, booster: true, at: 1 } })); }, lang);
  const p = await c.newPage(); const errs = []; p.on('pageerror', (e) => errs.push(e.message.slice(0, 80)));
  try { await p.goto('http://localhost:3100' + pg, { waitUntil: 'networkidle', timeout: 45000 }); } catch { }
  await p.waitForTimeout(1200);
  const H = await p.evaluate(() => document.documentElement.scrollHeight);
  for (let y = 0; y < H; y += 700) { await p.evaluate((y) => scrollTo(0, y), y); await p.waitForTimeout(90); }
  await p.evaluate(() => scrollTo(0, 0)); await p.waitForTimeout(600);
  const r = await p.evaluate(() => {
    const vw = innerWidth, bad = [];
    const clipAnc = (e) => { for (let a = e.parentElement; a && a !== document.body; a = a.parentElement) { const s = getComputedStyle(a); if (/(hidden|auto|scroll|clip)/.test(s.overflowX)) return a; } return null; };
    for (const e of document.querySelectorAll('body *')) {
      if (e.closest('svg,canvas,script,style,[aria-hidden="true"],[hidden]')) continue;
      if (![...e.childNodes].some((t) => t.nodeType === 3 && t.textContent.trim().length > 1)) continue;
      const cs = getComputedStyle(e); if (cs.visibility === 'hidden' || cs.display === 'none' || +cs.opacity === 0) continue;
      const r = e.getBoundingClientRect(); if (r.width < 2 || r.height < 2) continue;
      const anc = clipAnc(e); const ar = anc ? anc.getBoundingClientRect() : { left: 0, right: vw };
      const txt = e.textContent.trim().replace(/\s+/g, ' ').slice(0, 28), who = (e.className && e.className.baseVal === undefined ? e.className.toString() : e.tagName).slice(0, 28);
      // 1) past the screen edge while not inside a clipping box (a real overflow)
      if (!anc && (r.right > vw + 1 || r.left < -1)) bad.push('EDGE ' + who + ' "' + txt + '"');
      // 2) text cut inside its own box (nowrap/overflow hidden without an ellipsis)
      if (/(hidden|clip)/.test(cs.overflowX) && cs.textOverflow !== 'ellipsis' && e.scrollWidth > e.clientWidth + 2 && e.clientWidth > 20) { const rg = document.createRange(); let lo = 1e9, hi = -1e9; for (const t of e.childNodes) if (t.nodeType === 3 && t.textContent.trim()) { rg.selectNodeContents(t); const q = rg.getBoundingClientRect(); lo = Math.min(lo, q.left); hi = Math.max(hi, q.right); } if (lo < r.left - 1 || hi > r.right + 1) bad.push('CUT ' + who + ' "' + txt + '"'); }
      // 3) a word spilling out of its box to the right (box visible, text wider)
      if (cs.overflowX === 'visible' && e.scrollWidth > e.clientWidth + 3 && e.clientWidth > 20 && cs.whiteSpace !== 'nowrap' && e.children.length === 0) bad.push('SPILL ' + who + ' "' + txt + '"');
    }
    return { docW: document.documentElement.scrollWidth, vw, bad: [...new Set(bad)] };
  });
  r.errs = errs; await c.close(); return r;
}
const jobs = []; for (const pg of pages) for (const dv of ['tab', 'phone']) for (const l of langs) jobs.push([pg, dv, l]);
let i = 0; async function worker() { while (i < jobs.length) { const [pg, dv, l] = jobs[i++]; const r = await one(pg, dv, l); res.push({ pg, dv, l, ...r }); } }
await Promise.all([worker(), worker(), worker()]);
await b.close(); fs.writeFileSync(out, JSON.stringify(res));
for (const r of res) if (r.docW > r.vw || r.bad.length || r.errs.length) console.log(r.pg, r.dv, r.l, 'docW', r.docW, r.bad.length, r.bad.slice(0, 4).join(' | '), r.errs.slice(0, 1).join(''));
console.log('runs', res.length, 'with issues', res.filter((r) => r.docW > r.vw || r.bad.length || r.errs.length).length);
