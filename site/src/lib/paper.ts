'use client';
// One branded paper for everything a customer makes here (order, quotation, repair booking, shipping request, trade
// application, complaint, list, comparison, chat history). It is drawn on a canvas, so it looks the same on every
// phone, in every language and with the site's own fonts, then it is saved as a real PDF file or sent to the printer.
import { data } from '@/lib/catalog';
import { T } from '@/components/site/ui';
import qrcode from 'qrcode-generator';

/** `pic`: the product picture · `grade`: [grade code, name], drawn in the shop's own tag colour · `info`: maker, colour, warranty */
export type Row = { cells: string[]; sub?: string; pic?: string; grade?: [string, string]; info?: string };
export type Icon = keyof typeof IC;
export type Sum = [label: string, value: string, kind?: 'tot' | 'off'];
export type Turn = { me: boolean; who: string; at: string; t: string };
export type Paper = {
  /** what it is, in the visitor's language: "Order request", "Repair booking" */
  doc: string; no: string; at?: number;
  /** label / value pairs; a long value takes the full width */
  facts?: [string, string][];
  /** who / where / how, side by side; the first line is the name */
  parties?: { icon: Icon; h: string; lines: string[] }[];
  /** where it stands: every step, and the one it is at now */
  stage?: { on: number; steps: [Icon, string][] };
  /** the device or part it is about */
  hero?: { pic: string; h: string; t: string; d?: string };
  /** what happens next, in numbered steps */
  next?: { h: string; steps: [Icon, string, string][] };
  /** one heading, then label / value lines (specs, answers) */
  table?: { head: string[]; rows: Row[]; /** share of the width per column */ w?: number[] };
  sums?: Sum[]; blocks?: { h: string; b: string }[]; turns?: { h: string; facts: [string, string][]; list: Turn[] }[];
  notes?: string[]; /** page on this site the QR opens */ qr?: string; qrText?: string;
};

/** the site's own line icons, on a 24 grid */
const IC = {
  user: 'M12 12a4 4 0 1 0 0-8 4 4 0 0 0 0 8zM4.5 20.5c.6-4 3.6-6 7.5-6s6.9 2 7.5 6',
  van: 'M2.5 6.5h11v10h-11zM13.5 10h4l3.5 3.5v3h-7.5M7 19.2a1.9 1.9 0 1 0 0-3.8 1.9 1.9 0 0 0 0 3.8zM17 19.2a1.9 1.9 0 1 0 0-3.8 1.9 1.9 0 0 0 0 3.8z',
  shop: 'M4 10v10h16V10M2.5 9.5 5 4h14l2.5 5.5a3 3 0 0 1-4.75 1.5 3.5 3.5 0 0 1-4.75 0 3.5 3.5 0 0 1-4.75 0A3 3 0 0 1 2.5 9.5zM10 20v-5h4v5',
  globe: 'M12 21a9 9 0 1 0 0-18 9 9 0 0 0 0 18zM3 12h18M12 3c3 3 3.5 6 3.5 9s-.5 6-3.5 9c-3-3-3.5-6-3.5-9s.5-6 3.5-9z',
  doc: 'M6 3h8l4 4v14H6zM14 3v4h4M9 12h6M9 16h6', check: 'M5 12.5l4.5 4.5L19 7.5', shield: 'M12 3l7.5 3v5.5c0 4.7-3.2 7.7-7.5 9.5-4.3-1.8-7.5-4.8-7.5-9.5V6zM8.8 12l2.3 2.3 4.2-4.3',
  cash: 'M2.5 6.5h19v11h-19zM12 14.8a2.8 2.8 0 1 0 0-5.6 2.8 2.8 0 0 0 0 5.6zM5.5 9.5v5M18.5 9.5v5', chat: 'M4 5h16v11h-8l-4.5 4v-4H4zM8 10.5h8', box: 'M12 3l8.5 4.5v9L12 21l-8.5-4.5v-9zM3.5 7.5 12 12l8.5-4.5M12 12v9',
  tool: 'M14.5 6.5a4.5 4.5 0 0 1 5.8-1.3l-3 3 .5 2 2 .5 3-3a4.5 4.5 0 0 1-6 5.5L9 21l-3.5-3.5 7.5-7.8a4.5 4.5 0 0 1 1.5-3.2z', phone: 'M7.5 2.5h9a1.5 1.5 0 0 1 1.5 1.5v16a1.5 1.5 0 0 1-1.5 1.5h-9A1.5 1.5 0 0 1 6 20V4a1.5 1.5 0 0 1 1.5-1.5zM11 18.5h2', clock: 'M12 21a9 9 0 1 0 0-18 9 9 0 0 0 0 18zM12 7v5.5l3.5 2',
} as const;

