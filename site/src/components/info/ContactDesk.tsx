'use client';
// CC p108-111 (CT1-CT5) · Contact, re-planned. The old switchboard grid is gone. In its place:
//   ContactDesk     "What do you need?": pick a topic and the desk lights the best way to reach us, with a ready-made
//                   message; every channel carries a live LED from the opening hours and how fast it usually answers
//   VisitWeek       the counter: the week's hours with today lit (no time bar, CT1), a photo frame for the shop front
//   Marketplaces    Sam Electronics on Amazon and Noon (CT5, logos from the owner)
//   PrivacyDoors    three doors (copy, correct, delete), the path a request takes, and the policy shelf (CT4)
import React, { useEffect, useState } from 'react';
import { T } from '@/components/site/ui';
import { shopStatus, dubai } from '@/lib/shopStatus';
import { backend } from '@/lib/backend';
import { waCard } from '@/lib/catalog';
import PaperActs from '@/components/site/PaperActs';

type Cn = { phone?: string; tel?: string; mobile?: string; wa?: string; email?: string };
type Hours = Record<string, number[][]>;

function useHours() {
  const [now, setNow] = useState(() => Date.now()), [hours, setHours] = useState<Hours | null>(null);
  useEffect(() => {
    const W = window as unknown as { SE_DATA?: { hours: Hours } };
    const tick = () => { setNow(Date.now()); if (W.SE_DATA) setHours(W.SE_DATA.hours); };
    tick(); const iv = window.setInterval(tick, 15000); return () => window.clearInterval(iv);
  }, []);
  return { now, hours, s: hours ? shopStatus(hours, now) : null };
}

const P: Record<string, string> = {
  wa: 'M20.5 11.6A8.5 8.5 0 0 1 8 19l-4.5 1.3L4.8 16A8.5 8.5 0 1 1 20.5 11.6zM9 8.5c.3 2.8 3.2 5.7 6 6l1.2-1.4-2-1-1 .8a5 5 0 0 1-2.6-2.6l.8-1-1-2z',
  call: 'M5 4h4l2 5-2.5 1.5a11 11 0 0 0 5 5L15 13l5 2v4a2 2 0 0 1-2 2A16 16 0 0 1 3 6a2 2 0 0 1 2-2z',
  visit: 'M12 22s7-6.2 7-12a7 7 0 0 0-14 0c0 5.8 7 12 7 12zM12 12.5a2.5 2.5 0 1 0 0-5 2.5 2.5 0 0 0 0 5z',
  chat: 'M4 5h16v11H8l-4 4zM8 9h8M8 12h5',
  sam: 'M8 3h8a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2H8a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2zM10 9h.01M14 9h.01M10 13a3 3 0 0 0 4 0',
  mail: 'M3 6h18v12H3zM3 7l9 6 9-6',
  stock: 'M3 7l9-4 9 4v10l-9 4-9-4zM3 7l9 4 9-4M12 11v10',
  repair: 'M14.7 6.3a4 4 0 0 0-5.4 5.4L3 18l3 3 6.3-6.3a4 4 0 0 0 5.4-5.4l-2.5 2.5-2.5-2.5z',
  bulk: 'M3 21V9l6-4v4l6-4v4l6-4v16zM7 17h2M11 17h2M15 17h2',
  ship: 'M3 13h13V6H3zM16 9h3l2 3v1h-5M6.5 17.5a1.5 1.5 0 1 0 0-.01M17.5 17.5a1.5 1.5 0 1 0 0-.01',
  order: 'M6 3h12v18l-3-2-3 2-3-2-3 2zM9 8h6M9 12h6',
  warranty: 'M12 3l8 3v6c0 4.5-3.4 8.3-8 9-4.6-.7-8-4.5-8-9V6zM9 12l2 2 4-4',
};
const Ic = ({ k, s = 20 }: { k: string; s?: number }) => <svg width={s} height={s} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d={P[k]} /></svg>;

// topic → best channels (first = recommended) + the message we prepare
const TOPICS: { k: string; n: string; best: string[]; msg: string; go?: [string, string] }[] = [
  { k: 'stock', n: 'Stock & prices', best: ['wa', 'chat', 'sam'], msg: 'Hi Sam Electronics, do you have this part in stock, and what is the price?' },
  { k: 'repair', n: 'A repair', best: ['visit', 'wa', 'call'], msg: 'Hi Sam Electronics, I would like to book a repair for my phone.', go: ['/repair#book', 'Book a repair'] },
  { k: 'bulk', n: 'Bulk or trade', best: ['wa', 'mail', 'call'], msg: 'Hi Sam Electronics, I would like a trade quote for a parts list.', go: ['/wholesale#list', 'Paste your list'] },
  { k: 'ship', n: 'Shipping abroad', best: ['wa', 'mail'], msg: 'Hi Sam Electronics, can you ship an order to my country?', go: ['/worldwide', 'Shipping desk'] },
  { k: 'order', n: 'An order I placed', best: ['chat', 'wa', 'call'], msg: 'Hi Sam Electronics, I have a question about my order.', go: ['/account#orders', 'My orders'] },
  { k: 'warranty', n: 'Warranty or return', best: ['visit', 'wa', 'mail'], msg: 'Hi Sam Electronics, I need help with a warranty or a return.', go: ['/complaints', 'File a complaint'] },
];

