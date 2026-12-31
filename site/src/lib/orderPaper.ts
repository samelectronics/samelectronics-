// The customer's own copy of an order, a quotation from the cart, and a repair booking, on the shared branded paper.
import { T } from '@/components/site/ui';
import type { Order } from '@/lib/backend';
import type { Paper, Sum } from '@/lib/paper';

const money = (n: number) => (n < 0 ? '−' : '') + 'AED ' + Math.abs(Math.round((+n || 0) * 100) / 100).toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 });

/** `quote`: made from the cart before anything is sent. Amounts are always the real ones, in AED. */
export function orderPaper(o: Order, quote = false): Paper {
  const tbc = o.lines.filter((l) => l.confirm).length, off = Math.max(0, Math.round((o.lines.reduce((a, l) => a + (l.confirm ? 0 : l.unit * l.qty), 0) - o.sub) * 100) / 100);
  const how = T(({ pickup: 'Pick up in Deira', uae: 'Delivery in the UAE', world: 'Worldwide' } as const)[o.delivery] || 'Pick up in Deira');
  const sums: Sum[] = [[T('Subtotal'), money(o.sub + off)], ...(off > 0 ? [[T('Coupon'), money(-off), 'off'] as Sum] : []), [T('Delivery'), o.delivery === 'world' ? T('Quoted') : o.ship ? money(o.ship) : T('Free')], [T('VAT 5%'), money(o.vat)], [T('Total'), money(o.total), 'tot'], ...(tbc ? [['+ ' + tbc + ' ' + T(tbc === 1 ? 'item to confirm' : 'items to confirm'), ''] as Sum] : [])];
  return {
    doc: T(quote ? 'Quotation' : 'Order request'), no: o.no, at: o.createdAt,
    facts: [[T('For'), o.name], [T('Phone'), o.phone], [T('E-mail'), o.email], [T('Delivery'), how], ...(o.delivery !== 'pickup' ? [[T('Delivery address'), [o.address, o.country].filter(Boolean).join(', ')] as [string, string]] : [])],
    table: { head: ['#', T('Part'), T('Qty'), T('Unit'), T('Total')], w: [0.06, 0.5, 0.08, 0.18, 0.18], rows: o.lines.map((l, i) => ({ cells: [String(i + 1), l.title, String(l.qty), l.confirm ? T('To confirm') : money(l.unit), l.confirm ? '' : money(l.unit * l.qty)], sub: [l.grade, l.id].filter(Boolean).join(' · ') })) },
    sums, qr: quote ? '/cart' : '/account#orders', qrText: quote ? T('Open our shop to order.') : undefined,
    notes: [T('Nothing is charged now. Our team confirms stock and the final price with you first.'), T(quote ? 'Prices and stock can change until your order is confirmed.' : 'This is an order request, not a tax invoice.')],
  };
}

export function jobPaper(job: string, facts: [string, string][], at?: number): Paper {
  return { doc: T('Repair booking'), no: job, at, facts, qr: '/repair?job=' + job, qrText: T('Show this at the counter, or scan it to follow your repair.'), notes: [T('The final price is confirmed after the free check.')] };
}