/** Code 128 B: the number of the document as a barcode any shop scanner reads */
const C128 = '212222222122222221121223121322131222122213122312132212221213221312231212112232122132122231113222123122123221223211221132221231213212223112312131311222321122321221312212322112322211212123212321232121111323131123131321112313132113132311211313231113231311112133112331132131113123113321133121313121211331231131213113213311213131311123311321331121312113312311332111314111221411431111111224111422121124121421141122141221112214112412122114122411142112142211241211221114413111241112134111111242121142121241114212124112124211411212421112421211212141214121412121111143111341131141114113114311411113411311113141114131311141411131211412211214211232'.match(/.{6}/g)!;
const code128 = (s: string) => { const v = [...s].map((c) => c.charCodeAt(0) - 32), sum = v.reduce((a, x, i) => a + x * (i + 1), 104) % 103; return [104, ...v, sum].map((x) => C128[x]).join('') + '2331112'; };

const W = 794, H = 1123, M = 48, K = 2.3, BOT = H - 62;
const Y = '#F7C032', G9 = '#26282B', G7 = '#3D3E3F', MUT = '#5C6066', LINE = '#E1E4E7', SOFT = '#F3F4F6';
const HEAD = '"Space Grotesk", "IBM Plex Sans Arabic", "Noto Sans Arabic", "Segoe UI", Arial, sans-serif', BODY = 'Inter, "IBM Plex Sans Arabic", "Noto Sans Arabic", "Segoe UI", Arial, sans-serif', MONO = '"JetBrains Mono", Menlo, Consolas, monospace';
const LTR = (s: string) => '\u2066' + s + '\u2069';
/** numbers, phones, links and codes keep their order inside a right-to-left page */
const num = (s: string) => (/^[\x20-\x7E·×–−…]*$/.test(s) && /[\d@/+]/.test(s) ? LTR(s) : s);

/** a label written in capitals on a form reads calmer on paper */
const calm = (s: string) => (s.length > 3 && s === s.toUpperCase() && /[A-Z]/.test(s) ? s[0] + s.slice(1).toLowerCase() : s);

const pic = (src: string) => new Promise<HTMLImageElement | null>((r) => { const i = new Image(); i.onload = () => r(i); i.onerror = () => r(null); i.src = src; });

type Words = [x: number, y: number, px: number, s: string, w: number][];
/** the colour the shop gives a grade tag, read from the shop itself, so paper and screen always match */
function gradeInk(code: string): [string, string] {
  const e = document.createElement('span'); e.className = 'tq q-' + code; e.style.cssText = 'position:fixed;left:-999px'; e.textContent = 'A'; document.body.appendChild(e);
  const c = getComputedStyle(e), clear = /^rgba\(0, 0, 0, 0\)$|transparent/.test(c.backgroundColor), bg = clear ? (c.backgroundImage.match(/rgba?\([^)]+\)/) || [G7])[0] : c.backgroundColor, ink = c.color; e.remove(); return [bg, ink];
}

