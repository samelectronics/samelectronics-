#!/usr/bin/env node
/**
 * Urgent 1 · renders THE product pose (pose.html: carton behind, product in front, both 20° right) for every screen box
 * pairing in public/se-shots.js and for every other part on its white carton, into public/assets/pose/<id>-<240|480|960>.webp
 *   cd site && node scripts/productshot/render-pose.mjs [--only id,id] [--shot id]
 */
import fs from 'node:fs';
import path from 'node:path';
import { execFileSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';
import { createRequire } from 'node:module';
const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../..');
const require = createRequire(import.meta.url);
let pw; try { pw = require('playwright'); } catch { pw = require('/opt/node22/lib/node_modules/playwright'); }
const args = Object.fromEntries(process.argv.slice(2).reduce((a, x, i, all) => (x.startsWith('--') && a.push([x.slice(2), all[i + 1]]), a), []));
global.window = {}; require(path.join(ROOT, 'public/se-shots.js'));
const JOBS = {};
for (const [id, s] of Object.entries(window.SE_SHOTS.shots)) JOBS[id] = { item: 'scr', box: s.box, lcd: s.lcd, label: s.label || '' };
for (const it of ['bat', 'bcv', 'flx', 'cam', 'sml', 'aud', 'frm', 'board', 'glass', 'pen', 'screws', 'tools']) JOBS['part-' + it] = { item: it, box: 'white', lcd: 'plain', label: '' };
// R22 #44: a back cover per brand (pose.html ?brand=), on the white carton and on its own
for (const br of ['apple', 'samsung', 'xiaomi', 'redmi', 'poco', 'huawei', 'honor', 'oppo', 'oneplus', 'vivo', 'tecno', 'infinix', 'realme', 'nokia', 'google']) { JOBS['part-bcv-' + br] = { item: 'bcv', box: 'white', lcd: 'plain', label: '', brand: br }; JOBS['solo-bcv-' + br] = { item: 'bcv', box: 'white', lcd: 'plain', label: '', nobox: '1', brand: br }; for (const v of ['back', 'tilt']) JOBS['solo-bcv-' + br + '-' + v] = { item: 'bcv', box: 'white', lcd: 'plain', label: '', nobox: '1', brand: br, view: v };
  JOBS['part-cam-' + br] = { item: 'cam', box: 'white', lcd: 'plain', label: '', brand: br }; JOBS['solo-cam-' + br] = { item: 'cam', box: 'white', lcd: 'plain', label: '', nobox: '1', brand: br }; for (const v of ['back', 'tilt']) JOBS['solo-cam-' + br + '-' + v] = { item: 'cam', box: 'white', lcd: 'plain', label: '', nobox: '1', brand: br, view: v }; }
// R24 #12: a battery per brand too (its own label colour and logo), on the carton, on its own, and from behind / tilted
for (const br of ['apple', 'samsung', 'xiaomi', 'redmi', 'poco', 'huawei', 'honor', 'oppo', 'oneplus', 'vivo', 'tecno', 'infinix', 'realme', 'nokia', 'google']) {
  JOBS['part-bat-' + br] = { item: 'bat', box: 'white', lcd: 'plain', label: '', brand: br }; JOBS['solo-bat-' + br] = { item: 'bat', box: 'white', lcd: 'plain', label: '', nobox: '1', brand: br };
  for (const v of ['back', 'tilt']) JOBS['solo-bat-' + br + '-' + v] = { item: 'bat', box: 'white', lcd: 'plain', label: '', nobox: '1', brand: br, view: v }; }
// R24 #12: each brand's back cover is the real back of its newest phone (the representative Home and the Shop show), on the
// carton and on its own. The ids come from the same automatic "latest model" picker (ModelPhoto.tsx), written out by
// scripts/productshot/latest.json (node scripts/productshot/latest.mjs).
{ const LAT = JSON.parse(fs.readFileSync(path.join(ROOT, 'scripts/productshot/latest.json'), 'utf8'));
  for (const [br, d] of Object.entries(LAT)) if (d.phone) { JOBS['part-bcv-' + br] = { item: 'bcv', box: 'white', lcd: 'plain', label: '', brand: br, photo: d.phone }; JOBS['solo-bcv-' + br] = { item: 'bcv', box: 'white', lcd: 'plain', label: '', nobox: '1', brand: br, photo: d.phone };
    // R28: the tilted and the inside views are the same real cover (they used the old generic model with a coil)
    for (const v of ['back', 'tilt']) JOBS['solo-bcv-' + br + '-' + v] = { item: 'bcv', box: 'white', lcd: 'plain', label: '', nobox: '1', brand: br, photo: d.phone, view: v }; } }
// R24: a screen per brand, the real display of its newest phone (fronts.py), on its own and tilted, for the product gallery
for (const br of ['apple', 'samsung', 'xiaomi', 'redmi', 'poco', 'huawei', 'honor', 'oppo', 'oneplus', 'vivo', 'tecno', 'infinix', 'realme', 'nokia', 'google']) {
  JOBS['solo-scr-' + br] = { item: 'scr', box: 'white', lcd: 'plain', label: '', nobox: '1', brand: br }; JOBS['solo-scr-' + br + '-tilt'] = { item: 'scr', box: 'white', lcd: 'plain', label: '', nobox: '1', brand: br, view: 'tilt' }; JOBS['solo-scr-' + br + '-back'] = { item: 'scr', box: 'white', lcd: 'plain', label: '', nobox: '1', brand: br, view: 'back' }; /* R27: each brand's screen from behind */ }
JOBS['rep-crack'] = { item: 'crack', box: 'white', lcd: 'plain', label: '', notools: '1' };
JOBS['rep-fixed'] = { item: 'fixed', box: 'white', lcd: 'plain', label: '', notools: '1' };
JOBS['rep-open'] = { item: 'open', box: 'white', lcd: 'plain', label: '', notools: '1' };
// owner (27 Oct): the box lineups (every box of a range behind the screen, ~70% of each showing), for the iPad banners and the Showcase
JOBS['line-or'] = { item: 'line', boxes: 'bbk-sp,huawei-sp,xiaomi-sp,svc-yellow,apple-sp,samsung-sp', box: 'samsung-sp', lcd: 'plain', label: '', aspect: '2' }; // every Original (Service Pack) box we carry
JOBS['line-all'] = { item: 'line', boxes: 'zy,gx,xiaomi-sp,huawei-sp,apple-sp,samsung-sp', box: 'samsung-sp', lcd: 'plain', label: '', aspect: '2' };
// owner (27 Oct): every part on its own, no carton (solo-<kind>), same stage and size
for (const it of ['scr', 'bat', 'bcv', 'flx', 'cam', 'sml', 'aud', 'frm', 'board', 'glass', 'pen', 'screws']) JOBS['solo-' + it] = { item: it, box: 'white', lcd: 'plain', label: '', nobox: '1' };
// owner (CC 49): three more angles of every part on its own: <id>-back / -side / -tilt (same stage), for the product gallery
for (const it of ['scr', 'bat', 'bcv', 'flx', 'cam', 'sml', 'aud', 'frm', 'board', 'glass', 'pen', 'screws']) for (const v of ['back', 'side', 'tilt']) JOBS['solo-' + it + '-' + v] = { item: it, box: 'white', lcd: 'plain', label: '', nobox: '1', view: v };
// R25 #3 (owner: "a dedicated ultra-real render per sub-part, with its own carton title; family pictures are that family's small
// parts placed together; only screen, back cover and camera differ per brand"): sub-<pid> on its carton, subsolo-<pid> on its own,
// and per brand only for the back covers (p04 p05 p06) and the rear camera (p10)
{ const SUBS = { p01: ['scr', 'Full Display Screen'], p02: ['scr', 'Screen with Frame', { lcd: 'frame' }], p28: ['sml', 'Touch Glass'], p27: ['glass', 'Tempered Glass'], p30: ['glass', 'Screen Protector'],
    p03: ['bat', 'Battery'], p07: ['flx', 'Charging Flex'], p08: ['sml', 'Charging Plate'], p09: ['sml', 'Charging Connector'],
    p04: ['bcv', 'Back Cover'], p05: ['bcv', 'Back Cover + Lens'], p06: ['bcv', 'Back Cover + Chassis'], p29: ['screws', 'Screw Set'], p26: ['pen', 'Stylus Pen'],
    p10: ['cam', 'Rear Camera', { nofront: '1' }], p11: ['sml', 'Front Camera'], p12: ['sml', 'Front Camera + Mic'], p13: ['sml', 'Camera Lens'], p14: ['sml', 'Lens with Frame'],
    p15: ['sml', 'Earpiece Speaker'], p16: ['sml', 'Buzzer & Speaker'], p17: ['sml', 'Earphone'], p18: ['sml', 'Microphone'], p21: ['sml', 'Sensor & Earphone'],
    p19: ['sml', 'SIM Tray'], p20: ['sml', 'SIM Reader'], p22: ['sml', 'Fingerprint Reader'], p23: ['sml', 'Volume Flex'], p24: ['sml', 'Power + Volume Flex'], p25: ['sml', 'LCD Bridge Flex'] };
  const LAT = JSON.parse(fs.readFileSync(path.join(ROOT, 'scripts/productshot/latest.json'), 'utf8'));
  for (const [pid, [item, title, extra]] of Object.entries(SUBS)) {
    const base = { item, box: 'white', lcd: 'plain', label: '', sub: pid, title, ...(extra || {}) };
    JOBS['sub-' + pid] = base; JOBS['subsolo-' + pid] = { ...base, nobox: '1' };
    if (/^p0[456]$|^p10$/.test(pid)) for (const br of ['apple', 'samsung', 'xiaomi', 'redmi', 'poco', 'huawei', 'honor', 'oppo', 'oneplus', 'vivo', 'tecno', 'infinix', 'realme', 'nokia', 'google']) {
      const bj = { ...base, brand: br, ...(item === 'bcv' && LAT[br] && LAT[br].phone ? { photo: LAT[br].phone } : {}) };
      JOBS['sub-' + pid + '-' + br] = bj; if (pid !== 'p04') JOBS['subsolo-' + pid + '-' + br] = { ...bj, nobox: '1' }; } }
  JOBS['part-power'] = { item: 'sml', box: 'white', lcd: 'plain', label: '', sub: 'powKit', title: 'Power & Charging' };
  // R27: Display, Housing and Accessories families: all their parts together
  JOBS['part-disp'] = { item: 'sml', box: 'white', lcd: 'plain', label: '', sub: 'dispKit', title: 'Display' }; JOBS['part-hous'] = { item: 'sml', box: 'white', lcd: 'plain', label: '', sub: 'housKit', title: 'Housing' }; JOBS['part-acc'] = { item: 'sml', box: 'white', lcd: 'plain', label: '', sub: 'accKit', title: 'Accessories' };
  // R28 (owner: "back covers all fake"): a back cover without a brand (the general carton, its sub-parts, the solo views) is
  // drawn by the same real-cover path, shaped on the newest Galaxy and printed with no brand mark
  for (const id of Object.keys(JOBS)) { const j = JOBS[id]; if (j.item === 'bcv' && !j.brand && !j.photo && LAT.samsung && LAT.samsung.phone) j.photo = LAT.samsung.phone; }
  for (const id of Object.keys(JOBS)) { if (/^(part|solo)-aud(-|$)/.test(id)) JOBS[id].sub = 'audKit'; if (/^(part|solo)-sml(-|$)/.test(id)) JOBS[id].sub = 'smlKit'; } }
// R42: the family pictures: pairs (face and back, one size) and service trays, all in one slot
{ const T = (id, item, sub, title, extra) => { JOBS[id] = { item, box: 'white', lcd: 'plain', label: '', sub, title, ...(extra || {}) }; };
  T('sub-p27', 'sml', 'tgKit', 'Tempered Glass'); T('sub-p30', 'sml', 'spKit', 'Screen Protector'); T('part-disp', 'scr', 'pair', 'Display'); T('part-aud', 'aud', 'audKit', 'Audio Parts'); T('part-acc', 'sml', 'accKit', 'Accessories'); T('part-sml', 'sml', 'smlKit', 'Small Parts'); T('part-flx', 'flx', 'flxKit', 'Flex & Small Parts'); T('part-tools', 'tools', 'toolKit', 'Repair Tools');
  for (const id of Object.keys(JOBS)) { if (/^part-bat(-|$)/.test(id)) JOBS[id] = { ...JOBS[id], sub: 'pair', title: 'Battery' }; if (/^part-cam(-|$)/.test(id)) JOBS[id] = { ...JOBS[id], sub: 'camKit', title: 'Camera', nofront: '1' }; }
  T('part-power', 'bat', 'pair', 'Power & Charging');
  for (const id of Object.keys(JOBS)) if (/^solo-glass(-|$)/.test(id)) JOBS[id] = { ...JOBS[id], item: 'sml', sub: 'tgOne' }; } // R43: the glass alone here too
// R53 (owner: "older phones"): every phone we sell a cover for shows ITS OWN cover: cover-<model> on its carton, chassis-<model> with the
// middle frame, solo-cover-<model> on its own
{ const CV = JSON.parse(fs.readFileSync(path.join(ROOT, 'scripts/productshot/covers/cams.json'), 'utf8'));
  for (const id of Object.keys(CV)) { const j = { item: 'bcv', box: 'white', lcd: 'plain', label: '', brand: id.split('-')[0], photo: id, cover: id }; JOBS['cover-' + id] = { ...j, sub: 'p04', title: 'Back Cover' }; JOBS['chassis-' + id] = { ...j, sub: 'p06', title: 'Back Cover + Chassis' }; JOBS['solo-cover-' + id] = { ...j, nobox: '1' }; } }
// owner (27 Oct): an Arabic set, the carton peeking out on the RIGHT (rendered, so its print stays readable): <id>-ar-<w>.webp
for (const id of Object.keys(JOBS).filter((k) => !k.startsWith('solo-') && !k.startsWith('subsolo-'))) JOBS[id + '-ar'] = { ...JOBS[id], ar: '1' };
// owner (28 Oct): the repair film, 48 frames of one continuous 3D repair (crack → open → swap → close → boot); no text, no Arabic twin
const FILM_N = 48; for (let i = 0; i < FILM_N; i++) JOBS['film-' + String(i).padStart(2, '0')] = { item: 'film', box: 'white', lcd: 'plain', label: '', notools: '1' /* owner R18 #21: the tools looked fake */, f: (i / (FILM_N - 1)).toFixed(4) };
for (const t of ['drv', 'spud', 'cup']) JOBS['tool-' + t] = { item: 'fixed', box: 'white', lcd: 'plain', label: '', nobox: '1', toolshot: t, aspect: t === 'cup' ? '1' : '0.55' }; // R19: real tools for Samsoom to hold
JOBS['bench-phone'] = { item: 'fixed', box: 'white', lcd: 'plain', label: '', nobox: '1', front: '1', aspect: '0.5' }; // owner (15 Nov): the real phone in the Bench Test rig
const only = args.only ? args.only.split(',') : args.shot ? [args.shot] : args.match ? Object.keys(JOBS).filter((k) => new RegExp(args.match).test(k)) : Object.keys(JOBS); // --match <regex>: every job whose id matches
if (args.list) { console.log(only.join('\n')); process.exit(0); } // --list 1: print the job ids and stop
const OUT = path.join(ROOT, 'public/assets/pose'), PNG = path.join(OUT, '.png'); fs.mkdirSync(PNG, { recursive: true });
const b = await pw.chromium.launch({ args: ['--use-gl=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'] });
const p = await b.newPage({ viewport: { width: 2500, height: 2500 } });
await p.route('http://shot.local/**', (r) => {
  const u = new URL(r.request().url()).pathname;
  const file = u.startsWith('/three/') ? path.join(ROOT, 'node_modules', u) : u.startsWith('/assets/') ? path.join(ROOT, 'public', u) : path.join(ROOT, 'scripts/productshot', u);
  if (!fs.existsSync(file)) return r.fulfill({ status: 404, body: '' });
  r.fulfill({ status: 200, body: fs.readFileSync(file), headers: { 'content-type': file.endsWith('.js') ? 'application/javascript' : file.endsWith('.jpg') ? 'image/jpeg' : file.endsWith('.json') ? 'application/json' : file.endsWith('.svg') ? 'image/svg+xml' : file.endsWith('.png') ? 'image/png' : 'text/html' } });
});
p.on('pageerror', (e) => console.error('page error', e.message));
for (const id of only) {
  const j = JOBS[id]; if (!j) { console.error('no job', id); continue; }
  await p.goto('http://shot.local/pose.html?' + new URLSearchParams({ ...j, ...(args.glb ? { ink: '1' } : {}), ...(args.extra ? Object.fromEntries(args.extra.split(',').map((kv) => kv.split('='))) : {}), w: args.w || '2400' }));
  await p.waitForFunction(() => window.__done, null, { timeout: 300000 });
  // --glb <dir>: the same 3D models leave as files for the path tracer (studio.py, the renderer of the cartons)
  if (args.glb) { fs.mkdirSync(args.glb, { recursive: true });
    const r = await p.evaluate(async () => { const { GLTFExporter } = await import('three/addons/exporters/GLTFExporter.js'); const s = window.__scene, c = window.__cam; s.updateMatrixWorld(true); c.updateMatrixWorld(true);
      const drop = []; s.traverse((o) => { const m = o.material && (Array.isArray(o.material) ? o.material[0] : o.material); if (o.isLight || (m && m.isShadowMaterial) || (o.isSprite) || (m && m.name === 'SHEEN')) drop.push(o); }); s.traverse((o) => { [].concat(o.material || []).forEach((m) => { if (m.blending === 2) m.name = 'ADDGLASS'; }); if (o.isMesh && o.position.y === 0.002) drop.push(o); }); // painted contact shadows go: the studio casts real ones; added light = a clear pane
      drop.forEach((o) => o.parent && o.parent.remove(o));
      const buf = await new GLTFExporter().parseAsync(s, { binary: true, onlyVisible: true, maxTextureSize: 2048 }); let t = ''; const u = new Uint8Array(buf); for (let i = 0; i < u.length; i += 32768) t += String.fromCharCode.apply(null, u.subarray(i, i + 32768));
      return { b: btoa(t), cam: { m: c.matrixWorld.toArray(), fov: c.fov, aspect: c.aspect, view: c.view, zoom: c.zoom } }; });
    fs.writeFileSync(path.join(args.glb, id + '.glb'), Buffer.from(r.b, 'base64')); fs.writeFileSync(path.join(args.glb, id + '.json'), JSON.stringify(r.cam)); console.log('model', id); continue; }
  const png = path.join(PNG, id + '.png');
  await p.locator('canvas').screenshot({ path: png, omitBackground: true });
  if (args.shot) { console.log('preview', png); continue; }
  execFileSync('python3', ['-I', '-c', `
import sys
from PIL import Image
# owner (27 Oct): the frame is NOT cropped per item: the stage and camera are fixed, so every shot lines up with every other
sq=Image.open(sys.argv[1]).convert('RGBA')
for w in (240,480,960):
    # owner (26 Oct): crystal clear. Rendered at 2400px, so every size is a supersampled downscale, never an upscale
    r=sq.resize((w,round(w*sq.height/sq.width)),Image.LANCZOS)
    r.save(sys.argv[2]+'-%d.webp'%w,quality=90,method=6)
`, png, path.join(OUT, id)]);
  console.log('rendered', id);
}
await b.close();
