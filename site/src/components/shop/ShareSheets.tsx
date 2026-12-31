'use client';
// Owner (18 Nov, round 2): "the list pop-up isn't professional; Share should be a clear, clean pop-up like the other
// messages, with the WhatsApp/WeChat idea: a preview of the system message first, your own message, and the link in
// case you want to copy it". Two clean sheets in the Samsoom-card family: Share and Save to a list.
import React, { useEffect, useState } from 'react';
import { createPortal } from 'react-dom';
import { type Product, aed, ptitle, byId } from '@/lib/catalog';
import { store } from '@/lib/store';
import { toast } from '@/components/site/Toaster';
import { T } from '@/components/site/ui';
import { GradeTag } from './Tags';
import { MailChoices } from '@/components/site/MailChoices';

function Sheet({ title, sub, icon, onClose, children }: { title: string; sub?: string; icon: string; onClose: () => void; children: React.ReactNode }) {
  useEffect(() => { const k = (e: KeyboardEvent) => { if (e.key === 'Escape') { e.stopPropagation(); onClose(); } }; window.addEventListener('keydown', k, true); return () => window.removeEventListener('keydown', k, true); }, [onClose]);
  // rendered on the page itself (the product view scrolls and animates, which would trap a fixed layer inside it)
  return createPortal(
    <div className="shs-veil" role="dialog" aria-modal="true" aria-label={title} onClick={(e) => { if (e.target === e.currentTarget) onClose(); }} onFocus={(e) => { const t = e.target as HTMLElement; if (/^(TEXTAREA|INPUT)$/.test(t.tagName)) window.setTimeout(() => t.scrollIntoView({ block: 'center', behavior: 'smooth' }), 280); }}>
      <div className="shs">
        <div className="shs-h"><i className="shs-mark" aria-hidden="true"><svg width="25" height="25" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.1" strokeLinecap="round" strokeLinejoin="round"><path d={icon} /></svg></i><span><b>{title}</b>{sub ? <small>{sub}</small> : null}</span>
          <button type="button" className="shs-x" aria-label={T('Close')} onClick={onClose}><svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round"><path d="M6 6l12 12M18 6L6 18" /></svg></button>
        </div>
        {/* R17 (owner UC p.4 + p.15): every sheet is the Contact pop-up's size, title and two-column layout */}
        <div className="shs-body">{children}</div>
      </div>
    </div>,
    document.body,
  );
}

const Ic = ({ d }: { d: string }) => <svg width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d={d} /></svg>;

/** the part this message is about: its picture, then its name, grade and price (the same box in Share, Report and Save) */
export function PartBox({ img, title, price, grade }: { img?: string; title: string; price?: string; grade?: React.ReactNode }) {
  return <span className="ptb">{img ? <span className="ptb-i" aria-hidden="true"><img src={img} alt="" /></span> : null}<span className="ptb-t"><b>{title}</b>{grade || price ? <span>{grade}{price ? <em>{price}</em> : null}</span> : null}</span></span>;
}