async function draw(p: Paper, words: Words[] = []): Promise<HTMLCanvasElement[]> {
  const rtl = document.documentElement.dir === 'rtl', c = data()?.contact;
  const [logo] = await Promise.all([pic('/assets/se-logo-320.webp'), ...['700 20px "Space Grotesk"', '600 12px Inter', '400 12px Inter', '600 12px "JetBrains Mono"'].map((f) => document.fonts?.load(f).catch(() => null))]);
  const pics = new Map<string, HTMLImageElement | null>(); await Promise.all([...new Set([p.hero?.pic, ...(p.table?.rows || []).map((x) => x.pic)].filter(Boolean) as string[])].map(async (u) => { pics.set(u, await pic(u)); }));
  // the studio pictures have air around them: on paper the product itself fills the tile
  const crop = new Map<string, [number, number, number, number]>(); pics.forEach((i, u) => { if (!i) return; const n = 96, c2 = document.createElement('canvas'); c2.width = c2.height = n; const x2 = c2.getContext('2d', { willReadFrequently: true })!; x2.drawImage(i, 0, 0, n, n); const d = x2.getImageData(0, 0, n, n).data; let a = n, b = n, e = 0, f = 0; for (let k = 0; k < n * n; k++) if (d[k * 4 + 3] > 90) { const q = k % n, w = (k / n) | 0; if (q < a) a = q; if (q > e) e = q; if (w < b) b = w; if (w > f) f = w; } const sx = i.naturalWidth / n, sy = i.naturalHeight / n; crop.set(u, e > a ? [a * sx, b * sy, (e - a + 1) * sx, (f - b + 1) * sy] : [0, 0, i.naturalWidth, i.naturalHeight]); });
  const inks = new Map<string, [string, string]>(); p.table?.rows.forEach((x) => { if (x.grade && !inks.has(x.grade[0])) inks.set(x.grade[0], gradeInk(x.grade[0])); });
  const pages: HTMLCanvasElement[] = []; let g!: CanvasRenderingContext2D, y = 0;
  // x is always measured from the reading side, so the same drawing works right to left
  const X = (x: number) => (rtl ? W - x : x);
  const box = (x: number, yy: number, w: number, h: number, fill: string | CanvasGradient, r = 0) => { g.fillStyle = fill; g.beginPath(); g.roundRect(rtl ? W - x - w : x, yy, w, h, r); g.fill(); };
  const put = (s: string, x: number, yy: number, font: string, col: string, end = false) => { g.font = font; g.fillStyle = col; g.direction = rtl ? 'rtl' : 'ltr'; g.textAlign = end ? 'end' : 'start'; g.textBaseline = 'alphabetic'; g.fillText(num(s), X(x), yy);
    if (/^[\x20-\x7E·×–−…’]+$/.test(s)) { const w = g.measureText(s).width, l = X(x) - (end !== rtl ? w : 0); words[pages.length - 1]?.push([l, yy, +(font.match(/([\d.]+)px/) || [0, 12])[1], s, w]); } };
  const icon = (k: Icon, x: number, yy: number, z: number, col: string, wt = 1.8) => { g.save(); g.translate(rtl ? W - x - z : x, yy); g.scale(z / 24, z / 24); g.strokeStyle = col; g.lineWidth = wt; g.lineCap = g.lineJoin = 'round'; g.stroke(new Path2D(IC[k])); g.restore(); };
  /** a picture inside a soft tile, never stretched */
  const tile = (u: string, x: number, yy: number, z: number) => { const gr = g.createLinearGradient(0, yy, 0, yy + z); gr.addColorStop(0, '#FFFFFF'); gr.addColorStop(1, '#E9ECEF'); box(x, yy, z, z, gr, 10); g.strokeStyle = LINE; g.lineWidth = 1; g.beginPath(); g.roundRect(rtl ? W - x - z : x, yy, z, z, 10); g.stroke();
    const i = pics.get(u); if (!i) { icon('box', x + z * 0.28, yy + z * 0.28, z * 0.44, MUT, 1.5); return; } const [cx, cy, iw, ih] = crop.get(u)!, k = Math.min((z - 12) / iw, (z - 12) / ih), w = iw * k, h = ih * k; g.save(); g.beginPath(); g.roundRect(rtl ? W - x - z : x, yy, z, z, 10); g.clip(); g.imageSmoothingQuality = 'high'; g.drawImage(i, cx, cy, iw, ih, (rtl ? W - x - z : x) + (z - w) / 2, yy + (z - h) / 2, w, h); g.restore(); };
  const wrap = (s: string, font: string, w: number): string[] => {
    g.font = font; const out: string[] = [];
    for (const para of String(s ?? '').split('\n')) {
      let line = '';
      for (const word of para.split(/(?<=\s)/)) {
        if (g.measureText(line + word.trimEnd()).width <= w) { line += word; continue; }
        if (line) { out.push(line.trimEnd()); line = ''; }
        if (g.measureText(word.trimEnd()).width <= w) { line = word; continue; }
        for (const ch of word) { if (g.measureText(line + ch).width > w) { out.push(line); line = ''; } line += ch; }
      }
      out.push(line.trimEnd());
    }
    return out;
  };
  const fit = (s: string, wt: number, fam: string, px: number, w: number) => { let z = px; do g.font = `${wt} ${z}px ${fam}`; while (g.measureText(s).width > w && --z > 9); return `${wt} ${z}px ${fam}`; };
  const day = new Date(p.at || Date.now()).toLocaleString('en-GB', { day: '2-digit', month: 'short', year: 'numeric', hour: '2-digit', minute: '2-digit', timeZone: 'Asia/Dubai' });
  const page = () => {
    const cv = document.createElement('canvas'); cv.width = Math.round(W * K); cv.height = Math.round(H * K); g = cv.getContext('2d')!; g.scale(K, K); g.fillStyle = '#fff'; g.fillRect(0, 0, W, H); pages.push(cv); words.push([]);
    const first = pages.length === 1, h = first ? 132 : 58, gr = g.createLinearGradient(0, 0, W, h * 1.6);
    gr.addColorStop(0, '#46484B'); gr.addColorStop(0.5, G9); gr.addColorStop(1, '#1A1B1D'); g.fillStyle = gr; g.fillRect(0, 0, W, h); g.fillStyle = Y; g.fillRect(0, h, W, 5);
    const z = first ? 72 : 34, ly = (h - z) / 2; if (logo) g.drawImage(logo, rtl ? W - M - z : M, ly, z, z);
    const tx = M + z + (first ? 18 : 12);
    put('SAM ELECTRONICS', tx, first ? 64 : 35, `700 ${first ? 23 : 15}px ${HEAD}`, '#fff');
    if (first) { put('QUALITY · WARRANTY · PRICE', tx, 84, `600 9.5px ${MONO}`, Y); }
    put(p.doc, W - M, first ? 64 : 29, fit(p.doc, 700, HEAD, first ? 25 : 14, 330), '#fff', true);
    put(p.no, W - M, first ? 86 : 44, `600 ${first ? 14 : 10.5}px ${MONO}`, Y, true); if (first && !p.facts) put(day + ' · Dubai', W - M, 106, `500 10.5px ${BODY}`, 'rgba(255,255,255,.75)', true);
    y = h + 5 + (first ? 30 : 26);
  };
  const need = (h: number) => { if (y + h > BOT) { page(); return true; } return false; };

  page();
  // facts: two or three calm columns; a long answer gets the whole width
  const facts = (list: [string, string][], x0 = M, w0 = W - M * 2) => {
    const cols = 3, gap = 14, cw = (w0 - gap * (cols - 1)) / cols; let i = 0;
    while (i < list.length) {
      const row: { k: string; l: string[]; w: number }[] = []; let used = 0;
      while (i < list.length && used < cols) {
        const [k, v] = list[i]; let span = 1; while (span < cols && wrap(v, `600 13px ${BODY}`, cw * span + gap * (span - 1) - 24).length > 2) span++;
        if (used + span > cols) break; row.push({ k, l: wrap(v, `600 13px ${BODY}`, cw * span + gap * (span - 1) - 24), w: span }); used += span; i++;
      }
      if (used < cols && row.length) { const e = row[row.length - 1]; e.w += cols - used; e.l = wrap(list[i - 1][1], `600 13px ${BODY}`, cw * e.w + gap * (e.w - 1) - 24); }
      const h = 36 + Math.max(...row.map((r) => r.l.length)) * 18; need(h + 10); let x = x0;
      row.forEach((r) => { const w = cw * r.w + gap * (r.w - 1); box(x, y, w, h, SOFT, 10); put(calm(r.k), x + 12, y + 19, `500 10.5px ${BODY}`, MUT); r.l.forEach((s, n) => put(s, x + 12, y + 38 + n * 18, `600 13px ${BODY}`, G9)); x += w + gap; });
      y += h + 10;
    }
  };
  // who it is for, where it goes, how it is paid: one card each, all the same height
  if (p.parties?.length) {
    const n = p.parties.length, gap = 12, cw = (W - M * 2 - gap * (n - 1)) / n;
    const cards = p.parties.map((c) => ({ ...c, l: c.lines.filter(Boolean).flatMap((s, i) => wrap(s, `${i ? 400 : 700} ${i ? 11.5 : 13.5}px ${i ? BODY : HEAD}`, cw - 28).map((t) => [t, i] as const)) })), h = 56 + Math.max(...cards.map((c) => c.l.length)) * 17 + 8; need(h);
    cards.forEach((c, i) => { const x = M + i * (cw + gap); box(x, y, cw, h, SOFT, 12); box(x + 14, y + 13, 26, 26, G9, 8); icon(c.icon, x + 19, y + 18, 16, Y, 2); put(c.h, x + 49, y + 30, `600 10.5px ${BODY}`, MUT); let yy = y + 60; c.l.forEach(([t, k]) => { put(t, x + 14, yy, `${k ? 400 : 700} ${k ? 11.5 : 13.5}px ${k ? BODY : HEAD}`, k ? G7 : G9); yy += 17; }); });
    y += h + 14;
  }
  if (p.stage) {
    const n = p.stage.steps.length, w0 = W - M * 2, cw = w0 / n, on = p.stage.on; need(84);
    p.stage.steps.forEach(([ic, t], i) => {
      const cx = M + cw * (i + 0.5), ok = i <= on; if (i) box(cx - cw + 22, y + 16, cw - 44, 3, i <= on ? Y : LINE, 2);
      if (ok) { const gy = g.createLinearGradient(0, y, 0, y + 34); gy.addColorStop(0, '#FFD053'); gy.addColorStop(1, '#F2B924'); box(cx - 17, y, 34, 34, gy, 11); } else box(cx - 17, y, 34, 34, SOFT, 11);
      icon(i < on ? 'check' : ic, cx - 9, y + 8, 18, ok ? G9 : MUT, 1.9);
      const f = `${i === on ? 700 : 500} 11px ${BODY}`; wrap(t, f, cw - 12).slice(0, 2).forEach((s, k) => { g.font = f; const tw = g.measureText(s).width; put(s, cx - tw / 2, y + 50 + k * 13, f, ok ? G9 : MUT); });
    }); y += 76;
  }
  if (p.hero) {
    const h = 116; need(h); const gr = g.createLinearGradient(0, y, W, y + h); gr.addColorStop(0, '#46484B'); gr.addColorStop(0.6, G9); gr.addColorStop(1, '#1A1B1D'); box(M, y, W - M * 2, h, gr, 14); tile(p.hero.pic, M + 12, y + 12, h - 24);
    const x = M + h + 6, w = W - M * 2 - h - 24; put(p.hero.h, x, y + 34, `600 11px ${BODY}`, Y); const f = fit(p.hero.t, 700, HEAD, 21, w); put(p.hero.t, x, y + 62, f, '#fff'); if (p.hero.d) wrap(p.hero.d, `500 12.5px ${BODY}`, w).slice(0, 2).forEach((s, i) => put(s, x, y + 84 + i * 16, `500 12.5px ${BODY}`, 'rgba(255,255,255,.82)'));
    y += h + 14;
  }

  if (p.facts) { facts([[T('Date'), day + ' · Dubai'], ...p.facts.filter((f) => f[1])]); y += 12; }

  if (p.table) {
    const { head, rows } = p.table, w0 = W - M * 2, w = (p.table.w || head.map(() => 1 / head.length)).map((s) => s * w0), at = (n: number) => M + w.slice(0, n).reduce((a, b) => a + b, 0), last = p.sums ? 2 : 99;
    const top = () => { box(M, y, w0, 32, G9, 9); head.forEach((s, n) => put(s, n >= last ? at(n + 1) - 12 : at(n) + 12, y + 21, `600 11px ${BODY}`, '#fff', n >= last)); y += 32; };
    need(90); top();
    const tc = head[0] === '#' ? 1 : 0, PIC = 62;
    rows.forEach((r) => {
      const px = r.pic === undefined ? 0 : PIC + 12, tw = w[tc] - 22 - px, cl = r.cells.map((s, n) => wrap(s, `${n === tc || n === head.length - 1 ? 600 : 500} ${n === tc && px ? 13.5 : 12.5}px ${n === tc && px ? HEAD : BODY}`, n === tc ? tw : w[n] - 22));
      const sf = px ? `500 10px ${MONO}` : `400 10.5px ${BODY}`, sub = r.sub ? wrap(r.sub, sf, tw) : [], chip = r.grade ? 21 : 0, cw0 = r.grade ? ((g.font = `700 9.5px ${HEAD}`), g.measureText(r.grade[1]).width + 24) : 0, inf = r.info ? wrap(r.info, `400 11px ${BODY}`, tw - cw0) : [];
      const h = Math.max(px ? PIC + 14 : 0, ...cl.map((l, n) => l.length * 17 + (n === tc ? sub.length * 14 + Math.max(inf.length * 15, chip) : 0) + 19)); if (need(h)) top();
      const top0 = px ? y + (h - (cl[tc].length * 17 + Math.max(chip, inf.length * 15) + sub.length * 14)) / 2 - 9 : y;
      if (px) tile(r.pic!, at(tc) + (tc ? 4 : 0), y + (h - PIC) / 2, PIC);
      cl.forEach((l, n) => { const e = n >= last, b = n === tc || n === head.length - 1, y0 = n === tc ? top0 + 22 : px ? y + h / 2 + 4 - (l.length - 1) * 8 : y + 22, f = `${b ? 600 : 500} ${n === tc && px ? 13.5 : 12.5}px ${n === tc && px ? HEAD : BODY}`; l.forEach((s, m) => put(s, e ? at(n + 1) - 12 : at(n) + 12 + (n === tc ? px : 0), y0 + m * 17, f, G9, e)); });
      let yy = top0 + 22 + cl[tc].length * 17; const tx = at(tc) + 12 + px;
      if (r.grade) { const [bg, ink] = inks.get(r.grade[0])!, f = `700 9.5px ${HEAD}`; g.font = f; const cw = g.measureText(r.grade[1]).width + 16; box(tx, yy - 11, cw, 16, bg, 5); put(r.grade[1], tx + 8, yy + 0.5, f, ink); }
      inf.forEach((s, i) => put(s, tx + cw0, yy + i * 15, `400 11px ${BODY}`, G7)); yy += Math.max(chip, inf.length * 15); sub.forEach((s) => { put(s, tx, yy - 1, sf, MUT); yy += 14; });
      y += h; box(M, y - 1, w0, 1, LINE);
    }); y += 20;
  }

  (p.blocks || []).filter((b) => b.b.trim()).forEach((b) => {
    need(70); put(b.h, M, y + 12, `700 14px ${HEAD}`, G9); y += 26;
    wrap(b.b, `400 12.5px ${BODY}`, W - M * 2).forEach((s) => { need(19); put(s, M, y + 12, `400 12.5px ${BODY}`, G7); y += 19; }); y += 16;
  });

  (p.turns || []).forEach((t, n) => {
    if (n) { need(150); y += 10; }
    put(t.h, M, y + 14, fit(t.h, 700, HEAD, 18, W - M * 2), G9); y += 30; facts(t.facts); y += 10;
    t.list.forEach((m) => {
      const bw = 520, lines = wrap(m.t, `400 12.5px ${BODY}`, bw - 32); let k = 0; need(66);
      while (k < lines.length) {
        const room = Math.max(1, Math.floor((BOT - y - 46) / 18)), part = lines.slice(k, k + room), h = part.length * 18 + 38, x = m.me ? W - M - bw : M;
        box(x, y, bw, h, m.me ? '#FCEBC0' : SOFT, 12); box(x, y + 12, 3, h - 24, m.me ? Y : G7, 2);
        put(m.who, x + 16, y + 20, `700 11.5px ${HEAD}`, G9); put(m.at, x + bw - 16, y + 20, `500 9.5px ${MONO}`, MUT, true);
        part.forEach((s, i) => put(s, x + 16, y + 39 + i * 18, `400 12.5px ${BODY}`, G9)); y += h + 9; k += part.length; if (k < lines.length) page();
      }
    }); y += 8;
  });

  // the total on one side, the QR on the other; the small note never travels to a page of its own
  const nt = (p.notes || []).filter(Boolean).flatMap((s) => wrap(s, `400 11px ${BODY}`, W - M * 2 - 30));
  const nh = nt.length ? nt.length * 16 + 20 : 0;
  const qs = 112, sumH = p.sums ? p.sums.reduce((a, s) => a + (s[2] === 'tot' ? 54 : 25), 0) : 0, foot = Math.max(sumH, p.qr ? qs + 8 : 0);
  if (foot) {
    need(foot + 10 + (nh ? nh + 8 : 0)); const y0 = y;
    if (p.sums) { let yy = y0; const x = W - M - 290; p.sums.forEach(([k, v, kind]) => {
      if (kind === 'tot') { const gy = g.createLinearGradient(0, yy, 0, yy + 46); gy.addColorStop(0, '#FFD053'); gy.addColorStop(1, '#F2B924'); box(x, yy + 4, 290, 46, gy, 11); put(k, x + 16, yy + 33, `700 14px ${HEAD}`, G9); put(v, x + 274, yy + 34, `700 19px ${HEAD}`, G9, true); yy += 54; }
      else { put(k, x + 16, yy + 16, `500 12.5px ${BODY}`, MUT); put(v, x + 274, yy + 16, `600 12.5px ${BODY}`, G9, true); yy += 25; } }); }
    if (p.qr) {
      const q = qrcode(0, 'M'); q.addData(location.origin + p.qr); q.make(); const n = q.getModuleCount(), s = (qs - 12) / n; box(M, y0, qs, qs, SOFT, 10); g.fillStyle = G9;
      const qx = (rtl ? W - M - qs : M) + 6; for (let a = 0; a < n; a++) for (let b = 0; b < n; b++) if (q.isDark(a, b)) g.fillRect(qx + b * s, y0 + 6 + a * s, s + 0.15, s + 0.15);
      wrap(p.qrText || T('Scan to follow it on our website.'), `500 11.5px ${BODY}`, p.sums ? 236 : 420).slice(0, 3).forEach((t, i) => put(t, M + qs + 14, y0 + 16 + i * 16, `500 11.5px ${BODY}`, G7));
      if (/^[\x20-\x7E]{3,24}$/.test(p.no)) { const bars = code128(p.no), un = [...bars].reduce((a, c) => a + +c, 0), bw = Math.min(236, un * 1.35), u = bw / un; let bx = rtl ? W - M - qs - 14 - bw : M + qs + 14; g.fillStyle = G9; [...bars].forEach((c, i) => { if (i % 2 === 0) g.fillRect(bx, y0 + 62, u * +c, 32); bx += u * +c; }); }
      put(p.no, M + qs + 14, y0 + 109, `600 11.5px ${MONO}`, G9);
    }
    y = y0 + foot + 18;
  }
  // the next steps are a help, never a reason for one more page
  if (p.next) {
    const n = p.next.steps.length, gap = 12, cw = (W - M * 2 - gap * (n - 1)) / n, st = p.next.steps.map(([ic, t, d]) => ({ ic, t: wrap(t, `700 12.5px ${HEAD}`, cw - 28), d: wrap(d, `400 11px ${BODY}`, cw - 28) })), h = 52 + Math.max(...st.map((x) => x.t.length * 16 + x.d.length * 15)) + 10;
    if (y + h + 26 + (nh ? nh + 14 : 0) <= BOT) {
    put(p.next.h, M, y + 12, `700 14px ${HEAD}`, G9); y += 26;
    st.forEach((x, i) => { const x0 = M + i * (cw + gap); box(x0, y, cw, h, SOFT, 12); box(x0 + 14, y + 13, 26, 26, G9, 8); icon(x.ic, x0 + 19, y + 18, 16, Y, 2); put('0' + (i + 1), x0 + cw - 14, y + 30, `600 11px ${MONO}`, MUT, true); let yy = y + 60; x.t.forEach((s) => { put(s, x0 + 14, yy, `700 12.5px ${HEAD}`, G9); yy += 16; }); x.d.forEach((s) => { put(s, x0 + 14, yy, `400 11px ${BODY}`, G7); yy += 15; }); });
    y += h + 14; }
  }
  if (nt.length) { const h = nh; need(h); box(M, y, W - M * 2, h, SOFT, 10); box(M, y + 9, 3, h - 18, Y, 2); nt.forEach((s, i) => put(s, M + 16, y + 21 + i * 16, `400 11px ${BODY}`, MUT)); y += h; }

  const mail = c?.email || 'samelectronics.uae@gmail.com', tel = (c as { mobile?: string } | undefined)?.mobile || '+971 50 342 0015';
  pages.forEach((cv, i) => { g = cv.getContext('2d')!; box(M, H - 46, W - M * 2, 1, LINE); put(T('Al Murar, Deira, Dubai, UAE'), M, H - 26, `500 10px ${BODY}`, MUT); g.font = `500 10px ${BODY}`; g.fillStyle = MUT; g.direction = 'ltr'; g.textAlign = 'center'; g.fillText(tel + '  ·  ' + mail, W / 2, H - 26); put(location.host + '  ·  ' + (i + 1) + ' / ' + pages.length, W - M, H - 26, `500 10px ${BODY}`, MUT, true); });
  return pages;
}