export function ContactDesk({ c }: { c: Cn }) {
  const { now, s } = useHours(), open = !!s?.open, d = dubai(now);
  const clock = String(Math.floor(d.m / 60)).padStart(2, '0') + ':' + String(d.m % 60).padStart(2, '0');
  const [tk, setTk] = useState('stock'), t = TOPICS.find((x) => x.k === tk) || TOPICS[0];
  const wa = 'https://wa.me/' + (c.wa || '971503420015') + '?text=' + encodeURIComponent(T(t.msg));
  const mail = 'mailto:' + (c.email || 'samelectronics.uae@gmail.com') + '?subject=' + encodeURIComponent(T(t.n)) + '&body=' + encodeURIComponent(T(t.msg));
  const lines: { k: string; n: string; v: string; href: string; ext?: boolean; on: boolean; st: string; speed: number; sp: string }[] = [
    { k: 'wa', n: 'WhatsApp · WeChat', v: c.mobile || '+971 50 342 0015', href: wa, ext: true, on: true, st: open ? 'Answering now' : 'Leave a message', speed: open ? 5 : 2, sp: open ? 'Usually minutes' : 'First thing when we open' },
    { k: 'call', n: 'Call the shop', v: c.phone || '+971 4 273 3031', href: 'tel:' + (c.tel || '+97142733031'), on: open, st: open ? 'Line open' : 'Line closed', speed: open ? 5 : 0, sp: open ? 'Straight away' : 'During opening hours' },
    { k: 'visit', n: 'Visit the counter', v: 'Al Murar, Deira', href: '#visit', on: open, st: s ? s.short : '…', speed: open ? 4 : 0, sp: 'Walk in, no appointment' },
    { k: 'chat', n: 'Live chat with the team', v: 'Right on this page', href: '#chat', on: open, st: open ? 'Team online' : 'Replies when we open', speed: open ? 4 : 1, sp: open ? 'Within the hour' : 'Next morning' },
    { k: 'mail', n: 'E-mail', v: c.email || 'samelectronics.uae@gmail.com', href: mail, on: true, st: 'Read every working day', speed: 2, sp: 'Same day' },
    { k: 'sam', n: 'Ask Samsoom', v: 'Our assistant, any time', href: '/samsoom', on: true, st: 'Always on', speed: 5, sp: 'Instant' },
  ];
  const rank = (k: string) => t.best.indexOf(k);
  return (
    <div className="cd" data-rise>
      <div className="cd-bg" aria-hidden="true"><i /><i /><i /><i /></div>
      <div className="cd-l">
        <div className="cd-top"><span className="mono">DXB {clock}</span><span className={'cd-main' + (open ? ' on' : '')}><i />{s ? T(s.short) : '…'}</span></div>
        <span className="cd-eb">{T('THE CONTACT DESK')}</span>
        <h2 className="cd-h">{T('What do you need?')}</h2>
        <p className="cd-p">{T('Pick one. The desk lights the fastest way to reach the right person, with your message already written.')}</p>
        <div className="cd-topics" role="radiogroup" aria-label={T('What do you need?')}>
          {TOPICS.map((x) => <button key={x.k} type="button" role="radio" aria-checked={tk === x.k} className={tk === x.k ? 'on' : ''} onClick={() => setTk(x.k)}><Ic k={x.k} s={18} /><span>{T(x.n)}</span></button>)}
        </div>
        <div className="cd-msg" key={tk}>
          <small>{T('Your message, ready to send')}</small>
          <p>“{T(t.msg)}”</p>
          <span className="cd-msg-a">
            <a className="sp-btn sm" href={wa} target="_blank" rel="noopener noreferrer">{T('Send on WhatsApp')}</a>
            {t.go ? <a className="sp-btn sm ghost" href={t.go[0]}>{T(t.go[1])}</a> : null}
          </span>
        </div>
      </div>
      <div className="cd-r">
        {lines.map((l) => {
          const r = rank(l.k);
          return (
            <a key={l.k} className={'cd-ch k-' + l.k + (l.on ? ' on' : '') + (r === 0 ? ' best' : r > 0 ? ' good' : ' dim')} href={l.href} {...(l.ext ? { target: '_blank', rel: 'noopener noreferrer' } : {})}>
              {r === 0 ? <em className="cd-best">{T('Best for this')}</em> : null}
              <span className="cd-ic"><Ic k={l.k} s={22} /></span>
              <span className="cd-t"><b>{T(l.n)}</b><span className={l.k === 'visit' || l.k === 'chat' || l.k === 'sam' ? '' : 'mono'}>{T(l.v)}</span></span>
              <span className="cd-led"><i />{T(l.st)}</span>
              <span className="cd-speed" aria-label={T(l.sp)}><span className="cd-bars">{[1, 2, 3, 4, 5].map((n) => <i key={n} className={n <= l.speed ? 'f' : ''} style={{ animationDelay: n * 90 + 'ms' }} />)}</span><small>{T(l.sp)}</small></span>
            </a>
          );
        })}
        <a className="cd-cmp" href="/complaints"><span><b>{T('Not happy with something?')}</b><small>{T('File a complaint: every case gets a number and goes to the management team.')}</small></span><em>{T('File a complaint')} →</em></a>
      </div>
    </div>
  );
}

