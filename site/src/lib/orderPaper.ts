// The customer's own copy of an order: one clean branded page, printed or saved as a PDF from the browser's print window.
// It prints from a hidden frame, so no pop-up blocker can stop it. Amounts are always the real ones, in AED.
import { T } from '@/components/site/ui';
import type { Order } from '@/lib/backend';

const esc = (x: unknown) => String(x ?? '').replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]!));
const money = (n: number) => '<bdo dir="ltr">AED ' + (Math.round((+n || 0) * 100) / 100).toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 }) + '</bdo>';

export function orderHtml(o: Order): string {
  const t = (s: string) => esc(T(s)), rtl = document.documentElement.dir === 'rtl', tbc = o.lines.some((l) => l.confirm);
  const off = Math.max(0, Math.round((o.lines.reduce((a, l) => a + (l.confirm ? 0 : l.unit * l.qty), 0) - o.sub) * 100) / 100);
  const how = t(({ pickup: 'Pick up in Deira', uae: 'Delivery in the UAE', world: 'Worldwide' } as const)[o.delivery] || 'Pick up in Deira');
  const rows = o.lines.map((l, i) => `<tr><td>${i + 1}</td><td><b>${esc(l.title)}</b><small>${esc(l.grade)}${l.id ? ' · <bdo dir="ltr">' + esc(l.id) + '</bdo>' : ''}</small></td><td>${l.qty}</td><td>${l.confirm ? t('To confirm') : money(l.unit)}</td><td>${l.confirm ? '' : money(l.unit * l.qty)}</td></tr>`).join('');
  return `<!doctype html><html lang="${esc(document.documentElement.lang || 'en')}" dir="${rtl ? 'rtl' : 'ltr'}"><head><meta charset="utf-8"><title>Sam Electronics ${esc(o.no)}</title><style>
@page{size:A4;margin:14mm}*{box-sizing:border-box;-webkit-print-color-adjust:exact;print-color-adjust:exact}body{margin:0;color:#26282B;font:13px/1.5 Inter,"Segoe UI",Arial,sans-serif}
header{display:flex;align-items:center;gap:14px;padding-bottom:16px;border-bottom:3px solid #F7C032}header img{width:56px;height:56px}header b{display:block;font:700 20px/1.2 "Space Grotesk",Arial,sans-serif}header small,small{display:block;color:#5C6066;font-size:11.5px}.no{margin-inline-start:auto;text-align:end}
.to{display:grid;grid-template-columns:1.4fr 1fr;gap:20px;margin:20px 0}.to b{display:block;font-size:14px}table{width:100%;border-collapse:collapse}th{padding:9px 10px;background:#26282B;color:#fff;font-size:11.5px;text-align:start}td{padding:10px;border-bottom:1px solid #E3E5E8;vertical-align:top}tr{break-inside:avoid}th:nth-child(n+3),td:nth-child(n+3){text-align:end;white-space:nowrap}
.sum{width:270px;margin:16px 0 0 auto;margin-inline:auto 0}.sum p{display:flex;justify-content:space-between;margin:0;padding:5px 10px}.sum .tot{margin-top:6px;padding:10px;border-radius:8px;background:#F7C032;font:700 16px "Space Grotesk",Arial,sans-serif}.note{margin:22px 0 0;padding:12px 14px;border-radius:8px;background:#F3F4F6}footer{margin-top:26px;color:#5C6066;font-size:11.5px}</style></head><body>
<header><img src="${location.origin}/assets/se-logo-320.webp" alt=""><span><b dir="ltr">Sam Electronics</b><small>${t('Al Murar, Deira, Dubai, UAE')}</small></span><span class="no"><b dir="ltr">${esc(o.no)}</b><small dir="ltr">${new Date(o.createdAt || Date.now()).toLocaleDateString('en-GB', { day: '2-digit', month: 'short', year: 'numeric', timeZone: 'Asia/Dubai' })}</small></span></header>
<div class="to"><span><small>${t('For')}</small><b>${esc(o.name)}</b><bdo dir="ltr">${esc([o.phone, o.email].filter(Boolean).join(' · '))}</bdo></span><span><small>${t('Delivery')}</small><b>${how}</b>${o.delivery !== 'pickup' ? esc([o.address, o.country].filter(Boolean).join(', ')) : ''}</span></div>
<table><thead><tr><th>#</th><th>${t('Part')}</th><th>${t('Qty')}</th><th>${t('Unit')}</th><th>${t('Total')}</th></tr></thead><tbody>${rows}</tbody></table>
<div class="sum"><p><span>${t('Subtotal')}</span>${money(o.sub + off)}</p>${off > 0 ? `<p><span>${t('Coupon')}</span>${money(-off)}</p>` : ''}<p><span>${t('Delivery')}</span>${o.delivery === 'world' ? t('Quoted') : o.ship ? money(o.ship) : t('Free')}</p><p><span>${t('VAT 5%')}</span>${money(o.vat)}</p><p class="tot"><span>${t('Total')}</span>${money(o.total)}</p>${tbc ? `<small>+ ${t('items to confirm')}</small>` : ''}</div>
<footer>${t('Nothing is charged now. Our team confirms stock and the final price with you first.')}<br>${t('This is an order request, not a tax invoice.')}<br><bdo dir="ltr">${esc(location.host)}</bdo></footer></body></html>`;
}

export function printOrder(o: Order) {
  document.getElementById('se-paper')?.remove();
  const f = document.createElement('iframe'); f.id = 'se-paper'; f.setAttribute('aria-hidden', 'true'); f.tabIndex = -1; f.style.cssText = 'position:fixed;width:794px;height:1123px;inset-inline-start:-9999px;top:0;border:0;visibility:hidden';
  const title = document.title; f.onload = () => { const w = f.contentWindow; if (!w) return; const im = [...w.document.images];
    Promise.all(im.map((i) => (i.complete ? null : new Promise((r) => { i.onload = i.onerror = r; })))).then(() => { document.title = 'Sam Electronics ' + o.no; w.focus(); w.print(); window.setTimeout(() => { document.title = title; }, 1500); }); };
  f.srcdoc = orderHtml(o); document.body.appendChild(f);
}