const jpg = (c: HTMLCanvasElement) => new Promise<Uint8Array>((r) => c.toBlob(async (b) => r(new Uint8Array(await b!.arrayBuffer())), 'image/jpeg', 0.93));
/** the smallest correct PDF: one full-page picture per page */
export async function paperPdf(p: Paper): Promise<Blob> {
  const words: Words[] = [], cv = await draw(p, words), im = await Promise.all(cv.map(jpg)), enc = new TextEncoder(), parts: Uint8Array[] = [], off: number[] = []; let n = 0;
  const w = (x: string | Uint8Array) => { const b = typeof x === 'string' ? enc.encode(x) : x; parts.push(b); n += b.length; }, obj = (i: number, s: string) => { off[i] = n; w(i + ' 0 obj\n' + s); };
  const hex = (s: string) => '<FEFF' + [...s].flatMap((ch) => (ch.codePointAt(0)! > 65535 ? [ch.charCodeAt(0), ch.charCodeAt(1)] : [ch.charCodeAt(0)])).map((v) => v.toString(16).padStart(4, '0')).join('').toUpperCase() + '>';
  w('%PDF-1.4\n%'); w(new Uint8Array([226, 227, 207, 211, 10])); obj(1, '<</Type/Catalog/Pages 2 0 R/ViewerPreferences<</DisplayDocTitle true>>>>\nendobj\n'); obj(2, `<</Type/Pages/Count ${im.length}/Kids[${im.map((_, i) => 5 + i * 3 + ' 0 R').join(' ')}]>>\nendobj\n`); obj(3, `<</Title${hex(p.doc + ' ' + p.no)}/Author(Sam Electronics)>>\nendobj\n`);
  // an invisible layer of real letters over the picture, so the numbers can be selected, copied and searched
  obj(4, '<</Type/Font/Subtype/Type1/BaseFont/Helvetica/Encoding/WinAnsiEncoding>>\nendobj\n'); const FW = document.createElement('canvas').getContext('2d')!; FW.font = '100px Helvetica, Arial, sans-serif';
  const PT = 595.28 / W, letters = (l: Words) => 'BT 3 Tr ' + l.map(([x, yy, px, t, tw]) => { const a = t.replace(/−/g, '-').replace(/–/g, '-').replace(/×/g, 'x').replace(/·/g, '|').replace(/…/g, '...').replace(/’/g, "'"); const nw = (FW.measureText(a).width / 100) * px || 1; return `/F ${(px * PT).toFixed(2)} Tf ${((tw / nw) * 100).toFixed(1)} Tz 1 0 0 1 ${(x * PT).toFixed(2)} ${(841.89 - yy * PT).toFixed(2)} Tm (${a.replace(/[\\()]/g, '\\$&')}) Tj`; }).join('\n') + ' ET';
  im.forEach((b, i) => { const a = 5 + i * 3, s = 'q 595.28 0 0 841.89 0 0 cm /I Do Q\n' + letters(words[i] || []); obj(a, `<</Type/Page/Parent 2 0 R/MediaBox[0 0 595.28 841.89]/Resources<</Font<</F 4 0 R>>/XObject<</I ${a + 2} 0 R>>>>/Contents ${a + 1} 0 R>>\nendobj\n`); obj(a + 1, `<</Length ${s.length}>>stream\n${s}\nendstream\nendobj\n`); obj(a + 2, `<</Type/XObject/Subtype/Image/Width ${cv[i].width}/Height ${cv[i].height}/ColorSpace/DeviceRGB/BitsPerComponent 8/Filter/DCTDecode/Length ${b.length}>>stream\n`); w(b); w('\nendstream\nendobj\n'); });
  const x = n; w(`xref\n0 ${off.length}\n0000000000 65535 f \n` + off.slice(1).map((o) => String(o).padStart(10, '0') + ' 00000 n \n').join('') + `trailer<</Size ${off.length}/Root 1 0 R/Info 3 0 R>>\nstartxref\n${x}\n%%EOF`);
  return new Blob(parts as BlobPart[], { type: 'application/pdf' });
}

