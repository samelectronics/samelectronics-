'use client';
// One branded paper for everything a customer makes here (order, quotation, repair booking, shipping request, trade
// application, complaint, list, comparison, chat history). It is drawn on a canvas, so it looks the same on every
// phone, in every language and with the site's own fonts, then it is saved as a real PDF file or sent to the printer.
import { data } from '@/lib/catalog';
import { T } from '@/components/site/ui';
import qrcode from 'qrcode-generator';

export type Row = { cells: string[]; sub?: string };
export type Sum = [label: string, value: string, kind?: 'tot' | 'off'];
export type Turn = { me: boolean; who: string; at: string; t: string };
export type Paper = {
  /** what it is, in the visitor's language: "Order request", "Repair booking" */
  doc: string; no: string; at?: number;
  /** label / value pairs; a long value takes the full width */
  facts?: [string, string][];
  /** one heading, then label / value lines (specs, answers) */
  table?: { head: string[]; rows: Row[]; /** share of the width per column */ w?: number[] };
  sums?: Sum[]; blocks?: { h: string; b: string }[]; turns?: { h: string; facts: [string, string][]; list: Turn[] }[];
  notes?: string[]; /** page on this site the QR opens */ qr?: string; qrText?: string;
};

const W = 794, H = 1123, M = 48, K = 2.3, BOT = H - 62;
const Y = '#F7C032', G9 = '#26282B', G7 = '#3D3E3F', MUT = '#5C6066', LINE = '#E1E4E7', SOFT = '#F3F4F6';
const HEAD = '"Space Grotesk", "IBM Plex Sans Arabic", "Noto Sans Arabic", "Segoe UI", Arial, sans-serif', BODY = 'Inter, "IBM Plex Sans Arabic", "Noto Sans Arabic", "Segoe UI", Arial, sans-serif', MONO = '"JetBrains Mono", Menlo, Consolas, monospace';
const LTR = (s: string) => '\u2066' + s + '\u2069';
/** numbers, phones, links and codes keep their order inside a right-to-left page */
const num = (s: string) => (/^[\x20-\x7E·×–−…]*$/.test(s) && /[\d@/+]/.test(s) ? LTR(s) : s);

/** a label written in capitals on a form reads calmer on paper */
const calm = (s: string) => (s.length > 3 && s === s.toUpperCase() && /[A-Z]/.test(s) ? s[0] + s.slice(1).toLowerCase() : s);

const pic = (src: string) => new Promise<HTMLImageElement | null>((r) => { const i = new Image(); i.onload = () => r(i); i.onerror = () => r(null); i.src = src; });