export function ShareSheet({ p, link, onClose }: { p: Product; link: string; onClose: () => void }) {
  // owner R22 #40: "Share must be professional, like the WhatsApp pop-up": the same contact-sheet shell: channel tabs on top,
  // the part as the heading, your own note, a QR of the link, the friendly message preview, then Copy + the big send button
  const sys = T('Hey! Look what I was browsing at the Sam Electronics shop 👀') + '\n\n*' + ptitle(p) + '*\n' + T('Brand') + ': ' + p.brandName + ' · ' + T('Model') + ': ' + p.modelName + ' · ' + T('Type') + ': ' + p.catName + ' · ' + p.gradeName + '\n' + aed(p.price, false) + '\n' + link;
  const [own, setOwn] = useState(''), [ch, setCh] = useState<ShCh>('wa'), [cp, setCp] = useState<'' | 'msg' | 'link'>('');
  useEffect(() => { const k = (e: KeyboardEvent) => { if (e.key === 'Escape') { e.stopPropagation(); onClose(); } }; window.addEventListener('keydown', k, true); return () => window.removeEventListener('keydown', k, true); }, [onClose]);
  const text = (own.trim() ? own.trim() + '\n\n' : '') + sys;
  const copy = async (s: string, what: 'msg' | 'link') => { try { await navigator.clipboard.writeText(s); } catch { /* */ } setCp(what); window.setTimeout(() => setCp(''), 1600); };
  const go = async () => {
    if (ch === 'wa') window.open('https://wa.me/?text=' + encodeURIComponent(text), '_blank', 'noopener');
    else if (ch === 'wc') { try { await navigator.clipboard.writeText(text.replace(/\*/g, '')); } catch { /* */ } toast(T('Copied for WeChat')); }
    else if (ch === 'mail') window.location.href = 'mailto:?subject=' + encodeURIComponent(p.title) + '&body=' + encodeURIComponent(text.replace(/\*/g, ''));
    else { try { const nv: Navigator = navigator; if (typeof nv.share === 'function') await nv.share({ title: p.title, text: own.trim() || p.title, url: link }); else { await nv.clipboard.writeText(link); toast(T('Link copied')); } } catch { /* cancelled */ } }
    onClose();
  };
  const lines = text.replace(/\*/g, '').split('\n').filter((x, i, a) => x || (i > 0 && a[i - 1]));
  return createPortal(
    <div className="wc-veil ct-veil" onClick={(e) => { if (e.target === e.currentTarget) onClose(); }}>
      <div className={'cx2 lit shr ' + ch} role="dialog" aria-modal="true" aria-label={T('Share this part')}>
        <div className="cx2-top">
          <span className="ct-switch" role="tablist">{SH_CH.map(([m, l]) => <button key={m} type="button" role="tab" aria-selected={m === ch} className={'ct-swb ' + m + (m === ch ? ' on' : '')} onClick={() => setCh(m)}>{m === 'more' ? <span className="shr-more-ic" aria-hidden="true"><Ic d="M4 12v7a1 1 0 0 0 1 1h14a1 1 0 0 0 1-1v-7M12 3v13M7 8l5-5 5 5" /></span> : <BrandLogo k={m} />}{T(l)}</button>)}</span>
          <button type="button" className="cx2-x no-fx" aria-label={T('Close')} onClick={onClose}><svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.6" strokeLinecap="round"><path d="M6 6l12 12M18 6 6 18" /></svg></button>
        </div>
        <div className="cx2-main">
          <div className="cx2-heading">
            <span className="cx2-mark rp-mark" aria-hidden="true"><svg viewBox="0 0 24 24" width="27" height="27" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round"><path d="M4 12v7a1 1 0 0 0 1 1h14a1 1 0 0 0 1-1v-7M12 3v13M7 8l5-5 5 5" /></svg></span>
            <span className="cx2-ht"><h2 className="cx2-h">{T('Share this part')}</h2><small className="rp-sub">{T('Send it to a friend, a colleague or your shop.')}</small></span>
          </div>
          <div className="cx2-destination">
            <div className="cx2-val ptb-w"><small>{T('The part')}</small><PartBox img={p.img} title={ptitle(p)} price={aed(p.price, false)} grade={<GradeTag g={p.grade} name={p.gradeName} size="sm" />} /></div>
          </div>
          <label className="cx2-note shr-own"><small>{T('Add your own message (optional)')}</small><textarea rows={3} maxLength={300} value={own} onChange={(e) => setOwn(e.target.value)} placeholder={T('e.g. This is the screen we need for the shop')} /></label>
          <div className="cx2-qr shr-qr">
            <span className="cx2-qrw"><QrCode text={link} logo={ch === 'wa' || ch === 'wc' ? <BrandLogo k={ch} /> : ch === 'mail' ? <span className="qr-mail"><Ic d="M3 6h18v12H3zM3 7l9 6 9-6" /></span> : <img className="shr-qr-se" src="/assets/se-logo-128.webp" alt="" />} /></span>
            <span className="cx2-qrt"><b>{T('Scan with your phone')}</b><small>{T('Opens this part')}</small>
              <button type="button" className={'shr-cl' + (cp === 'link' ? ' ok' : '')} onClick={() => copy(link, 'link')}>{cp === 'link' ? '✓ ' + T('Copied') : T('Copy link')}</button></span>
          </div>
          <div className="cx2-sys shr-sys">
            <small className="cx2-sys-h"><svg width="11" height="11" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.4" aria-hidden="true"><path d="M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z" /></svg>{T('The message')}</small>
            <div className="cx2-pv">{lines.map((ln, i) => <span key={i} className="ct-pl">{i === 0 && own.trim() ? <b>{ln}</b> : ln}</span>)}</div>
          </div>
        </div>
        <div className="cx2-acts">
          <button type="button" className="cx2-b" onClick={() => copy(text.replace(/\*/g, ''), 'msg')}>{cp === 'msg' ? T('Copied') + ' ✓' : T('Copy message')}</button>
          <button type="button" className={'cx2-b go ' + (ch === 'more' ? 'web' : ch)} onClick={go}>{ch === 'more' ? <Ic d="M4 12v7a1 1 0 0 0 1 1h14a1 1 0 0 0 1-1v-7M12 3v13M7 8l5-5 5 5" /> : <BrandLogo k={ch} />}{T(ch === 'wa' ? 'Send on WhatsApp' : ch === 'wc' ? 'Copy for WeChat' : ch === 'mail' ? 'Send by e-mail' : 'Share with another app')}</button>
        </div>
      </div>
    </div>,
    document.body,
  );
}
type ShCh = 'wa' | 'wc' | 'mail' | 'more';
const SH_CH: [ShCh, string][] = [['wa', 'WhatsApp'], ['wc', 'WeChat'], ['mail', 'E-mail'], ['more', 'More apps']];
import QrCode from '@/components/site/QrCode';