const DAYS = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'];
const hm = (x: number) => String(Math.floor(x / 60) % 24).padStart(2, '0') + ':' + String(x % 60).padStart(2, '0');

export function VisitWeek() {
  const { hours, s } = useHours(), today = s ? s.day : -1;
  const order = [1, 2, 3, 4, 5, 6, 0];
  return (
    <div className="vw">
      <div className="vw-head"><span className={'vw-st ' + (s?.state || '')}><i />{s ? T(s.short) : '…'}</span><small>{T('Dubai time')}</small></div>
      <ul className="vw-days">
        {order.map((d) => {
          const sh = hours?.[d] || [];
          return (
            <li key={d} className={d === today ? 'now' : ''}>
              <b>{T(DAYS[d])}</b>
              <span>{sh.length ? sh.map(([a, b]) => hm(a) + '–' + hm(b)).join(' · ') : T('Closed')}</span>
              {d === today ? <em>{T('Today')}</em> : null}
            </li>
          );
        })}
      </ul>
    </div>
  );
}

export function ShopFrame() {
  return (
    <figure className="vw-frame">
      <span className="vw-awn" aria-hidden="true" />
      <span className="vw-slot">
        <svg viewBox="0 0 24 24" width="30" height="30" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="M4 7h3l2-3h6l2 3h3v12H4z" /><circle cx="12" cy="13" r="4" /></svg>
        <small>{T('The owner’s photo goes here')}</small>
      </span>
      <figcaption><b>{T('Look for the yellow sign')}</b><small>{T('Al Murar, Deira, Dubai. Get directions opens the exact door in Google Maps.')}</small></figcaption>
    </figure>
  );
}

// Store links: search pages until the owner sends the store pages themselves
const STORES = [
  { k: 'amazon', n: 'Amazon', img: '/icons/amazon.png', href: 'https://www.amazon.ae/s?k=Sam+Electronics', d: 'Parts and accessories with Amazon delivery across the UAE.' },
  { k: 'noon', n: 'Noon', img: '/icons/noon.png', href: 'https://www.noon.com/uae-en/search/?q=sam%20electronics', d: 'Shop our listings on Noon, with Noon’s own delivery and returns.' },
];
export function Marketplaces() {
  return (
    <div className="mk" data-rise>
      <div className="mk-t"><span className="sp-eb">{T('ALSO ON')}</span><h2 className="sp-h2">{T('Find us on Amazon and Noon.')}</h2><p className="sp-p">{T('Prefer your usual app? Some of our parts are listed there too. Prices and stock are always freshest here and at the counter.')}</p></div>
      <div className="mk-g">
        {STORES.map((x) => (
          <a key={x.k} className={'mk-c k-' + x.k} href={x.href} target="_blank" rel="noopener noreferrer">
            <span className="mk-logo"><img src={x.img} alt={x.n} loading="lazy" /></span>
            <span className="mk-i"><b>{T('Check us out on') + ' ' + x.n}</b><small>{T(x.d)}</small></span>
            <em>↗</em>
          </a>
        ))}
      </div>
    </div>
  );
}