async function draw(p: Paper): Promise<HTMLCanvasElement[]> {
  const rtl = document.documentElement.dir === 'rtl', c = data()?.contact;
  const [logo] = await Promise.all([pic('/assets/se-logo-320.webp'), ...['700 20px "Space Grotesk"', '600 12px Inter', '400 12px Inter', '600 12px "JetBrains Mono"'].map((f) => document.fonts?.load(f).catch(() => null))]);
  const pages: HTMLCanvasElement[] = []; let g!: CanvasRenderingContext2D, y = 0;
  // x is always measured from the reading side, so the same drawing works right to left
  const X = (x: number) => (rtl ? W - x : x);
  const box = (x: number, yy: number, w: number, h: number, fill: string | CanvasGradient, r = 0) => { g.fillStyle = fill; g.beginPath(); g.roundRect(rtl ? W - x - w : x, yy, w, h, r); g.fill(); };
  const put = (s: string, x: number, yy: number, font: string, col: string, end = false) => { g.font = font; g.fillStyle = col; g.direction = rtl ? 'rtl' : 'ltr'; g.textAlign = end ? 'end' : 'start'; g.textBaseline = 'alphabetic'; g.fillText(num(s), X(x), yy); };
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
    const cv = document.createElement('canvas'); cv.width = Math.round(W * K); cv.height = Math.round(H * K); g = cv.getContext('2d')!; g.scale(K, K); g.fillStyle = '#fff'; g.fillRect(0, 0, W, H); pages.push(cv);
    const first = pages.length === 1, h = first ? 132 : 58, gr = g.createLinearGradient(0, 0, W, h * 1.6);
    gr.addColorStop(0, '#46484B'); gr.addColorStop(0.5, G9); gr.addColorStop(1, '#1A1B1D'); g.fillStyle = gr; g.fillRect(0, 0, W, h); g.fillStyle = Y; g.fillRect(0, h, W, 5);
    const z = first ? 72 : 34, ly = (h - z) / 2; if (logo) g.drawImage(logo, rtl ? W - M - z : M, ly, z, z);
    const tx = M + z + (first ? 18 : 12);
    put('SAM ELECTRONICS', tx, first ? 64 : 35, `700 ${first ? 23 : 15}px ${HEAD}`, '#fff');
    if (first) { put('QUALITY · WARRANTY · PRICE', tx, 84, `600 9.5px ${MONO}`, Y); }
    put(p.doc, W - M, first ? 64 : 29, fit(p.doc, 700, HEAD, first ? 25 : 14, 330), '#fff', true);
    put(p.no, W - M, first ? 86 : 44, `600 ${first ? 14 : 10.5}px ${MONO}`, Y, true);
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
  if (p.facts) { facts([[T('Date'), day + ' · Dubai'], ...p.facts.filter((f) => f[1])]); y += 12; }

  if (p.table) {
    const { head, rows } = p.table, w0 = W - M * 2, w = (p.table.w || head.map(() => 1 / head.length)).map((s) => s * w0), at = (n: number) => M + w.slice(0, n).reduce((a, b) => a + b, 0), last = p.sums ? 2 : 99;
    const top = () => { box(M, y, w0, 32, G9, 9); head.forEach((s, n) => put(s, n >= last ? at(n + 1) - 12 : at(n) + 12, y + 21, `600 11px ${BODY}`, '#fff', n >= last)); y += 32; };
    need(90); top();
    rows.forEach((r) => {
      const cl = r.cells.map((s, n) => wrap(s, `${n === (p.sums ? 1 : 0) || n === head.length - 1 ? 600 : 500} 12.5px ${BODY}`, w[n] - 22)), sub = r.sub ? wrap(r.sub, `400 10.5px ${BODY}`, w[p.sums ? 1 : 0] - 22) : [];
      const h = Math.max(...cl.map((l, n) => l.length * 17 + (n === (p.sums ? 1 : 0) ? sub.length * 14 : 0))) + 19; if (need(h)) top();
      cl.forEach((l, n) => { const e = n >= last, b = n === (p.sums ? 1 : 0) || n === head.length - 1; l.forEach((s, m) => put(s, e ? at(n + 1) - 12 : at(n) + 12, y + 22 + m * 17, `${b ? 600 : 500} 12.5px ${BODY}`, G9, e)); if (n === (p.sums ? 1 : 0)) sub.forEach((s, m) => put(s, at(n) + 12, y + 20 + l.length * 17 + m * 14, `400 10.5px ${BODY}`, MUT)); });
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
  const qs = 92, sumH = p.sums ? p.sums.reduce((a, s) => a + (s[2] === 'tot' ? 54 : 25), 0) : 0, foot = Math.max(sumH, p.qr ? qs + 8 : 0);
  if (foot) {
    need(foot + 10 + (nh ? nh + 8 : 0)); const y0 = y;
    if (p.sums) { let yy = y0; const x = W - M - 290; p.sums.forEach(([k, v, kind]) => {
      if (kind === 'tot') { const gy = g.createLinearGradient(0, yy, 0, yy + 46); gy.addColorStop(0, '#FFD053'); gy.addColorStop(1, '#F2B924'); box(x, yy + 4, 290, 46, gy, 11); put(k, x + 16, yy + 33, `700 14px ${HEAD}`, G9); put(v, x + 274, yy + 34, `700 19px ${HEAD}`, G9, true); yy += 54; }
      else { put(k, x + 16, yy + 16, `500 12.5px ${BODY}`, MUT); put(v, x + 274, yy + 16, `600 12.5px ${BODY}`, G9, true); yy += 25; } }); }
    if (p.qr) {
      const q = qrcode(0, 'M'); q.addData(location.origin + p.qr); q.make(); const n = q.getModuleCount(), s = (qs - 12) / n; box(M, y0, qs, qs, SOFT, 10); g.fillStyle = G9;
      const qx = (rtl ? W - M - qs : M) + 6; for (let a = 0; a < n; a++) for (let b = 0; b < n; b++) if (q.isDark(a, b)) g.fillRect(qx + b * s, y0 + 6 + a * s, s + 0.15, s + 0.15);
      wrap(p.qrText || T('Scan to follow it on our website.'), `500 11.5px ${BODY}`, p.sums ? 210 : 420).forEach((t, i) => put(t, M + qs + 14, y0 + 34 + i * 17, `500 11.5px ${BODY}`, G7)); put(p.no, M + qs + 14, y0 + 78, `600 11.5px ${MONO}`, G9);
    }
    y = y0 + foot + 18;
  }
  if (nt.length) { const h = nh; need(h); box(M, y, W - M * 2, h, SOFT, 10); box(M, y + 9, 3, h - 18, Y, 2); nt.forEach((s, i) => put(s, M + 16, y + 21 + i * 16, `400 11px ${BODY}`, MUT)); y += h; }

  const mail = c?.email || 'samelectronics.uae@gmail.com', tel = (c as { mobile?: string } | undefined)?.mobile || '+971 50 342 0015';
  pages.forEach((cv, i) => { g = cv.getContext('2d')!; box(M, H - 46, W - M * 2, 1, LINE); put(T('Al Murar, Deira, Dubai, UAE'), M, H - 26, `500 10px ${BODY}`, MUT); g.font = `500 10px ${BODY}`; g.fillStyle = MUT; g.direction = 'ltr'; g.textAlign = 'center'; g.fillText(tel + '  ·  ' + mail, W / 2, H - 26); put(location.host + '  ·  ' + (i + 1) + ' / ' + pages.length, W - M, H - 26, `500 10px ${BODY}`, MUT, true); });
  return pages;
}

const jpg = (c: HTMLCanvasElement) => new Promise<Uint8Array>((r) => c.toBlob(async (b) => r(new Uint8Array(await b!.arrayBuffer())), 'image/jpeg', 0.93));
/** the smallest correct PDF: one full-page picture per page */
export async function paperPdf(p: Paper): Promise<Blob> {
  const cv = await draw(p), im = await Promise.all(cv.map(jpg)), enc = new TextEncoder(), parts: Uint8Array[] = [], off: number[] = []; let n = 0;
  const w = (x: string | Uint8Array) => { const b = typeof x === 'string' ? enc.encode(x) : x; parts.push(b); n += b.length; }, obj = (i: number, s: string) => { off[i] = n; w(i + ' 0 obj\n' + s); };
  const hex = (s: string) => '<FEFF' + [...s].flatMap((ch) => (ch.codePointAt(0)! > 65535 ? [ch.charCodeAt(0), ch.charCodeAt(1)] : [ch.charCodeAt(0)])).map((v) => v.toString(16).padStart(4, '0')).join('').toUpperCase() + '>';
  w('%PDF-1.4\n%'); w(new Uint8Array([226, 227, 207, 211, 10])); obj(1, '<</Type/Catalog/Pages 2 0 R/ViewerPreferences<</DisplayDocTitle true>>>>\nendobj\n'); obj(2, `<</Type/Pages/Count ${im.length}/Kids[${im.map((_, i) => 4 + i * 3 + ' 0 R').join(' ')}]>>\nendobj\n`); obj(3, `<</Title${hex(p.doc + ' ' + p.no)}/Author(Sam Electronics)>>\nendobj\n`);
  im.forEach((b, i) => { const a = 4 + i * 3, s = 'q 595.28 0 0 841.89 0 0 cm /I Do Q'; obj(a, `<</Type/Page/Parent 2 0 R/MediaBox[0 0 595.28 841.89]/Resources<</XObject<</I ${a + 2} 0 R>>>>/Contents ${a + 1} 0 R>>\nendobj\n`); obj(a + 1, `<</Length ${s.length}>>stream\n${s}\nendstream\nendobj\n`); obj(a + 2, `<</Type/XObject/Subtype/Image/Width ${cv[i].width}/Height ${cv[i].height}/ColorSpace/DeviceRGB/BitsPerComponent 8/Filter/DCTDecode/Length ${b.length}>>stream\n`); w(b); w('\nendstream\nendobj\n'); });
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
