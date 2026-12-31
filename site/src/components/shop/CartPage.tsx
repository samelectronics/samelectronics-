'use client';
// P2 · The cart and checkout. Lines with quantity, save for later, 5% UAE VAT, delivery (pick-up · UAE · worldwide), the
// customer's details (filled from the account, or a company profile), then the order is placed (backend.placeOrder —
// on Supabase the server recomputes prices and VAT) and confirmed on WhatsApp. Saved-for-later and stars sit underneath.
import { GradeTag } from '@/components/shop/Tags';
import { PAY_DEFAULT } from '@/lib/payments';
import { siteRaw , priceText, ptitle } from '@/lib/catalog';
import { notify } from '@/lib/notes';
import React, { useEffect, useState } from 'react';
import { type Product, aed, byId, data, VAT, waLink, waCard, fmt, siteSetting, fixedPrice } from '@/lib/catalog';
import { store, useStore, get as getStore } from '@/lib/store';
import { backend, useMe, type Company, type Order } from '@/lib/backend';
import { T } from '@/components/site/ui';
import { dot, orderPaper } from '@/lib/orderPaper';
import PaperActs from '@/components/site/PaperActs';
import LiveSam from '@/components/samsoom/LiveSam';
import { messageId, withSys, type Channel } from '@/lib/ids';
type Coupon = { code: string; kind: 'pct' | 'aed'; value: number; min?: number; until?: number; trade?: boolean; active?: boolean; ids?: string[]; cats?: string[] };

type Via = 'wa' | 'wc' | 'mail' | 'web';
const VIA: [Via, string, string][] = [['wa', 'WhatsApp', 'Opens WhatsApp with your list'], ['wc', 'WeChat', 'Copy the list, send it in WeChat'], ['mail', 'E-mail', 'Your e-mail app, list included'], ['web', 'The website', 'We reply here and in My Bench']];
const Ic = ({ d, s = 20 }: { d: string; s?: number }) => <svg width={s} height={s} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d={d} /></svg>;
const D = {
  bell: 'M18 9a6 6 0 0 0-12 0c0 6-2.5 8-2.5 8h17S18 15 18 9M10 20.5a2.2 2.2 0 0 0 4 0',
  bag: 'M4 9.5 5.5 4h13L20 9.5M4 9.5V20h16V9.5M4 9.5h16M9.5 20v-6h5v6', van: 'M2.5 6h11v11h-11zM13.5 10h4l4 3.5V17h-8M7 20a2 2 0 1 0 0-4 2 2 0 0 0 0 4M17.5 20a2 2 0 1 0 0-4 2 2 0 0 0 0 4', globe: 'M12 21a9 9 0 1 0 0-18 9 9 0 0 0 0 18M3 12h18M12 3c2.5 2.7 3.7 5.7 3.7 9s-1.2 6.3-3.7 9c-2.5-2.7-3.7-5.7-3.7-9S9.5 5.7 12 3',
  chat: 'M12 3.5c4.9 0 8.7 3.2 8.7 7.3s-3.8 7.3-8.7 7.3c-1 0-1.9-.1-2.7-.4L5 20.5l.9-3.7c-1.6-1.4-2.6-3.5-2.6-6 0-4.1 3.8-7.3 8.7-7.3m-3 7.8 2 2 4-4', cash: 'M3 6.5h18v11H3zM12 14.5a2.5 2.5 0 1 0 0-5 2.5 2.5 0 0 0 0 5M6 9.5v5M18 9.5v5', bank: 'M3.5 9.5 12 4l8.5 5.5M5 9.5V17M9.7 9.5V17M14.3 9.5V17M19 9.5V17M3.5 20h17M3.5 17h17', card: 'M3 6h18v12.5H3zM3 10.5h18M6.5 15h4',
  save: 'M6 3.5h12v17l-6-4.5-6 4.5z', bin: 'M4.5 6.5h15M9 6.5V4h6v2.5M6.5 6.5 7.5 20h9l1-13.5M10 10.5v6M14 10.5v6', lock: 'M5.5 11h13v9.5h-13zM8 11V7.5a4 4 0 0 1 8 0V11', test: 'M4 12.5 9 17.5 20 6.5', shield: 'M12 3l7.5 3v5.5c0 4.7-3 8-7.5 9.5-4.5-1.5-7.5-4.8-7.5-9.5V6zM8.8 12l2.3 2.3 4.2-4.4', pin: 'M12 21.5s7-6.3 7-11.5a7 7 0 0 0-14 0c0 5.2 7 11.5 7 11.5M12 12.5a2.5 2.5 0 1 0 0-5 2.5 2.5 0 0 0 0 5', tag: 'M3.5 12.5V4h8.5l8.5 8.5-8.5 8.5zM8 8.5h.01',
};
/** one choice: an icon, what it is, what it means. Used for delivery, payment and how we receive the order */
const Pick = ({ on, off, pick, icon, t, d, cls = '' }: { on: boolean; off?: boolean; pick: () => void; icon: React.ReactNode; t: string; d: string; cls?: string }) => (
  <button type="button" role="radio" aria-checked={on} disabled={off} className={'kt-pick ' + cls + (on ? ' on' : '')} onClick={pick}><span className="ic">{icon}</span><span className="tx"><b>{t}</b><small>{d}</small></span><i className="tk" aria-hidden="true"><Ic d="M5 12.5l4.5 4.5L19 7.5" s={13} /></i></button>
);
const DL = () => siteSetting('delivery', { uae: 25, freeOver: 500, pickupReady: '20 minutes' }); // set in the Control Room → Settings