const DOORS: { k: string; n: string; d: string; ic: string; time: string }[] = [
  { k: 'copy', n: 'A copy of my data', d: 'Everything we hold about you, in one file: account, orders, messages and settings.', ic: 'M12 3v12M7 10l5 5 5-5M4 19h16', time: 'Within 7 days' },
  { k: 'correct', n: 'Correct my data', d: 'A wrong name, number or address on an order or your account. Tell us what to change.', ic: 'M4 20h4L19 9l-4-4L4 16zM13 7l4 4', time: 'Within 3 days' },
  { k: 'delete', n: 'Delete my account and data', d: 'We close the account and erase your data. Invoices stay for the time UAE law asks.', ic: 'M4 7h16M9 7V4h6v3M6 7l1 13h10l1-13', time: 'Within 30 days' },
];
const SHELF: [string, string, string][] = [
  ['Terms of sale', 'terms', 'M6 3h9l3 3v15H6zM9 9h6M9 13h6M9 17h4'],
  ['Warranty policy', 'warranty', P.warranty],
  ['Returns & refunds', 'returns', 'M9 14L4 9l5-5M4 9h11a5 5 0 0 1 0 10h-3'],
  ['Shipping policy', 'shipping', P.ship],
  ['Privacy policy', 'privacy', 'M6 10V8a6 6 0 0 1 12 0v2M5 10h14v11H5zM12 14v3'],
  ['Cookies', 'cookies', 'M12 3a9 9 0 1 0 9 9 4 4 0 0 1-5-5 4 4 0 0 1-4-4zM8 13h.01M12 16h.01M15 13h.01'],
  ['Accounts & reviews', 'accounts', 'M12 12a4 4 0 1 0 0-8 4 4 0 0 0 0 8zM4 21a8 8 0 0 1 16 0'],
];

export function PrivacyDoors() {
  const [k, setK] = useState('copy'), [email, setEmail] = useState(''), [st, setSt] = useState<'' | 'busy' | 'ok' | 'err'>(''), [errMsg, setErrMsg] = useState('');
  const door = DOORS.find((x) => x.k === k) || DOORS[0];
  const send = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(email.trim())) { setErrMsg(T('Please type the e-mail of your account.')); return; }
    setErrMsg(''); setSt('busy');
    const r = await backend.send({ name: email, email, topic: 'Privacy request', text: waCard('Privacy request', [['Request', door.n], ['Account', email]]) }).catch(() => ({ ok: false }));
    setSt(r && (r as { ok: boolean }).ok ? 'ok' : 'err');
  };
  return (
    <div className="pd">
      <div className="pd-doors" role="radiogroup" aria-label={T('Request')}>
        {DOORS.map((x, i) => (
          <button key={x.k} type="button" role="radio" aria-checked={k === x.k} className={'pd-door k-' + x.k + (k === x.k ? ' sel' : '')} onClick={() => { setK(x.k); setSt(''); }} data-rise style={{ transitionDelay: i * 90 + 'ms' }}>
            <span className="pd-knob" aria-hidden="true" />
            <span className="pd-ic"><svg width="26" height="26" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d={x.ic} /></svg></span>
            <b>{T(x.n)}</b><small>{T(x.d)}</small>
            <em>{T(x.time)}</em>
          </button>
        ))}
      </div>
      <div className="pd-run" data-rise>
        <ol className="pd-path" aria-label={T('What happens next')}>
          <li className="on"><i>1</i><b>{T('You ask')}</b><small>{T('One form, the e-mail of your account.')}</small></li>
          <li className={st === 'ok' ? 'on' : ''}><i>2</i><b>{T('We check it is you')}</b><small>{T('A message to that e-mail. Nothing happens until you answer.')}</small></li>
          <li><i>3</i><b>{T('Done')}</b><small>{T(door.time)} · {T('we tell you by e-mail')}</small></li>
          <span className="pd-dot" aria-hidden="true" />
        </ol>
        {st === 'ok' ? (
          <div className="pd-ok" role="status"><b>{T('Request received.')}</b><span>{T('We will confirm it is you by e-mail, then act on it.')}</span><PaperActs one paper={() => ({ doc: T('Privacy request'), no: 'PRV-' + Date.now().toString(36).toUpperCase().slice(-6), facts: [[T('Request'), T(door.n)], [T('Account e-mail'), email], [T('Time'), T(door.time)]], notes: [T('We will confirm it is you by e-mail, then act on it.')] })} /></div>
        ) : (
          <form className="pd-form" onSubmit={send} noValidate>
            <label className="sp-field"><span className="au-lb">{T('Account e-mail')} <em className="au-req">*</em></span><input type="email" value={email} onChange={(e) => setEmail(e.target.value)} placeholder="name@gmail.com" aria-invalid={!!errMsg} /></label>
            {errMsg ? <p className="pd-err" role="alert">{errMsg}</p> : null}
            {st === 'err' ? <p className="pd-err" role="alert">{T('We could not send it. Check your connection and try again, or use WhatsApp.')}</p> : null}
            <button type="submit" className="sp-btn" disabled={st === 'busy'}>{st === 'busy' ? T('Sending…') : T('Send request') + ': ' + T(door.n)}</button>
          </form>
        )}
      </div>
      <div className="pd-shelf" data-rise>
        <span className="pd-shelf-h">{T('The rules we keep')}</span>
        <div className="pd-books">{SHELF.map(([n, slug, ic]) => <a key={slug} className="pd-book" href={'/legal#' + slug}><svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d={ic} /></svg><b>{T(n)}</b></a>)}</div>
      </div>
    </div>
  );
}
