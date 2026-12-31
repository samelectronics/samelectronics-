// The customer's own copy of an order, a quotation from the cart, a tax invoice, a parts list and a repair booking, on
// the shared branded paper. Everything about a part (picture, grade, maker, colour, warranty, model numbers) is read
// from the catalogue by its code, so a document can never say something the shop does not.
import { T } from '@/components/site/ui';
import { hasModelPhoto, photoSrc } from '@/components/shop/ModelPhoto';
import { byId, data, ptitle, type Product } from '@/lib/catalog';
import type { Order } from '@/lib/backend';
import type { Icon, Paper, Row, Sum } from '@/lib/paper';

const money = (n: number) => (n < 0 ? '−' : '') + 'AED ' + Math.abs(Math.round((+n || 0) * 100) / 100).toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 });
const Q2G: Record<string, string> = { original: 'OR', compatible: 'CO', standard: 'ST', aaa: 'AQ', aa: 'AA', 'oled soft': 'OL', 'oled big': 'OB', 'oled small': 'OS', incell: 'IN' };
const code = (p: Product | null, name: string) => (p && /^[A-Z]{2}$/.test(p.grade) ? p.grade : Q2G[name.toLowerCase()] || 'OT');
const same = (a: string, b: string) => a.toLowerCase().includes(b.toLowerCase());

/** everything the catalogue knows about a part, ready for a line of a document */
export function partRow(id: string, cells: string[], grade = ''): Row {
  const p = byId(id), g = p?.gradeName || grade, m = p ? data()?.models.find((x) => x.id === p.model_id) : undefined, nums = (m?.model_numbers || []).slice(0, 3).join(' / ');
  const info = p ? [p.makerName && !same(g, p.makerName) ? p.makerName : '', p.colour || '', p.warranty ? T(p.warranty) + ' ' + T('warranty') : ''].filter(Boolean).join(dot()) : '';
  return { cells, pic: p?.img || '', grade: g ? [code(p, g), T(g)] : undefined, info: info || undefined, sub: [id, nums].filter(Boolean).join(' · ') };
}

/** the dot between facts. In Arabic, Persian and Urdu it holds the direction, so "GX · 1 month" keeps its 1 beside month */
export const dot = () => (document.documentElement.dir === 'rtl' ? ' \u200F·\u200F ' : ' · ');

/** the QR of a quotation or a list: scanning it opens the cart with these parts and quantities (read in CartPage) */
export const cartQr = (l: { id: string; qty: number }[]): { qr: string; qrText: string } => { const a = l.filter((x) => byId(x.id)).slice(0, 40).map((x) => x.id + ':' + x.qty).join(','); return a ? { qr: '/cart?add=' + a, qrText: T('Scan to open these parts in your cart.') } : { qr: '/shop', qrText: T('Open our shop to order.') }; };

const HOW: Record<Order['delivery'], [Icon, string]> = { pickup: ['shop', 'Pick up in Deira'], uae: ['van', 'Delivery in the UAE'], world: ['globe', 'Worldwide'] };
const PAY: Record<Order['pay'], string> = { whatsapp: 'Confirm first, pay after', cash: 'Cash or card in the shop', transfer: 'Bank transfer', card: 'Card online' };
const at = (s: Order['status']) => (s === 'Confirmed' ? 1 : s === 'Ready' ? 2 : s === 'Collected / Shipped' || s === 'Closed' ? 3 : 0);