export const paperName = (p: Paper) => 'Sam-Electronics-' + p.no.replace(/[^\w-]+/g, '-') + '.pdf';
export async function downloadPaper(p: Paper) {
  const u = URL.createObjectURL(await paperPdf(p)), a = document.createElement('a'); a.href = u; a.download = paperName(p); document.body.appendChild(a); a.click(); a.remove(); window.setTimeout(() => URL.revokeObjectURL(u), 60000);
}
/** prints from a hidden frame, so no pop-up blocker can stop it */
export async function printPaper(p: Paper) {
  const cv = await draw(p); document.getElementById('se-paper')?.remove();
  const f = document.createElement('iframe'); f.id = 'se-paper'; f.setAttribute('aria-hidden', 'true'); f.tabIndex = -1; f.style.cssText = 'position:fixed;width:794px;height:1123px;left:-9999px;top:0;border:0;visibility:hidden';
  f.onload = () => { const w = f.contentWindow; if (!w) return; Promise.all([...w.document.images].map((i) => i.decode().catch(() => null))).then(() => { w.focus(); w.print(); }); };
  f.srcdoc = `<!doctype html><title>${paperName(p).replace('.pdf', '')}</title><style>@page{size:A4;margin:0}body{margin:0}img{display:block;width:210mm;height:296.9mm;break-after:page}img:last-child{break-after:auto}</style>` + cv.map((c) => `<img src="${c.toDataURL('image/jpeg', 0.93)}">`).join(''); document.body.appendChild(f);
}