export default function CartPage() {
  const st = useStore(), [me] = useMe(), [ready, setReady] = useState(false), [cos, setCos] = useState<Company[]>([]);
  const [del, setDel] = useState<'pickup' | 'uae' | 'world'>('pickup'), [pay, setPay] = useState<Order['pay']>('whatsapp');
  const [cp1, setCp] = useState(false), [cpCode, setCpCode] = useState(''), [cpIn, setCpIn] = useState('');
  // owner (16 Nov): a code entered on a product page is carried to checkout
  useEffect(() => { try { const c = localStorage.getItem('se-coupon'); if (c) { setCpIn(c); setCpCode(c); } } catch { /* */ } }, []);
  useEffect(() => { try { if (cpCode) localStorage.setItem('se-coupon', cpCode); } catch { /* */ } }, [cpCode]);
  const [form, setForm] = useState({ name: '', email: '', phone: '', address: '', country: 'United Arab Emirates', note: '', company: '' });
  const [busy, setBusy] = useState(false), [err, setErr] = useState(''), [done, setDone] = useState<Order | null>(null), /* the receipt is read first: rewards wait a moment */ [calm, setCalm] = useState(false), [code, setCode] = useState(''), [codeMsg, setCodeMsg] = useState('');
  // owner (19 Nov): send it any way (WhatsApp, WeChat, e-mail, the website), always after a preview laid out like an invoice
  const [via, setVia] = useState<Via>('wa'), [pv, setPv] = useState(false), [sentVia, setSentVia] = useState<Via>('wa'), [qid, setQid] = useState(''), [lastMsg, setLastMsg] = useState(''), [showMsg, setShowMsg] = useState(false);
  useEffect(() => { const iv = window.setInterval(() => { if (data()) { window.clearInterval(iv); setReady(true); } }, 60); return () => window.clearInterval(iv); }, []);
  // the QR of a quotation, a list or a comparison opens /cart?add=CODE:2,CODE:1. Scanning it twice never doubles a quantity
  useEffect(() => {
    const add = ready && new URLSearchParams(location.search).get('add'); if (!add) return;
    history.replaceState(history.state, '', location.pathname);
    const got = add.split(',').slice(0, 40).map((x) => { const [id, q] = x.split(':'); return { id, qty: Math.min(999, Math.max(1, parseInt(q, 10) || 1)) }; }).filter((x) => byId(x.id));
    for (const { id, qty } of got) { const has = getStore().cart.find((c) => c.id === id); if (!has) store.add(id, qty); else if (has.qty < qty) store.qty(id, qty); }
    if (got.length) window.dispatchEvent(new CustomEvent('se:toast', { detail: { text: T('The parts are in your cart.'), img: byId(got[0].id)?.img } }));
  }, [ready]);
  useEffect(() => { if (me) { setForm((f) => ({ ...f, name: f.name || me.name, email: f.email || me.email, phone: f.phone || me.phone || '' })); backend.companies().then(setCos); } }, [me]);
  useEffect(() => { if (!pv) return; const k = (e: KeyboardEvent) => { if (e.key === 'Escape') setPv(false); }, o = document.documentElement.style.overflow; document.documentElement.style.overflow = 'hidden'; window.addEventListener('keydown', k); return () => { document.documentElement.style.overflow = o; window.removeEventListener('keydown', k); }; }, [pv]);
  if (!ready) return <div className="shop-wait"><span /><span /><span /></div>;

  const trade = !!me?.tradeApproved, dl = DL(), SHIP = { pickup: 0, uae: dl.uae, world: 0 }, FREE = dl.freeOver;
  const lines = st.cart.map((l) => ({ l, p: byId(l.id) })).filter((x) => x.p) as { l: { id: string; qty: number }; p: Product }[];
  const fixed = (p: Product) => fixedPrice(p, trade);
  const unit = (p: Product) => (!fixed(p) ? 0 : trade ? p.wholesale_price : p.price);
  const toConfirm = lines.filter(({ p }) => !fixed(p)).length;
  const sub = lines.reduce((a, { l, p }) => a + unit(p) * l.qty, 0), save = lines.reduce((a, { l, p }) => a + (fixed(p) ? (p.retail_price - unit(p)) * l.qty : 0), 0);
  // R9: what the customer sees for a price that is confirmed on WhatsApp
  const hint = (p: Product) => (p.price <= 0 ? '' : (!p.price_mode || p.price_mode === 'exact') && p.stock_qty <= 0 ? aed(trade ? p.wholesale_price : p.price, false) : p.price_mode === 'from' ? T('From') + ' ' + aed(p.price, false) : p.price_mode === 'range' ? aed(p.price, false) + ' – ' + aed(p.price_max || p.price, false).replace(/^AED /, '') : '');
  // R10 4.9: coupons made in the Control Room (Pricing). The team still confirms every order, so the code also goes in the note.
  const cps = siteRaw<Coupon[]>('coupons', []) || [];
  const cp = cpCode ? cps.find((c) => c.active !== false && c.code.toUpperCase() === cpCode.toUpperCase() && (!c.until || c.until > Date.now()) && (!c.min || sub >= c.min) && (!c.trade || trade)) : undefined;
  // a code can be limited to some parts or categories: then only those lines count
  const base = cp ? lines.reduce((a, { l, p }) => a + ((!cp.ids || !cp.ids.length || cp.ids.includes(p.id)) && (!cp.cats || !cp.cats.length || cp.cats.includes(p.category)) ? unit(p) * l.qty : 0), 0) : 0;
  const disc = cp ? Math.min(base, Math.round((cp.kind === 'pct' ? (base * cp.value) / 100 : cp.value) * 100) / 100) : 0;
  const ship = del === 'uae' ? (sub >= FREE ? 0 : SHIP.uae) : 0, vat = Math.round((sub - disc + ship) * VAT * 100) / 100, total = sub - disc + ship + vat;
  const saved = st.saved.map(byId).filter(Boolean) as Product[], favs = st.favs.map(byId).filter(Boolean) as Product[];
  const set = (k: keyof typeof form) => (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>) => setForm({ ...form, [k]: e.target.value });
  const check = (e: React.FormEvent) => { e.preventDefault(); setErr(''); if (!lines.length) return; if (del !== 'pickup' && !form.address.trim()) return setErr(T('Please add the delivery address.')); setQid(messageId()); setShowMsg(false); setPv(true); };
  const place = async () => {
    if (!lines.length) return;
    setBusy(true); import('@/lib/sound').then((m) => m.play('tada')).catch(() => {}); // owner (R12): an order placed is a "ta-da"

    // WhatsApp opens right away (a tab opened before the wait is not blocked) and gets the list after
    const tab = via === 'wa' ? window.open('', '_blank') : null;
    const r = await backend.placeOrder({ email: form.email, name: form.name, phone: form.phone, lines: lines.map(({ l, p }) => ({ id: p.id, title: p.title, grade: p.gradeName, qty: l.qty, unit: unit(p), ...(fixed(p) ? {} : { confirm: true }) })), sub: sub - disc, vat, ship, total, delivery: del, address: form.address, country: form.country, note: '[' + qid + '] [Sent by ' + ({ wa: 'WhatsApp', wc: 'WeChat', mail: 'e-mail', web: 'website' } as const)[via] + '] ' + (toConfirm ? '[Prices to confirm: ' + toConfirm + '] ' : '') + (cp ? '[Coupon ' + cp.code + ' −' + disc.toFixed(2) + '] ' : '') + form.note, pay: toConfirm ? 'whatsapp' : pay, company: form.company || undefined, ...(cp ? { coupon: cp.code } : {}), ...(toConfirm ? { pending: true } : {}) });
    setBusy(false);
    // MB21 (owner: "I placed an order and it never showed"): if the order cannot be saved, the list still reaches the
    // team as a message, so nothing typed into the cart is ever lost
    if (!r.ok) {
      const list = lines.map(({ l, p }) => '• ' + l.qty + ' × ' + p.title + ' · ' + p.gradeName).join('\n');
      const s = await backend.send({ name: form.name, email: form.email, topic: 'Order request', text: 'ORDER REQUEST (saved as a message because the order could not be placed: ' + r.error + ')\n' + list + '\nPhone: ' + form.phone }).catch(() => ({ ok: false }));
      tab?.close(); setPv(false);
      return setErr(s.ok ? T('We could not place the order, so we sent your list to the team as a message. They reply in My Bench › Messages.') : T(r.error));
    }
    const msg = listMsg(r.data.no);
    if (via === 'wa') { const link = waLink(msg); if (tab) tab.location.href = link; else window.open(link, '_blank', 'noopener'); }
    if (via === 'wc') window.dispatchEvent(new CustomEvent('se:contact', { detail: { mode: 'wc', text: msg } }));
    if (via === 'mail') location.href = 'mailto:' + (data()?.contact.email || 'samelectronics.uae@gmail.com') + '?subject=' + encodeURIComponent(T('Order') + ' ' + r.data.no) + '&body=' + encodeURIComponent(msg.replace(/\*/g, '').replace(/_/g, ''));
    setLastMsg(msg); setSentVia(via); setPv(false); setDone(r.data); setCalm(true); window.setTimeout(() => setCalm(false), 12000); store.clear(); tell(r.data); window.scrollTo({ top: 0, behavior: 'smooth' });
  };
  // owner (31 Dec: "once ordered, alert the user fully"): the notice and the bell both carry the number, what was ordered,
  // the total, how it reaches them and where to follow it
  const tell = (o: Order) => {
    const n = o.lines.reduce((a, l) => a + l.qty, 0), first = byId(o.lines[0]?.id || ''), what = n + ' ' + T(n === 1 ? 'item' : 'items') + ' · ' + aed(o.total, false) + ' · ' + T(({ pickup: 'Pick up in Deira', uae: 'Delivery in the UAE', world: 'Worldwide' } as const)[o.delivery]);
    const act = me ? { label: 'Follow it', href: '/account#orders' } : { label: 'Sign in', href: '/account?next=/account#orders' };
    notify({ id: 'order-' + o.no, kind: 'order', t: T('Order received') + ' · ' + o.no, d: what + '. ' + T('We confirm stock and price with you first, then you pay.'), href: me ? '/account#orders' : '/account', img: first?.img });
    window.dispatchEvent(new CustomEvent('se:toast', { detail: { text: T('Order received') + ' · ' + o.no, sub: what, act, img: first?.img } }));
  };
  // R9: the full list for WhatsApp: name, model, part, grade/quality, color, quantity, price if known; then name + reference
  // R10 (owner: "serious system messages"): one fixed layout for every channel: title + order number, the parts in
  // full, totals and delivery, who sent it, then the formal SYSTEM DETAILS block (permanent customer ref, this inquiry's
  // own ID, Dubai date and time to the second, the customer's time zone, device, language, channel, page)
  const CH: Record<Via, Channel> = { wa: 'WhatsApp', wc: 'WeChat', mail: 'E-mail', web: 'Website' };
  const listMsg = (no: string, ch: Via = via, id: string = qid) => {
    const rows = lines.map(({ l, p }, i) => [`*${i + 1}. ${p.title}*`, `   Model: ${p.modelName || '—'} · Part: ${p.part_name}`, `   Grade: ${p.gradeName}${p.makerName ? ' · Maker: ' + p.makerName : ''}${p.colour ? ' · Colour: ' + p.colour : ''}`, `   Qty: ${l.qty}${p.stock_qty <= 0 ? ' · out of stock, please check' : ''} · ${fixed(p) ? 'Price: ' + aed(unit(p), false) + ' each' : 'Price: to confirm' + (hint(p) ? ' (' + hint(p) + ')' : '')}`, `   Ref: ${p.id}`].join('\n'));
    const body = `*SAM ELECTRONICS · ORDER REQUEST*\n*Order no:* ${no}\n━━━━━━━━━━━━━━━━\n${rows.join('\n\n')}\n━━━━━━━━━━━━━━━━\n*Subtotal:* ${aed(sub, false)}${disc > 0 ? '\n*Coupon:* ' + cp!.code + ' −' + aed(disc, false) : ''}\n*VAT 5%:* ${aed(vat, false)}\n*Total:* ${aed(total, false)}${toConfirm ? ' + ' + toConfirm + ' item(s) to confirm' : ''}\n*Delivery:* ${({ pickup: 'Pick up in Deira', uae: 'Delivery in the UAE', world: 'Worldwide (quote)' } as const)[del]}${del !== 'pickup' && form.address ? '\n*Address:* ' + form.address + (form.country ? ', ' + form.country : '') : ''}\n\n*Customer:* ${form.name || '—'}\n*Phone:* ${form.phone || '—'}${form.email ? '\n*E-mail:* ' + form.email : ''}${form.company ? '\n*Company:* ' + form.company : ''}${form.note ? '\n*Note:* ' + form.note : ''}`;
    return withSys(body, CH[ch], id);
  };
  const waMsg = (o: Order) => waCard('Order ' + o.no, [['Parts', '\n' + o.lines.map((x) => `• ${x.qty} × ${x.title} · ${x.grade}`).join('\n')], ['Total', aed(o.total, false) + ' incl. VAT'], ['Delivery', o.delivery], ['Please', 'confirm stock and price']], { name: form.name });

  const chIcon = (k: Via) => (k === 'wa' || k === 'wc' ? <i className={'ct-ic ' + k} /> : k === 'mail' ? <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><rect x="3" y="5" width="18" height="14" rx="2" /><path d="m3 7 9 6 9-6" /></svg> : <img className="web-ic" loading="lazy" decoding="async" src="/icons/webchat-tile.svg?v=33" alt="" />);
  const chBar = (cur: Via, pick: (k: Via) => void) => <div className="ck-sw" role="radiogroup" aria-label={T('Send by')}>{VIA.map(([k, n]) => <button key={k} type="button" role="radio" aria-checked={cur === k} className={'ck-sw-b v-' + k + (cur === k ? ' on' : '')} onClick={() => pick(k)}><span className="ic">{chIcon(k)}</span>{k === 'wa' || k === 'wc' ? n : T(n)}</button>)}</div>;
  const resend = (k: Via) => { const m = lastMsg.replace(/\*Channel:\* .*/, '*Channel:* ' + CH[k] + ' (re-sent)'); if (k === 'wa') window.open(waLink(m), '_blank', 'noopener'); else if (k === 'wc') window.dispatchEvent(new CustomEvent('se:contact', { detail: { mode: 'wc', text: m } })); else if (k === 'mail') location.href = 'mailto:' + (data()?.contact.email || 'samelectronics.uae@gmail.com') + '?subject=' + encodeURIComponent('Order ' + (done?.no || '')) + '&body=' + encodeURIComponent(m.replace(/\*/g, '')); else window.dispatchEvent(new CustomEvent('se:livechat', { detail: { text: m } })); setSentVia(k); };
  const fmtMsg = (x: string) => x.split('\n').map((ln, i) => ln.trim() ? <span key={i} className="ck-ml">{ln.split(/(\*[^*]+\*)/g).map((p2, j) => p2.length > 2 && p2.startsWith('*') && p2.endsWith('*') ? <b key={j}>{p2.slice(1, -1)}</b> : p2)}</span> : <span key={i} className="ck-mg" />);
  const track = (n: number) => <ol className="kt-steps">{['Cart', 'Your details', 'Preview & send'].map((x, k) => <li key={x} className={k < n ? 'ok' : k === n ? 'on' : ''}><i>{k < n ? <Ic d="M5 12.5l4.5 4.5L19 7.5" s={12} /> : k + 1}</i><span>{T(x)}</span></li>)}</ol>;
  const viaName = (v: Via) => (v === 'wa' ? 'WhatsApp' : v === 'wc' ? 'WeChat' : T(v === 'mail' ? 'E-mail' : 'The website'));
  const count = lines.reduce((a, x) => a + x.l.qty, 0), okYou = !!(form.name.trim() && form.phone.trim() && /@/.test(form.email)), okDel = del === 'pickup' || !!form.address.trim();
  const orderLines = () => lines.map(({ l, p }) => ({ id: p.id, title: ptitle(p), grade: p.gradeName, qty: l.qty, unit: unit(p), ...(fixed(p) ? {} : { confirm: true }) }));
  const quote = () => orderPaper({ id: '', no: 'QT-' + Date.now().toString(36).toUpperCase().slice(-6), email: form.email, name: form.name, phone: form.phone, lines: orderLines(), sub: sub - disc, vat, ship, total, delivery: del, address: form.address, country: form.country, status: 'New', pay, createdAt: Date.now(), history: [] }, true);
  const num = (n: number, ok: boolean) => <em className={'kt-no' + (ok ? ' ok' : '')} aria-hidden="true">{ok ? <Ic d="M5 12.5l4.5 4.5L19 7.5" s={14} /> : n}</em>;
  const shelf = (k: string, h: string, list: Product[], act: string) => <div className="kt-shelf" style={{ ['--n' as string]: Math.min(5, list.length) } as React.CSSProperties}><div className="kt-shelf-h"><h2>{h}</h2><small>{k}</small></div><div className="kt-shelf-g">{list.map((p) => <article key={p.id} className="kt-sv"><a href={'/shop?p=' + p.id}><span className="kt-pic"><img loading="lazy" decoding="async" src={p.img} alt="" /></span><b>{ptitle(p)}</b></a><small>{p.gradeName} · {priceText(p.price)}</small><button type="button" className="kt-b soft" onClick={() => store.add(p.id)}>{act}</button></article>)}</div></div>;

  if (done) return (
    <section className={'kt kt-fin' + (calm ? ' kt-hold' : '')}><div className="sp-wrap">
      <div className="kt-thx">
        <span className="kt-thx-sam"><LiveSam fit size={132} mood="idle" play="celebrate" /></span>
        <span className="kt-k">{T('ORDER RECEIVED')}</span>
        <h1>{done.name.trim() ? T('Thank you,') + ' ' + done.name.trim().split(' ')[0] + '!' : T('Thank you!')}</h1>
        <p>{sentVia === 'web' ? T('Your order is with our team. We confirm stock, delivery and the final price here and in My Bench.') : T('Your order is with our team, and we sent the list') + ' ' + T('by') + ' ' + viaName(sentVia) + '. ' + T('We confirm stock, delivery and the final price, usually within minutes during opening hours.')}</p>
        <PaperActs paper={() => orderPaper(done)} />
        <ol className="kt-road">{[['Order received', D.test], ['Stock & price confirmed', D.shield], ['Paid & packed', D.cash], done.delivery === 'pickup' ? ['Ready to collect in Deira', D.bag] : ['Shipped to you', D.van]].map(([x, d], k) => <li key={x} className={k === 0 ? 'on' : ''}><i><Ic d={d} s={18} /></i><span>{T(x)}</span></li>)}</ol>
        <ul className="kt-fol">
          <li><i><Ic d={D.bell} s={18} /></i><span><b>{T('Saved in your notifications')}</b><small>{T('The bell at the top keeps your order number and the total.')}</small></span></li>
          <li><i><Ic d={D.pin} s={18} /></i><span><b>{me ? T('Follow it in My Bench') : T('Sign in to follow it')}</b><small>{T('Every step shows there: confirmed, packed, ready or shipped.')}</small></span><a className="kt-b soft" href={me ? '/account#orders' : '/account'}>{me ? T('My orders') : T('Sign in')}</a></li>
          <li><i><Ic d={D.chat} s={18} /></i><span><b>{T('Your order number')}</b><small dir="ltr">{done.no}</small></span><button type="button" className="kt-b soft" onClick={() => { navigator.clipboard?.writeText(done.no).then(() => { setCp(true); window.setTimeout(() => setCp(false), 1800); }).catch(() => {}); }}>{T(cp1 ? 'Copied' : 'Copy')}</button></li>
        </ul>
        <div className="kt-go"><a className="kt-b" href="/shop">{T('Keep shopping')}</a></div>
        {lastMsg ? <div className="kt-again"><small>{sentVia === 'web' ? T('Want a copy on another app?') : T('Did it not open? Send it another way:')}</small>{chBar(sentVia, resend)}</div> : null}
      </div>
      {/* the receipt comes out of the printer, like the one at our counter */}
      <div className="kt-print"><span className="kt-slot" aria-hidden="true" /><div className="kt-roll"><div className="kt-slip">
        <span className="kt-slip-h"><img src="/assets/se-logo-128.webp" alt="" width={52} height={52} /><b>SAM ELECTRONICS</b><small>{T('Al Murar, Deira, Dubai, UAE')}</small></span>
        <span className="kt-slip-n"><b dir="ltr">{done.no}</b><small dir="ltr">{new Date(done.createdAt || Date.now()).toLocaleString('en-GB', { day: '2-digit', month: 'short', year: 'numeric', hour: '2-digit', minute: '2-digit', timeZone: 'Asia/Dubai' })}</small></span>
        <ul>{done.lines.map((l, i) => <li key={i}>{byId(l.id) ? <span className="kt-pic"><img src={byId(l.id)!.img} alt="" /></span> : null}<span><b>{l.qty} × {l.title}</b><small>{[T(byId(l.id)?.gradeName || l.grade), byId(l.id)?.makerName, byId(l.id) ? T(byId(l.id)!.warranty) + ' ' + T('warranty') : ''].filter(Boolean).join(dot())}</small></span><em>{l.confirm ? T('To confirm') : aed(l.unit * l.qty, false)}</em></li>)}</ul>
        <span className="kt-slip-r"><small>{T('Delivery')}</small><em>{done.delivery === 'world' ? T('Quoted') : done.ship ? aed(done.ship, false) : T('Free')}</em></span>
        <span className="kt-slip-r"><small>{T('VAT 5%')}</small><em>{aed(done.vat, false)}</em></span>
        <span className="kt-slip-t"><b>{T('Total')}</b><strong>{aed(done.total, false)}</strong></span>
        <small className="kt-slip-f">{T('This is an order request, not a tax invoice.')}</small>
      </div></div></div>
    </div></section>
  );

  return (
    <>
      <section className={'kt' + (lines.length ? '' : ' none')}><div className="sp-wrap">
        <div className="kt-top">
          <span><a className="kt-back" href="/shop"><Ic d="M14.5 6 8.5 12l6 6" s={16} />{T('Keep shopping')}</a><h1>{T('Checkout')}</h1></span>
          {lines.length ? track(pv ? 2 : 1) : null}
        </div>
        {!lines.length ? (
          <div className="kt-empty"><span className="kt-thx-sam"><LiveSam fit size={150} mood="idle" play="wave" /></span><h2>{T('Nothing here yet')}</h2><p>{T('Find your part in seconds and it will wait here.')}</p><div className="kt-go"><a className="kt-b" href="/shop">{T('Go to the shop')}</a><button type="button" className="kt-b soft" onClick={() => window.dispatchEvent(new CustomEvent('se:fmp', { detail: {} }))}>Find My Part</button></div></div>
        ) : <div className="kt-g">
          <form id="kt-form" className="kt-l" onSubmit={check}>
            <section className="kt-c">
              <header>{num(1, true)}<h2>{T('Your parts')}</h2><small className="kt-cnt">{count} {T(count === 1 ? 'item' : 'items')}</small><button type="button" className="kt-tx" onClick={() => store.clear()}>{T('Empty the cart')}</button></header>
              <ul className="kt-lines">{lines.map(({ l, p }, i) => (
                <li key={p.id} style={{ ['--i' as string]: i } as React.CSSProperties}>
                  <a href={'/shop?p=' + p.id} className="kt-pic"><img decoding="async" src={p.img} alt="" /></a>
                  <div className="kt-in">
                    <a href={'/shop?p=' + p.id}><b>{ptitle(p)}</b></a>
                    <span className="kt-meta"><GradeTag g={p.grade} name={p.gradeName} />{p.makerName ? <span>{p.makerName}</span> : null}<span>{T(p.warranty)} {T('warranty')}</span></span>
                    <span className="kt-spec"><em className={p.stock_qty > 0 ? 'ok' : ''}>{p.stock_qty > 0 ? T('In stock') : T('We check stock for you')}</em>{p.colour ? <span>{p.colour}</span> : null}<code dir="ltr">{p.id}</code></span>
                    <span className="kt-acts"><button type="button" onClick={() => store.later(p.id)}><Ic d={D.save} s={14} />{T('Save for later')}</button><button type="button" onClick={() => store.remove(p.id)}><Ic d={D.bin} s={14} />{T('Remove')}</button></span>
                  </div>
                  <span className="kt-qty"><button type="button" aria-label={T('Quantity') + ' −'} onClick={() => store.qty(p.id, l.qty - 1)}>−</button><input inputMode="numeric" value={l.qty} onChange={(e) => store.qty(p.id, Math.max(1, +e.target.value || 1))} aria-label={T('Quantity')} /><button type="button" aria-label={T('Quantity') + ' +'} onClick={() => store.qty(p.id, l.qty + 1)}>+</button></span>
                  {fixed(p) ? <span className="kt-pr"><b key={l.qty}>{aed(unit(p) * l.qty, false)}</b><small>{aed(unit(p), false)} {T('each')}{trade ? ' · ' + T('trade') : ''}</small></span> : <span className="kt-pr tbc"><b>{p.stock_qty <= 0 ? T('We check stock for you') : T('Price to confirm')}</b>{hint(p) ? <small>{hint(p)}</small> : null}</span>}
                </li>))}</ul>
            </section>
            <section className="kt-c">
              <header>{num(2, okDel)}<h2>{T('Delivery')}</h2></header>
              <div className="kt-picks" role="radiogroup" aria-label={T('Delivery')}>
                {([['pickup', 'Pick up in Deira', 'Ready in about 20 minutes · free', D.bag], ['uae', 'Delivery in the UAE', sub >= FREE ? 'Next working day · free' : 'Next working day · AED 25 (free over AED 500)', D.van], ['world', 'Worldwide', 'Door to door or with your own shipper: we quote it', D.globe]] as const).map(([k, t, d, ic]) => <Pick key={k} on={del === k} pick={() => setDel(k)} icon={<Ic d={ic} s={24} />} t={T(t)} d={T(d)} />)}
              </div>
              {del !== 'pickup' ? <div className="kt-fs one"><label className="kt-f">{T('Delivery address')}<input required value={form.address} onChange={set('address')} autoComplete="street-address" placeholder={T('Building, street, area, city')} /></label></div> : null}
            </section>
            <section className="kt-c">
              <header>{num(3, okYou)}<h2>{T('Your details')}</h2>{!me ? <a className="kt-tx" href="/account?next=/cart">{T('Sign in')}</a> : null}</header>
              {!me ? <p className="kt-tip">{T('Have an account? Sign in to fill this in, collect points and see your orders.')}</p> : null}
              <div className="kt-fs">
                <label className="kt-f">{T('Full name')}<input required value={form.name} onChange={set('name')} autoComplete="name" /></label>
                <label className="kt-f">{T('Phone (WhatsApp)')}<input required type="tel" value={form.phone} onChange={set('phone')} autoComplete="tel" placeholder="+971 5x xxx xxxx" /></label>
                <label className="kt-f">{T('E-mail')}<input required type="email" value={form.email} onChange={set('email')} autoComplete="email" /></label>
                {cos.length ? <label className="kt-f">{T('Order for')}<select value={form.company} onChange={set('company')}><option value="">{T('Myself')}</option>{cos.map((c) => <option key={c.id} value={c.id}>{c.name}</option>)}</select></label> : <label className="kt-f">{T('Country')}<input value={form.country} onChange={set('country')} autoComplete="country-name" /></label>}
                <label className="kt-f wide">{T('Note for the team (optional)')}<textarea rows={2} value={form.note} onChange={set('note')} placeholder={T('Model number, color, anything we should know')} /></label>
              </div>
            </section>
            {toConfirm ? null : <section className="kt-c">
              <header>{num(4, true)}<h2>{T('Payment')}</h2><a className="kt-tx" href="/payments" target="_blank" rel="noopener">{T('Every way to pay')}</a></header>
              <div className="kt-picks" role="radiogroup" aria-label={T('Payment')}>
                {([['whatsapp', 'Confirm first, pay after', 'We confirm the order, then send a payment link', D.chat], ['cash', 'Cash or card in the shop', 'When you collect', D.cash], ['transfer', 'Bank transfer', 'For trade and export orders', D.bank], ['card', 'Card online', 'Coming soon', D.card]] as const).filter(([k]) => { const o = { ...PAY_DEFAULT, ...siteRaw<Record<string, boolean>>('payments', {}) }; return k === 'whatsapp' || (k === 'cash' ? o.cash || o['card-pos'] : k === 'transfer' ? o['bank-uae'] || o.swift : false); }).map(([k, t, d, ic]) => <Pick key={k} on={pay === k} pick={() => setPay(k)} icon={<Ic d={ic} s={24} />} t={T(t)} d={T(d)} />)}
              </div>
            </section>}
            <section className="kt-c">
              <header>{num(toConfirm ? 4 : 5, true)}<h2>{T('How should we receive it?')}</h2></header>
              <div className="kt-picks via" role="radiogroup" aria-label={T('How should we receive it?')}>{VIA.map(([k, n, d]) => <Pick key={k} cls={'v-' + k} on={via === k} pick={() => setVia(k)} icon={chIcon(k)} t={k === 'wa' || k === 'wc' ? n : T(n)} d={T(d)} />)}</div>
            </section>
          </form>

          <aside className="kt-r"><div className="kt-sum">
            <header><h2>{T('Order summary')}</h2><small className="kt-pcs">{count} {T(count === 1 ? 'item' : 'items')}</small></header>
            <ul className="kt-si">{lines.map(({ l, p }) => <li key={p.id}><span className="kt-pic"><img src={p.img} alt="" /><i>{l.qty}</i></span><span><b>{ptitle(p)}</b><small>{T(p.gradeName)}{p.makerName && !p.gradeName.includes(p.makerName) ? ' · ' + p.makerName : ''}</small></span><em>{fixed(p) ? aed(unit(p) * l.qty, false) : T('To confirm')}</em></li>)}</ul>
            <dl>
              <div><dt>{T('Subtotal')}</dt><dd>{sub > 0 || !toConfirm ? aed(sub, false) : T('To confirm')}</dd></div>
              {save > 0 ? <div className="sv"><dt>{trade ? T('Trade savings') : T('You save')}</dt><dd>−{aed(save, false)}</dd></div> : null}
              {disc > 0 ? <div className="sv"><dt>{T('Coupon')} {cp!.code}</dt><dd>−{aed(disc, false)}</dd></div> : null}
              <div><dt>{T('Delivery')}</dt><dd>{del === 'world' ? T('Quoted') : ship ? aed(ship, false) : T('Free')}</dd></div>
              <div><dt>{T('VAT 5%')}</dt><dd>{sub > 0 || !toConfirm ? aed(vat, false) : T('To confirm')}</dd></div>
            </dl>
            {del === 'uae' && sub < FREE && sub > 0 ? <div className="kt-free"><small>{T('Add')} {aed(FREE - sub, false)} {T('more for free UAE delivery')}</small><i><em style={{ transform: 'scaleX(' + Math.min(1, sub / FREE) + ')' }} /></i></div> : null}
            <form className="kt-cp" onSubmit={(e) => { e.preventDefault(); setCpCode(cpIn.trim()); }}><Ic d={D.tag} s={16} /><input value={cpIn} onChange={(e) => setCpIn(e.target.value)} placeholder={T('Coupon code')} aria-label={T('Coupon code')} /><button type="submit" disabled={!cpIn.trim()}>{T('Apply')}</button></form>
            {cpCode && !cp ? <small className="kt-bad" role="alert">{T('This code is not valid for this cart.')}</small> : null}
            <div className="kt-tear" aria-hidden="true" />
            <div className="kt-tot"><span>{T('Total')}<small>{T('VAT included')}</small></span><b key={total}>{sub > 0 || !toConfirm ? aed(total, false) : T('To confirm')}</b></div>
            {toConfirm ? <p className="kt-plus">+ {toConfirm} {toConfirm === 1 ? T('item to confirm') : T('items to confirm')}. {T('We confirm prices and stock with you first, then you pay.')}</p> : null}
            {err ? <p className="kt-bad" role="alert">{err}</p> : null}
            <button type="submit" form="kt-form" className="kt-b big" disabled={busy}>{T('Review my order')}<Ic d="M5 12h14M13 6l6 6-6 6" s={18} /></button>
            <p className="kt-lock"><Ic d={D.lock} s={15} />{T('Nothing is charged now. Our team confirms stock and the final price with you first.')}</p>
            <PaperActs one label="Download quotation" paper={quote} />
          </div>
          <ul className="kt-trust">{([['Tested before it ships', 'Every part, on our bench', D.test], ['Warranty on every grade', 'Up to 6 months', D.shield], ['Since 2003', 'Al Murar, Deira, Dubai', D.pin]] as const).map(([t, d, ic]) => <li key={t}><i><Ic d={ic} s={18} /></i><span><b>{T(t)}</b><small>{T(d)}</small></span></li>)}</ul>
          <small className="kt-law">{T('By placing the order you agree to our')} <a href="/legal#terms">{T('terms')}</a>, <a href="/legal#returns">{T('returns')}</a> {T('and')} <a href="/legal#privacy">{T('privacy policy')}</a>.</small>
          </aside>
        </div>}
      </div></section>
      {lines.length && !pv ? <div className="kt-dock"><span><small>{T('Total')}</small><b>{sub > 0 || !toConfirm ? aed(total, false) : T('To confirm')}</b></span><button type="submit" form="kt-form" className="kt-b" disabled={busy}>{T('Review my order')}</button></div> : null}

      {saved.length || favs.length ? <section className="kt kt-more"><div className="sp-wrap">
        {saved.length ? shelf(fmt(saved.length) + ' ' + T('parts waiting'), T('Saved for later'), saved, T('Move to cart')) : null}
        {favs.length ? shelf(fmt(favs.length) + ' ' + T(favs.length === 1 ? 'part' : 'parts'), T('Parts you starred'), favs, T('Add to cart')) : null}
      </div></section> : null}
      {pv ? (
        <div className="kt-veil kt-hold" onClick={(e) => { if (e.target === e.currentTarget) setPv(false); }}>
          {/* what they see is what the team gets: the same paper as the PDF */}
          <div className="kt-pv" role="dialog" aria-modal="true" aria-label={T('Preview your order')}>
            <div className="kt-pv-h"><img src="/assets/se-logo-128.webp" alt="" width={50} height={50} /><span><b>SAM ELECTRONICS</b><small>{T('Al Murar, Deira, Dubai, UAE')}</small></span><span className="kt-pv-no"><b>{T('Order request')}</b><small dir="ltr">{new Date().toLocaleDateString('en-GB', { day: '2-digit', month: 'short', year: 'numeric', timeZone: 'Asia/Dubai' })}</small></span><button type="button" className="kt-x" autoFocus aria-label={T('Close')} data-close="" onClick={() => setPv(false)}><Ic d="M6 6l12 12M18 6 6 18" s={16} /></button></div>
            <div className="kt-pv-b">
              <div className="kt-pv-to"><span><small>{T('For')}</small><b>{form.name}</b><em dir="ltr">{form.phone}</em><em dir="ltr">{form.email}</em></span><span><small>{T('Delivery')}</small><b>{T(({ pickup: 'Pick up in Deira', uae: 'Delivery in the UAE', world: 'Worldwide' } as const)[del])}</b>{del !== 'pickup' ? <em>{form.address}, {form.country}</em> : null}</span><span><small>{T('Payment')}</small><b>{T(toConfirm || pay === 'whatsapp' ? 'Confirm first, pay after' : pay === 'cash' ? 'Cash or card in the shop' : 'Bank transfer')}</b></span></div>
              <ul className="kt-pv-l">{lines.map(({ l, p }) => <li key={p.id}><span className="kt-pic"><img src={p.img} alt="" /></span><span><b>{ptitle(p)}</b><span className="kt-meta"><GradeTag g={p.grade} name={p.gradeName} />{p.makerName ? <span>{p.makerName}</span> : null}{p.colour ? <span>{p.colour}</span> : null}<span>{T(p.warranty)} {T('warranty')}</span><code dir="ltr">{p.id}</code></span></span><em>{l.qty} × {fixed(p) ? aed(unit(p), false) : T('To confirm')}</em><strong>{fixed(p) ? aed(unit(p) * l.qty, false) : '—'}</strong></li>)}</ul>
              <dl className="kt-pv-s"><div><dt>{T('Subtotal')}</dt><dd>{aed(sub, false)}</dd></div>{disc > 0 ? <div><dt>{T('Coupon')} {cp!.code}</dt><dd>−{aed(disc, false)}</dd></div> : null}<div><dt>{T('Delivery')}</dt><dd>{del === 'world' ? T('Quoted') : ship ? aed(ship, false) : T('Free')}</dd></div><div><dt>{T('VAT 5%')}</dt><dd>{aed(vat, false)}</dd></div><div className="tot"><dt>{T('Total')}</dt><dd>{aed(total, false)}</dd></div>{toConfirm ? <small>+ {toConfirm} {toConfirm === 1 ? T('item to confirm') : T('items to confirm')}</small> : null}</dl>
              {form.note ? <p className="kt-pv-n"><small>{T('Note')}</small>{form.note}</p> : null}
              <div className={'ck-msg' + (showMsg ? ' open' : '')}><button type="button" className="ck-msg-t" aria-expanded={showMsg} onClick={() => setShowMsg((x) => !x)}>{T('The message our team receives')}<span aria-hidden="true">{showMsg ? '−' : '+'}</span></button>{showMsg ? <div className="ck-msg-b" dir="ltr">{fmtMsg(listMsg(T('given when sent')))}</div> : null}</div>
            </div>
            <div className="kt-pv-f"><div className="kt-pv-via"><small>{T('Send by')}</small>{chBar(via, setVia)}</div><div className="kt-pv-a"><button type="button" className="kt-b soft" onClick={() => setPv(false)}>{T('Edit')}</button><button type="button" className={'kt-b big v-' + via} disabled={busy} onClick={place}>{busy ? T('Sending…') : via === 'web' ? T('Send to our team') : T('Send by') + ' ' + viaName(via)}</button></div></div>
          </div>
        </div>
      ) : null}
    </>
  );
}