// owner (CC p.58): a list can be given its own icon, so the long-term lists are easy to tell apart
export const LIST_ICONS: Record<string, string> = {
  bolt: 'M13 2L4 14h7l-1 8 9-12h-7z', wrench: 'M14.7 6.3a4 4 0 0 0-5 5L3 18l3 3 6.7-6.7a4 4 0 0 0 5-5l-2.5 2.5-2.4-.6-.6-2.4z',
  box: 'M21 8l-9-5-9 5v8l9 5 9-5zM3 8l9 5 9-5M12 13v8', truck: 'M2 6h11v9H2zM13 9h4l3 3v3h-7zM6 18a1.5 1.5 0 1 0 0 .01M17 18a1.5 1.5 0 1 0 0 .01',
  star: 'M12 3l2.7 5.6 6.1.9-4.4 4.3 1 6.1L12 17l-5.4 2.9 1-6.1L3.2 9.5l6.1-.9z', tag: 'M3 12V3h9l9 9-9 9zM7.5 7.5h.01',
  flag: 'M5 21V4M5 4h11l-2 4 2 4H5', home: 'M3 11l9-8 9 8M5 10v10h14V10',
};
export function ListIcon({ k, size = 16 }: { k?: string; size?: number }) { return <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.9" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d={LIST_ICONS[k || 'tag'] || LIST_ICONS.tag} /></svg>; }
export function ListSheet({ p, kits, onClose }: { p: Product; kits: { name: string; ids: string[]; icon?: string; note?: string }[]; onClose: () => void }) {
  // R36 J14 (owner: redesign Save to list: "create new list" on its own, a search, open in My Bench, a separate area for the
  // lists made, and a "No lists" state with Samsoom). The part sits on top; your lists below (searchable once there are a
  // few); making a new list is its own step.
  const [nm, setNm] = useState(''), [sh, setSh] = useState<string | null>(null), [ic, setIc] = useState('bolt'), [ds, setDs] = useState('');
  const [q, setQ] = useState(''), [mk, setMk] = useState(!kits.length);
  const shk = sh ? kits.find((k) => k.name === sh) : null;
  if (shk) return <ListShareSheet name={shk.name} ids={shk.ids} onClose={() => setSh(null)} />;
  // owner (CC p.47, A54): a list left without a name is named automatically with the date, so it can be found later
  const autoName = (T('Parts list') + ' · ' + new Date().toLocaleDateString('en-GB', { day: 'numeric', month: 'short', year: 'numeric', timeZone: 'Asia/Dubai' })).slice(0, 40);
  const flip = (name: string) => { const had = kits.find((k) => k.name === name)?.ids.includes(p.id); store.toList(name, p.id); toast((had ? T('Removed from') : T('Added to')) + ' ' + name, had ? 'off' : 'ok'); };
  const shown = q.trim() ? kits.filter((k) => (k.name + ' ' + (k.note || '')).toLowerCase().includes(q.trim().toLowerCase())) : kits;
  return (
    <Sheet icon="M6 3h12v18l-6-4.5L6 21z" title={T('Save to a list')} onClose={onClose}>
      <PartBox img={p.img} title={ptitle(p)} price={aed(p.price, false)} grade={<GradeTag g={p.grade} name={p.gradeName} size="sm" />} />
      <div className="shs-area">
        <div className="shs-area-h"><b>{T('Your lists')}</b>{kits.length ? <em>{kits.length}</em> : null}</div>
        {kits.length > 2 ? <label className="shs-find"><Ic d="M11 18a7 7 0 1 0 0-14 7 7 0 0 0 0 14zM20 20l-3.5-3.5" /><input value={q} onChange={(e) => setQ(e.target.value)} placeholder={T('Search my lists')} aria-label={T('Search my lists')} /></label> : null}
        {kits.length ? (
          shown.length ? <div className="shs-lists">
            {shown.map((k) => { const on = k.ids.includes(p.id); return (
              <button type="button" key={k.name} className={'shs-row' + (on ? ' on' : '')} aria-pressed={on} onClick={() => flip(k.name)}>
                <em className="shs-ico"><ListIcon k={k.icon} /></em><i aria-hidden="true">{on ? <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="3.2" strokeLinecap="round" strokeLinejoin="round"><path d="M5 12.5l4.5 4.5L19 7.5" /></svg> : null}</i>
                <span><b>{k.name}</b>{k.note ? <small className="shs-note">{k.note}</small> : null}<small>{k.ids.length} {T(k.ids.length === 1 ? 'part' : 'parts')}</small></span>
                {k.ids.length ? <span role="button" tabIndex={0} className="shs-rsh" aria-label={T('Share this list')} title={T('Share this list')} onClick={(e) => { e.stopPropagation(); setSh(k.name); }} onKeyDown={(e) => { if (e.key === 'Enter') { e.stopPropagation(); setSh(k.name); } }}><Ic d="M4 12v7a1 1 0 0 0 1 1h14a1 1 0 0 0 1-1v-7M12 3v13M7 8l5-5 5 5" /></span> : null}
              </button>
            ); })}
          </div> : <p className="shs-none sm">{T('No list matches')} “{q}”</p>
        ) : (
          <div className="shs-empty"><img src="/assets/samsoom/sam-12.webp" alt="" /><span><b>{T('No lists yet')}</b><small>{T('Make one for each job or order, e.g. “Shop order June”.')}</small></span></div>
        )}
      </div>
      {mk ? (
        <form className="shs-new shs-mk" onSubmit={(e) => { e.preventDefault(); const n = nm.trim() || autoName; store.toList(n, p.id, ic, ds); toast(T('Added to') + ' ' + n); setNm(''); setDs(''); setMk(false); }}>
          <div className="shs-area-h"><b>{T('Create a new list')}</b>{kits.length ? <button type="button" className="shs-mk-x" onClick={() => setMk(false)}>{T('Cancel')}</button> : null}</div>
          <div className="shs-icons" role="radiogroup" aria-label={T('Pick an icon for the list')}>{Object.keys(LIST_ICONS).map((k) => <button type="button" key={k} role="radio" aria-checked={ic === k} className={ic === k ? 'on' : ''} onClick={() => setIc(k)}><ListIcon k={k} size={18} /></button>)}</div>
          <input className="shs-in" value={nm} onChange={(e) => setNm(e.target.value)} placeholder={autoName} aria-label={T('New list name')} maxLength={40} />
          <input className="shs-in" value={ds} onChange={(e) => setDs(e.target.value)} placeholder={T('Short description (optional)')} aria-label={T('Short description (optional)')} maxLength={80} />
          <button type="submit" className="shs-b y">{T('Create')}</button>
        </form>
      ) : <button type="button" className="shs-mk-open" onClick={() => setMk(true)}><span aria-hidden="true">+</span>{T('Create a new list')}</button>}
      <a className="shs-all shs-bench" href="/account#saved"><Ic d="M4 5h16v14H4zM4 9h16M9 5v14" />{T('Open in My Bench')}<span aria-hidden="true">→</span></a>
    </Sheet>
  );
}

// owner (18 Nov): "share a whole list": the same sheet for a list, so a shop can send a full order on WhatsApp in one tap
export function ListShareSheet({ name, ids, onClose }: { name: string; ids: string[]; onClose: () => void }) {
  const ps = ids.map(byId).filter(Boolean) as Product[];
  const total = ps.reduce((a, p) => a + p.price, 0);
  // owner (19 Nov): "the system message should show full details": every part with model, part, grade, maker, colour,
  // price, reference and link, numbered like an order, then the total and the date
  const host = typeof location !== 'undefined' ? location.origin : '';
  const lines = ps.map((p, i) => `*${i + 1}. ${ptitle(p)}*\n   ${T('Model')}: ${p.modelName || '—'} · ${T('Part')}: ${p.catName}\n   ${T('Grade')}: ${p.gradeName} · ${T('Maker')}: ${p.makerName}${p.colour ? ' · ' + T('Color') + ': ' + p.colour : ''}\n   ${T('Price')}: ${aed(p.price, false)} · ${T('Ref')}: ${p.id}\n   ${host}/shop?p=${p.id}`);
  const [own, setOwn] = useState(''), [ch, setCh] = useState<LsCh>('wa'), [cp, setCp] = useState(false);
  useEffect(() => { const k = (e: KeyboardEvent) => { if (e.key === 'Escape') { e.stopPropagation(); onClose(); } }; window.addEventListener('keydown', k, true); return () => window.removeEventListener('keydown', k, true); }, [onClose]);
  const text = (own.trim() ? own.trim() + '\n\n' : '') + T('Hey there! Here is my parts list from Sam Electronics 🛠️') + '\n\n*' + T('PARTS LIST') + ': ' + name + '*\n━━━━━━━━━━━━\n' + lines.join('\n\n') + '\n\n*' + T('Total') + ': ' + aed(total, false) + '* (' + ps.length + ' ' + T(ps.length === 1 ? 'part' : 'parts') + ')\n_' + new Date().toLocaleString('en-GB', { dateStyle: 'medium', timeStyle: 'short', timeZone: 'Asia/Dubai' }) + ' · Sam Electronics_';
  const count = ps.length + ' ' + T(ps.length === 1 ? 'part' : 'parts'), plain = text.replace(/\*/g, '');
  const copy = async () => { try { await navigator.clipboard.writeText(plain); } catch { /* */ } setCp(true); window.setTimeout(() => setCp(false), 1600); };
  const go = async () => {
    if (ch === 'wa') window.open('https://wa.me/?text=' + encodeURIComponent(text), '_blank', 'noopener');
    else if (ch === 'wc') { try { await navigator.clipboard.writeText(plain); } catch { /* */ } toast(T('Copied for WeChat')); }
    else window.dispatchEvent(new CustomEvent('se:livechat', { detail: { text } }));
    onClose();
  };
  // R51 (owner, 31 Dec: "share this list should look similar to the WeChat us pop-ups and those"): the contact pop-up's own shell: channel tabs
  // on top, the mark and the title, the list and your message side by side, a copy to keep, the message as it will arrive, two big buttons
  return createPortal(
    <div className="wc-veil ct-veil" onClick={(e) => { if (e.target === e.currentTarget) onClose(); }}>
      <div className={'cx2 lit shr shl ' + (ch === 'web' ? 'more' : ch)} role="dialog" aria-modal="true" aria-label={T('Share this list')}>
        <div className="cx2-top">
          <span className="ct-switch" role="tablist">{LS_CH.map(([m, l]) => <button key={m} type="button" role="tab" aria-selected={m === ch} className={'ct-swb ' + m + (m === ch ? ' on' : '')} onClick={() => setCh(m)}><BrandLogo k={m} />{T(l)}</button>)}</span>
          <button type="button" className="cx2-x no-fx" aria-label={T('Close')} onClick={onClose}><svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.6" strokeLinecap="round"><path d="M6 6l12 12M18 6 6 18" /></svg></button>
        </div>
        <div className="cx2-main">
          <div className="cx2-heading">
            <span className="cx2-mark rp-mark" aria-hidden="true"><svg viewBox="0 0 24 24" width="27" height="27" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round"><path d="M9 6h11M9 12h11M9 18h11M4 6h.01M4 12h.01M4 18h.01" /></svg></span>
            <span className="cx2-ht"><h2 className="cx2-h">{T('Share this list')}</h2><small className="rp-sub">{T('Send it to a friend, a colleague or your shop.')}</small></span>
          </div>
          <div className="cx2-destination">
            <div className="cx2-val ptb-w"><small>{T('Parts list')}</small>
              <span className="shl-box"><span className="shl-pics" aria-hidden="true">{ps.slice(0, 4).map((p, i) => <img key={p.id + i} src={p.img} alt="" />)}{ps.length > 4 ? <i>+{ps.length - 4}</i> : null}</span>
                <b>{name}</b><span className="shl-sum"><span>{count}</span><em>{aed(total, false)}</em></span></span></div>
          </div>
          <label className="cx2-note shr-own"><small>{T('Add your own message (optional)')}</small><textarea rows={3} maxLength={300} value={own} onChange={(e) => setOwn(e.target.value)} placeholder={T('e.g. Please confirm stock and price')} /></label>
          <div className="cx2-note shl-keep"><small>{T('Keep a copy')}</small>
            <PaperActs paper={() => ({ doc: T('Parts list'), no: name, facts: [[T('Parts'), String(ps.length)]], table: { head: ['#', T('Part'), T('Warranty'), T('Price')], w: [0.06, 0.54, 0.2, 0.2], rows: ps.map((p, i) => partRow(p.id, [String(i + 1), ptitle(p), T(p.warranty || ''), p.price > 0 ? aed(p.price, false) : T('To confirm')])) }, sums: [[T('Total'), aed(total, false), 'tot']], ...cartQr(ps.map((p) => ({ id: p.id, qty: 1 }))), notes: [T('Prices and stock can change until your order is confirmed.')] })} />
            <button type="button" className="shl-cart" onClick={() => { ps.forEach((p) => store.add(p.id)); toast(T('Added to cart') + ' · ' + ps.length); onClose(); }}><Ic d="M6 2 3 6v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2V6l-3-4zM3 6h18M16 10a4 4 0 0 1-8 0" />{T('Add all to cart')}</button>
            <span className="shl-fine">{T('Prices and stock can change until your order is confirmed.')}</span>
          </div>
          <div className="cx2-sys shr-sys">
            <small className="cx2-sys-h"><svg width="11" height="11" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.4" aria-hidden="true"><path d="M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z" /></svg>{T('The message')}</small>
            <div className="cx2-pv shl-pv">{own.trim() ? <b className="own">{own.trim()}</b> : null}
              {ps.map((p, i) => <span key={p.id + i} className="shl-it"><img src={p.img} alt="" /><span><b>{i + 1}. {ptitle(p)}</b><small>{[p.gradeName, p.makerName, p.colour].filter(Boolean).join(' · ')}</small></span><em>{aed(p.price, false)}</em></span>)}
              <span className="shl-tot"><b>{T('Total')}</b><b>{aed(total, false)}</b></span></div>
          </div>
        </div>
        <div className="cx2-acts">
          <button type="button" className="cx2-b" onClick={copy}>{cp ? T('Copied') + ' ✓' : T('Copy message')}</button>
          {ch === 'mail' ? <MailChoices subject={T('Parts list') + ': ' + name} body={text} onDone={onClose} triggerClassName="cx2-b go mail" label="Send by e-mail" />
            : <button type="button" className={'cx2-b go ' + ch} onClick={go}><BrandLogo k={ch} />{T(ch === 'wa' ? 'Send on WhatsApp' : ch === 'wc' ? 'Copy for WeChat' : 'Send to our team')}</button>}
        </div>
      </div>
    </div>,
    document.body,
  );
}
type LsCh = 'wa' | 'wc' | 'mail' | 'web';
const LS_CH: [LsCh, string][] = [['wa', 'WhatsApp'], ['wc', 'WeChat'], ['mail', 'E-mail'], ['web', 'Website']];

// owner (doc 1, Shop): "a report button must be available for any search result or product, and a full continue pop-up for the
// details, like the one we did before". One host listens for `se:report` (from a product, a search result or a card) and opens a
// sheet in the same family as Share: what you are reporting, the reason, your own words, and then the contact sheet sends it.
export type ReportDetail = { id?: string; title: string; price?: string; link?: string; kind?: string; img?: string };
const REASONS = ['Wrong price', 'Wrong photo', 'Wrong model or fit', 'Out of stock but shown', 'Wrong description', 'Something else'];
export const reportThis = (d: ReportDetail) => window.dispatchEvent(new CustomEvent('se:report', { detail: d }));

export function ReportHost() {
  const [d, setD] = useState<ReportDetail | null>(null), [why, setWhy] = useState<string[]>([]), [own, setOwn] = useState(''), [ch, setCh] = useState<RpCh>('web'), [cp, setCp] = useState(false);
  useEffect(() => { const on = (e: Event) => { setWhy([]); setOwn(''); setCh('web'); setCp(false); setD((e as CustomEvent).detail as ReportDetail); }; window.addEventListener('se:report', on); return () => window.removeEventListener('se:report', on); }, []);
  useEffect(() => { if (!d) return; const k = (e: KeyboardEvent) => { if (e.key === 'Escape') setD(null); }; window.addEventListener('keydown', k); return () => window.removeEventListener('keydown', k); }, [d]);
  if (!d) return null;
  const link = d.link || (typeof location !== 'undefined' ? location.href : '');
  // the message goes to our team, so its labels are always English (the customer's own words stay as typed)
  const text = '*Report a problem*\n*About:* ' + d.title + (d.id ? ' (' + d.id + ')' : '') + (d.price ? '\n*Price shown:* ' + d.price : '') + '\n*Reason:* ' + (why.length ? why.join(', ') : '-') + (own.trim() ? '\n*Details:* ' + own.trim() : '') + '\n' + link;
  const close = () => setD(null), ready = why.length > 0 || !!own.trim();
  // owner R20 #18: every report also lands in the Control Room inbox by itself (topic "Report"), whichever way it is sent;
  // "Website chat" needs nothing more, the other channels then open with the same text
  const go = () => { if (!ready) return; import('@/lib/backend').then((m) => m.backend.send({ name: 'Visitor', topic: 'Report', text, from: 'visitor' })).then((r) => { if (!r.ok && ch === 'web') toast(T('We could not send it. Check your connection and try again, or use WhatsApp.')); }).catch(() => { if (ch === 'web') toast(T('We could not send it. Check your connection and try again, or use WhatsApp.')); });
    // the shared "Message sent" notice confirms it; nothing is said to be sent before it is
    if (ch !== 'web') window.dispatchEvent(new CustomEvent('se:contact', { detail: { mode: ch, text } })); close(); };
  const copy = () => { try { navigator.clipboard.writeText(text.replace(/\*/g, '')); } catch { /* */ } setCp(true); window.setTimeout(() => setCp(false), 1600); };
  const lines = text.replace(/\*/g, '').split('\n');
  // owner R21: "keep it identical to the WhatsApp pop-up": the same shell as the contact sheets: channel tabs on top,
  // a big mark + title, two rows of cards, and the footer with Copy message + the big send button in the channel's colour
  return createPortal(
    <div className="wc-veil ct-veil" onClick={(e) => { if (e.target === e.currentTarget) close(); }}>
      <div className={'cx2 lit rpt ' + ch} role="dialog" aria-modal="true" aria-label={T('Report a problem')}>
        <div className="cx2-top">
          <span className="ct-switch" role="tablist">{RP_CH.map(([m, l]) => <button key={m} type="button" role="tab" aria-selected={m === ch} className={'ct-swb ' + m + (m === ch ? ' on' : '')} onClick={() => setCh(m)}><BrandLogo k={m} />{T(l)}</button>)}</span>
          <button type="button" className="cx2-x no-fx" aria-label={T('Close')} onClick={close}><svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.6" strokeLinecap="round"><path d="M6 6l12 12M18 6 6 18" /></svg></button>
        </div>
        <div className="cx2-main">
          <div className="cx2-heading">
            <span className="cx2-mark rp-mark" aria-hidden="true"><svg viewBox="0 0 24 24" width="28" height="28" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round"><path d="M5 21V4" /><path d="M5 4h11l-2 4 2 4H5" fill="currentColor" /></svg></span>
            <span className="cx2-ht"><h2 className="cx2-h">{T('Report a problem')}</h2><small className="rp-sub">{T('Tell us what looks wrong and we will check it.')}</small></span>
          </div>
          <div className="cx2-destination">
            <div className="cx2-val ptb-w"><small>{T('About')}</small><PartBox img={d.img} title={d.title} price={d.price} /></div>
          </div>
          <div className="cx2-note rp-why"><small>{T('What is wrong?')}</small>
            <div className="shs-rs">{REASONS.map((r) => <button key={r} type="button" aria-pressed={why.includes(r)} className={why.includes(r) ? 'on' : ''} onClick={() => setWhy((w) => (w.includes(r) ? w.filter((x) => x !== r) : [...w, r]))}>{T(r)}</button>)}</div>
          </div>
          <label className="cx2-note rp-det"><small>{T('Add the details (optional)')}</small><textarea rows={3} maxLength={400} value={own} onChange={(e) => setOwn(e.target.value)} placeholder={T('e.g. This part fits the A54 5G, not the 4G')} /></label>
          <div className="cx2-sys rp-sys">
            <small className="cx2-sys-h"><svg width="11" height="11" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.4" aria-hidden="true"><rect x="5" y="11" width="14" height="10" rx="2" /><path d="M8 11V7a4 4 0 0 1 8 0v4" /></svg>{T('Added automatically')}</small>
            <div className="cx2-pv">{lines.map((ln, i) => <span key={i} className="ct-pl">{i === 0 ? <b>{ln}</b> : ln}</span>)}</div>
            <p className="rp-auto"><i aria-hidden="true" />{T('Our team is told automatically in the Control Room.')}</p>
            {ready ? <PaperActs one paper={() => ({ doc: T('Report a problem'), no: 'RPT-' + (d.id || 'WEB') + '-' + Date.now().toString(36).toUpperCase().slice(-5), hero: { pic: d.img || '', h: T('About'), t: d.title, d: d.price }, facts: [...(why.length ? [[T('What is wrong?'), why.map((w) => T(w)).join(', ')] as [string, string]] : [])], blocks: own.trim() ? [{ h: T('Details'), b: own.trim() }] : [] })} /> : null}
          </div>
        </div>
        <div className="cx2-acts">
          <button type="button" className="cx2-b" onClick={copy}>{cp ? T('Copied') + ' ✓' : T('Copy message')}</button>
          <button type="button" className={'cx2-b go ' + ch} disabled={!ready} title={ready ? undefined : T('Choose what is wrong first')} onClick={go}><BrandLogo k={ch} />{T(ch === 'web' ? 'Send report' : ch === 'wa' ? 'Send on WhatsApp' : ch === 'wc' ? 'Send on WeChat' : 'Send by e-mail')}</button>
        </div>
      </div>
    </div>,
    document.body,
  );
}
type RpCh = 'web' | 'wa' | 'wc' | 'mail';
const RP_CH: [RpCh, string][] = [['web', 'Website chat'], ['wa', 'WhatsApp'], ['wc', 'WeChat'], ['mail', 'E-mail']];
import BrandLogo from '@/components/site/BrandLogo';

/* A part we do not list yet (every sub-part of the owner's families is findable; those without stock are "On request"):
   the customer asks for it in a few words and sends it through the same channels as Report. */
import { PARTS } from '@/content/catalog';
import { partArt } from '@/lib/subparts';
import PaperActs from '@/components/site/PaperActs';
import { cartQr, partRow } from '@/lib/orderPaper';
const partIdOf = (name: string) => PARTS.find((x) => x.name === name.split(', ')[0])?.id || '';
export function RequestPartHost() {
  const [d, setD] = useState<{ part: string; model?: string; q?: string } | null>(null), [dev, setDev] = useState(''), [qty, setQty] = useState(1), [own, setOwn] = useState('');
  useEffect(() => { const on = (e: Event) => { const x = (e as CustomEvent).detail as { part: string; model?: string; q?: string }; setDev(x.model || ''); setQty(1); setOwn(''); setD(x); }; window.addEventListener('se:request-part', on); return () => window.removeEventListener('se:request-part', on); }, []);
  if (!d) return null;
  const text = '*Part request*\n*Part:* ' + d.part + '\n*Device:* ' + (dev.trim() || '-') + '\n*Quantity:* ' + qty + (own.trim() ? '\n*Notes:* ' + own.trim() : '') + '\n' + (typeof location !== 'undefined' ? location.href : '');
  const close = () => setD(null);
  const go = (mode: string) => { window.dispatchEvent(new CustomEvent('se:contact', { detail: { mode, text } })); close(); };
  return (
    <Sheet icon="M11 18a7 7 0 1 0 0-14 7 7 0 0 0 0 14zM20 20l-3.5-3.5M11 8v6M8 11h6" title={T('Ask for this part')} sub={T('We do not list it yet. Tell us the device and we will confirm stock and price.')} onClose={close}>
      <div className="shs-col">
      <div className="shs-card">{partIdOf(d.part) ? <img className="shs-art" src={partArt(partIdOf(d.part))} alt="" /> : null}<span><b>{T(d.part)}</b><small>{T('On request')}</small></span></div>
      <label className="shs-l" htmlFor="shs-rq-dev">{T('Which device is it for?')}</label>
      <input id="shs-rq-dev" className="shs-in" maxLength={80} value={dev} onChange={(e) => setDev(e.target.value)} placeholder={T('e.g. iPhone 13 Pro or Galaxy A54')} />
      <label className="shs-l">{T('How many?')}</label>
      <div className="rq-qty"><button type="button" aria-label="-" onClick={() => setQty(Math.max(1, qty - 1))}>−</button><b>{qty}</b><button type="button" aria-label="+" onClick={() => setQty(Math.min(99, qty + 1))}>+</button></div>
      <label className="shs-l" htmlFor="shs-rq-n">{T('Add the details (optional)')}</label>
      <textarea id="shs-rq-n" className="shs-in" rows={2} maxLength={300} value={own} onChange={(e) => setOwn(e.target.value)} placeholder={T('e.g. original quality, with frame')} />
      </div>
      <div className="shs-col">
      <label className="shs-l">{T('The message')}</label>
      <div className="shs-msg"><p className="sys" style={{ whiteSpace: 'pre-line' }}>{text.replace(/\*/g, '')}</p></div>
      <label className="shs-l">{T('Send it with')}</label>
      <div className="shs-acts rp-chan">
        {([['web', 'Website chat'], ['wa', 'WhatsApp'], ['wc', 'WeChat'], ['mail', 'E-mail']] as [string, string][]).map(([m, l]) => (
          <button key={m} type="button" className={'shs-b ' + (m === 'web' ? 'wb' : m === 'wa' || m === 'wc' ? m : 'ml') + (m === 'web' ? ' lead' : '')} onClick={() => go(m)}>
            {m === 'wa' || m === 'wc' ? <i className={'ct-ic ' + m} /> : m === 'web' ? <img className="web-ic" src="/icons/webchat-tile.svg?v=33" alt="" aria-hidden="true" /> : <Ic d="M3 6h18v12H3zM3 7l9 6 9-6" />}{m === 'web' ? T('Website chat') : m === 'mail' ? T('E-mail') : l}
          </button>
        ))}
      </div>
      </div>
    </Sheet>
  );
}