/** `quote`: made from the cart before anything is sent · `trn`: a tax invoice from the Control Room. Always the real amounts, in AED. */
export function orderPaper(o: Order, quote = false, trn?: string): Paper {
  const inv = trn !== undefined, tbc = o.lines.filter((l) => l.confirm).length, pcs = o.lines.reduce((a, l) => a + l.qty, 0), off = Math.max(0, Math.round((o.lines.reduce((a, l) => a + (l.confirm ? 0 : l.unit * l.qty), 0) - o.sub) * 100) / 100);
  const [hi, how] = HOW[o.delivery] || HOW.pickup, free = o.delivery === 'world' ? T('Quoted') : o.ship ? money(o.ship) : T('Free');
  const sums: Sum[] = [[T('Pieces'), String(pcs)], [T('Subtotal'), money(o.sub + off)], ...(off > 0 ? [[T('Coupon'), money(-off), 'off'] as Sum] : []), [T('Delivery'), free], ...(inv ? [[T('Total before VAT'), money(o.sub + o.ship)] as Sum] : []), [T('VAT 5%'), money(o.vat)], [T('Total'), money(o.total), 'tot'], ...(tbc ? [['+ ' + tbc + ' ' + T(tbc === 1 ? 'item to confirm' : 'items to confirm'), ''] as Sum] : [])];
  const pick = o.delivery === 'pickup';
  return {
    doc: T(inv ? (trn ? 'Tax invoice' : 'Invoice') : quote ? 'Quotation' : 'Order request'), no: o.no, at: o.createdAt,
    parties: [
      // a quotation made before the details are typed has nobody to name yet
      ...(quote && !o.name && !o.phone && !o.email ? [] : [{ icon: 'user' as const, h: T(inv ? 'Billed to' : 'Customer'), lines: [o.company && o.company !== o.name ? o.name + ' · ' + o.company : o.name || '—', o.phone, o.email] }]),
      { icon: hi, h: T('Delivery'), lines: [T(how), ...(pick ? [T('Al Murar, Deira, Dubai, UAE')] : [o.address || '', o.country || ''])] },
      inv ? { icon: 'doc', h: T('Supplier'), lines: ['Sam Electronics L.L.C', T('Al Murar, Deira, Dubai, UAE'), ...(trn ? ['TRN ' + trn] : [])] } : { icon: 'cash', h: T('Payment'), lines: [T(PAY[o.pay] || PAY.whatsapp), T('Nothing is charged now.')] },
    ],
    stage: inv || quote || o.status === 'Cancelled' ? undefined : { on: at(o.status), steps: [['doc', T('Order received')], ['shield', T('Stock & price confirmed')], ['box', T('Paid & packed')], pick ? ['shop', T('Ready to collect in Deira')] : [hi, T('Shipped to you')]] },
    table: { head: ['#', T('Part'), T('Qty'), T('Unit'), T('Total')], w: [0.05, 0.54, 0.07, 0.17, 0.17], rows: o.lines.map((l, i) => { const p = byId(l.id); return partRow(l.id, [String(i + 1), p ? ptitle(p) : l.title, String(l.qty), l.confirm ? T('To confirm') : money(l.unit), l.confirm ? '—' : money(l.unit * l.qty)], l.grade); }) },
    sums, blocks: o.note && !/^\[/.test(o.note) ? [{ h: T('Note'), b: o.note }] : undefined, ...(quote ? cartQr(o.lines) : { qr: '/account?o=' + encodeURIComponent(o.no) + '#orders' }),
    next: inv ? undefined : { h: T('What happens next'), steps: quote
      ? [['check', T('Send us your order'), T('From your cart, or show us this page on WhatsApp.')], ['shield', T('We confirm stock and price'), T('Usually within minutes while we are open.')], [hi, T(pick ? 'Collect it in Deira' : 'We ship it to you'), T('Every part is tested before it leaves.')]]
      : [['shield', T('We confirm stock and price'), T('Usually within minutes while we are open.')], ['cash', T('You pay after we confirm'), T('By payment link, bank transfer, or in the shop.')], [hi, T(pick ? 'Collect it in Deira' : 'We ship it to you'), T('Every part is tested before it leaves.')]] },
    notes: inv ? [T('Keep this invoice: it is your warranty card.')] : [T('Nothing is charged now. Our team confirms stock and the final price with you first.'), T(quote ? 'Prices and stock can change until your order is confirmed.' : 'This is an order request, not a tax invoice.')],
  };
}

/** the picture of a phone from its name as it is written on a booking */
function phonePic(name: string): string | undefined {
  const n = name.trim().toLowerCase(), l = data()?.models || []; if (!n) return; const m = l.find((x) => x.name.toLowerCase() === n) || l.filter((x) => n.includes(x.name.toLowerCase())).sort((a, b) => b.name.length - a.name.length)[0];
  return m && hasModelPhoto(m.id) ? photoSrc(m.id) : undefined;
}
export function jobPaper(job: string, facts: [string, string][], when?: number): Paper {
  const dev = facts.find(([k]) => k === T('Device') || k === T('Phone model') || k === T('Model')), rep = facts.find(([k]) => k === T('Repair') || k === T('Problem') || k === T('Repairs')), pic = dev && phonePic(dev[1]);
  return { doc: T('Repair booking'), no: job, at: when, facts: pic ? facts.filter((f) => f !== dev && f !== rep) : facts, hero: pic ? { pic, h: T('Your repair'), t: dev![1], d: rep?.[1] } : undefined,
    stage: { on: 0, steps: [['clock', T('Booked')], ['phone', T('Free check')], ['tool', T('Repaired & tested')], ['shop', T('Ready to collect in Deira')]] },
    qr: '/repair?job=' + job, qrText: T('Show this at the counter, or scan it to follow your repair.'),
    next: { h: T('Before you come'), steps: [['shield', T('Save your photos'), T('Back up your phone if it still turns on.')], ['phone', T('Bring the phone'), T('Take the case off and keep your SIM card.')], ['cash', T('Pay when it is ready'), T('The final price is confirmed after the free check.')]] } };
}
