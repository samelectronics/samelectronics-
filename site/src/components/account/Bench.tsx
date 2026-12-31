'use client';
// P3 · MY BENCH, the customer's account. R38 rebuild (owner, MB13-MB34: "so premium, creative and useful; no cheap
// layouts, boxes or icons; sizes consistent"): a hero band with the shop header's energy, a grouped menu with real
// counts, and every tab planned around what the customer came to do. Sections are in the link (#orders, #companies…).
import { orderPaper } from '@/lib/orderPaper';
import Trail from '@/components/site/Trail';
import React, { useEffect, useMemo, useState } from 'react';
import { ListShareSheet } from '@/components/shop/ShareSheets';
import { backend, type Company, type Order, type Thread, type Message, type User } from '@/lib/backend';
import { aed, byId, data, type Product, priceText } from '@/lib/catalog';
import { store, useStore } from '@/lib/store';
import { T } from '@/components/site/ui';
import ModelPhoto from '@/components/shop/ModelPhoto';
import MemberCard, { LEVELS } from './MemberCard';
import NotesPanel from './NotesPanel';
import SoundSettings from '@/components/site/SoundSettings';
import PhoneField, { phoneError, DIAL } from '@/components/site/PhoneField';
import { Repairs, WarrantyCheck, TradeTools } from './BenchTools';
import { Rank } from './Medal';
import BenchRanks, { useMedals } from './BenchRanks';
import { notes } from '@/lib/notes';
import { unlock, level as rankOf } from '@/lib/achievements';
import { Ico, I, NAV, Head, Blank, orderState, type Req, readExtra, saveExtra, type Extra, readCoX, saveCoX, squareImage, ago } from './BenchKit';
import PaperActs from '@/components/site/PaperActs';

const KINDS: [Company['kind'], string][] = [['repair-shop', 'Repair shop'], ['trader', 'Trader'], ['exporter', 'Exporter'], ['retailer', 'Retailer'], ['other', 'Other']];
type Chat = { id: string; title: string; msgs: { t: string; me: boolean }[]; at: number };
const SYS = /^System/i;
const isOrderThread = (t: Thread) => /order/i.test(t.topic) || /ORDER REQUEST/.test(t.last || '');

export default function Bench({ me, refresh }: { me: User; refresh: () => void }) {
  const [sec, setSec] = useState('overview'), [orders, setOrders] = useState<Order[]>([]), [cos, setCos] = useState<Company[]>([]), [threads, setThreads] = useState<Thread[]>([]);
  const [unreadN, setUnreadN] = useState(0), [menu, setMenu] = useState(false);
  const st = useStore(), g = useMedals(), R = rankOf(g);
  useEffect(() => { const h = () => setSec((location.hash.slice(1) || 'overview')); h(); window.addEventListener('hashchange', h); return () => window.removeEventListener('hashchange', h); }, []);
  const load = () => { backend.myOrders().then(setOrders); backend.companies().then(setCos); backend.threads().then(setThreads); };
  useEffect(load, []);
  useEffect(() => { const r = () => setUnreadN(notes().filter((n) => !n.read).length); r(); window.addEventListener('se:notes', r); return () => window.removeEventListener('se:notes', r); }, []);
  useEffect(() => { unlock('first-visit'); if (me.avatar) unlock('avatar'); if (me.card) unlock('card'); }, [me.avatar, me.card]);
  useEffect(() => { if (cos.length) unlock('company'); if (orders.length) unlock('order'); }, [cos.length, orders.length]);
  const go = (s: string) => { history.replaceState(null, '', '#' + s); setSec(s); setMenu(false); window.scrollTo({ top: 0, behavior: 'smooth' }); };
  const first = me.name.split(' ')[0] || me.name;
  const spent = orders.reduce((a, o) => a + o.total, 0), pts = me.points || Math.round(spent);
  const lv = me.card ? LEVELS[me.card.kind] : LEVELS.circuit, NEXT = [1000, 5000, 15000, 40000], level = NEXT.filter((n) => pts >= n).length;
  // MB21: every order, whichever way it was sent: placed orders, plus order requests that reached the team as messages
  const reqs: Req[] = useMemo(() => [
    ...orders.map((o) => ({ id: o.id, no: o.no, at: o.createdAt, title: o.lines.length + ' ' + T(o.lines.length === 1 ? 'part' : 'parts'), lines: o.lines.map((l) => ({ qty: l.qty, title: l.title, grade: l.grade, amt: l.unit * l.qty })), total: o.total, order: o, ...orderState(o) })),
    ...threads.filter(isOrderThread).map((t) => ({ id: t.id, no: t.topic.split(' · ')[0], at: t.at, title: T('Sent as a message'), lines: [], thread: t, state: (t.status === 'closed' ? 'done' : t.status === 'waiting' ? 'ok' : 'req') as Req['state'], label: t.status === 'closed' ? 'Closed' : t.status === 'waiting' ? 'Answered' : 'Requested' })),
  ].sort((a, b) => b.at - a.at), [orders, threads]);
  const msgUnread = threads.filter((t) => !SYS.test(t.topic)).reduce((a, t) => a + (t.unread || 0), 0);
  const cartN = st.cart.reduce((a, l) => a + l.qty, 0);
  const count: Record<string, number> = { orders: reqs.filter((r) => r.state === 'req').length, saved: cartN, messages: msgUnread, notifications: unreadN, devices: st.devices.length };
  const red = new Set(['messages', 'notifications']);
  const label = NAV.flatMap((n) => n.items).find((x) => x[0] === sec)?.[1] || 'Overview';

  return (
    <div className="b3" data-no-glow="">
      {/* MB1: the bench opens like the shop does: a cinematic band, your name, your numbers */}
      <header className="b3-hero">
        <div className="b3-hero-bg" aria-hidden="true"><i /><i /></div>
        <div className="sp-wrap b3-hero-in">
          <Trail label={T('Breadcrumb')} steps={[[T('Home'), '/'], [T('My Bench'), () => go('overview')], ...(sec !== 'overview' ? [[T(label)] as [string]] : [])]} />
          <div className="b3-hero-row">
            <label className="b3-av" title={T('Change your photo')}>
              {me.avatar ? <img src={me.avatar} alt="" /> : <span>{(me.name || me.email).slice(0, 1).toUpperCase()}</span>}
              <input type="file" accept="image/*" hidden onChange={async (e) => { const f = e.target.files?.[0]; if (!f) return; await backend.updateMe({ avatar: await squareImage(f) }); refresh(); }} />
              <i className="b3-av-cam" aria-hidden="true"><Ico d="M4 8h3l2-3h6l2 3h3v11H4zM12 16.5a3.5 3.5 0 1 0 0-7 3.5 3.5 0 0 0 0 7z" s={12} /></i>
              {/* MB18: your rank rides on your photo */}
              <em className="b3-av-rank" title={T(R.name)}><Rank on size={26} /></em>
            </label>
            <div className="b3-hello">
              <span className="b3-k">{T('MY BENCH')} · {T(R.name)}</span>
              <h1>{T('Hello')}, {first}.</h1>
              <p>{me.tradeApproved ? T('Trade prices are on. Everything you keep with us, in one place.') : T('Everything you keep with us, in one place.')}</p>
              {/* MB11: always show whose bench this is, with a way out */}
              <small className="b3-who">{T('Signed in as')} <b>{me.email}</b> · <button type="button" onClick={async () => { await backend.signOut(); refresh(); }}>{T('Not you? Sign out')}</button></small>
            </div>
            <div className="b3-stats">
              {([['Orders', reqs.length, 'orders'], ['In your cart', cartN, 'saved'], ['Points', pts, 'points'], ['Tokens', R.tokens, 'medals']] as [string, number, string][]).map(([l, n, s]) => <button key={l} type="button" onClick={() => go(s)}><b>{n.toLocaleString('en-US')}</b><small>{T(l)}</small></button>)}
            </div>
          </div>
        </div>
      </header>

      <div className="sp-wrap b3-body">
        <aside className={'b3-nav' + (menu ? ' open' : '')}>
          <button type="button" className="b3-nav-t" onClick={() => setMenu(!menu)} aria-expanded={menu}><Ico d={NAV.flatMap((n) => n.items).find((x) => x[0] === sec)?.[2] || I.home} /><span>{T(label)}</span><Ico d="M6 9l6 6 6-6" s={14} /></button>
          <div className="b3-nav-in">
            {NAV.map((grp) => (
              <div key={grp.g || 'top'} className="b3-ng">
                {grp.g ? <span className="b3-ng-h">{T(grp.g)}</span> : null}
                {grp.items.map(([id, l, d]) => <button key={id} type="button" className={sec === id ? 'on' : ''} onClick={() => go(id)}><Ico d={d} /><span>{T(l)}</span>{count[id] ? <small className={red.has(id) ? 'red' : ''}>{count[id] > 99 ? '99+' : count[id]}</small> : null}</button>)}
              </div>
            ))}
            <button type="button" className="b3-out" onClick={async () => { await backend.signOut(); refresh(); }}><Ico d={I.out} /><span>{T('Sign out')}</span></button>
          </div>
        </aside>

        <main className="b3-main" key={sec}>
          {sec === 'overview' ? <Overview me={me} reqs={reqs} go={go} pts={pts} level={level} lv={lv} msgUnread={msgUnread} unreadN={unreadN} orders={orders} />
            : sec === 'medals' ? <BenchRanks />
            : sec === 'orders' ? <Orders reqs={reqs} />
            : sec === 'saved' ? <Saved />
            : sec === 'points' ? <Points me={me} pts={pts} level={level} lv={lv} refresh={refresh} orders={orders} />
            : sec === 'companies' ? <Companies me={me} cos={cos} reload={load} />
            : sec === 'repairs' ? <><Head k="SERVICE" t="Repairs & warranty" d="Your repair tickets with their progress, and a warranty check for any order or repair." right={<a className="sp-btn sm" href="/repair">{T('Book a repair')}</a>} /><div className="b3-rep-rules">{([[I.shield, 'Warranty on every repair', 'From the day you collect the phone. Keep the job ticket.'], [I.wrench, 'Tested before it leaves', 'Every repair is checked on the bench before we call you.'], [I.chat, 'Updates on WhatsApp', 'We message you at each step: checked, on the bench, ready.']] as [string, string, string][]).map(([d, t, s]) => <span key={t}><i><Ico d={d} /></i><b>{T(t)}</b><small>{T(s)}</small></span>)}</div><Repairs /><WarrantyCheck orders={orders} /></>
            : sec === 'devices' ? <Devices />
            : sec === 'chats' ? <Chats />
            : sec === 'messages' ? <Messages me={me} threads={threads} reload={load} />
            : sec === 'notifications' ? <><Head k="SERVICE" t="Notifications" d="Everything the bell told you: orders, repairs, stock alerts and offers. Messages from the team are in Messages." right={<button type="button" className="sp-btn sm ghost" onClick={() => go('profile')}>{T('Notification settings')}</button>} /><div className="b3-panel"><NotesPanel /></div></>
            : <Profile me={me} refresh={refresh} />}
        </main>
      </div>
    </div>
  );
}

function Overview({ me, reqs, go, pts, level, lv, msgUnread, unreadN, orders }: { me: User; reqs: Req[]; go: (s: string) => void; pts: number; level: number; lv: string[]; msgUnread: number; unreadN: number; orders: Order[] }) {
  const st = useStore(), x = readExtra();
  const todo: [string, string, string, string][] = [];
  if (msgUnread) todo.push([I.chat, msgUnread + ' ' + T('new replies from the team'), 'messages', 'Read']);
  const waiting = reqs.filter((r) => r.state === 'req').length; if (waiting) todo.push([I.box, waiting + ' ' + T('orders waiting for confirmation'), 'orders', 'See']);
  if (unreadN) todo.push([I.bell, unreadN + ' ' + T('unread notifications'), 'notifications', 'Open']);
  if (!me.phone && !x.whatsapp) todo.push([I.user, T('Add your WhatsApp number so we can reach you'), 'profile', 'Add']);
  if (!st.devices.length) todo.push([I.phone, T('Add the phones you fix: the shop marks every part that fits'), 'devices', 'Add']);
  if (!me.card) todo.push([I.bolt, T('Connect your Sam card to collect points'), 'points', 'Connect']);
  const last = reqs[0];
  return (
    <>
      {todo.length ? (
        <div className="b3-todo">
          <span className="b3-k">{T('NEEDS YOU')}</span>
          {todo.slice(0, 4).map(([d, t, s, a]) => <button key={t} type="button" onClick={() => go(s)}><i><Ico d={d} /></i><span>{t}</span><b>{T(a)} →</b></button>)}
        </div>
      ) : <div className="b3-todo ok"><i><Ico d={I.check} /></i><span>{T('All caught up. Nothing needs you right now.')}</span></div>}
      <div className="b3-ov">
        <div className="b3-tile b3-last">
          <div className="b3-tile-h"><span className="b3-k">{T('LATEST ORDER')}</span><button type="button" className="b3-link" onClick={() => go('orders')}>{T('All orders')} →</button></div>
          {last ? <ReqRow r={last} /> : <Blank icon={I.box} t="No orders yet" d="Orders you place on the site or send us appear here with their status." a="Go to the shop" h="/shop" />}
        </div>
        <button type="button" className="b3-tile b3-cardt" onClick={() => go('points')}>
          <span className="b3-k">{T('YOUR CARD')}</span>
          <MemberCard kind={me.card?.kind || 'circuit'} name={me.name} no={me.card?.no || 'SC ••• ••• ••••'} level={me.card ? me.card.level : Math.min(level, 4)} />
          <span className="b3-cardt-f"><b>{pts.toLocaleString('en-US')}</b> {T('points')} · {T(lv[Math.min(level, lv.length - 1)] || '')}</span>
        </button>
      </div>
      <div className="b3-quick">
        {([[I.search, 'Find My Part', 'Model, part and grade in three taps', () => window.dispatchEvent(new CustomEvent('se:fmp', { detail: {} }))], [I.wrench, 'Book a repair', 'See the price, print your ticket', () => (location.href = '/repair')], [I.chat, 'Message the team', 'Real people, usually within the hour', () => go('messages')], [I.bot, 'Ask Samsoom', 'Our assistant, any time', () => (location.href = '/samsoom')]] as [string, string, string, () => void][]).map(([d, t, s, f]) => <button key={t} type="button" onClick={f}><i><Ico d={d} /></i><b>{T(t)}</b><small>{T(s)}</small></button>)}
      </div>
      <TradeTools me={me} orders={orders} />
    </>
  );
}

function ReqRow({ r, full }: { r: Req; full?: boolean }) {
  const steps = ['Requested', 'Confirmed', 'Ready', 'Collected / Shipped'], k = r.state === 'no' ? -1 : r.state === 'req' ? 0 : r.state === 'done' ? 3 : r.order?.status === 'Ready' ? 2 : 1;
  return (
    <div className={'b3-req s-' + r.state}>
      <div className="b3-req-h"><span className="b3-req-dot" /><b className="mono">{r.no}</b><span className={'b3-pill s-' + r.state}>{T(r.label)}</span><small>{ago(r.at)}</small>{r.total != null ? <b className="b3-req-t">{aed(r.total, false)}</b> : null}</div>
      {r.state === 'no' ? <p className="b3-req-why">{T('Declined')}{r.reason ? ': ' + r.reason : '. ' + T('Message the team to find out why.')}</p> : (
        <ol className="b3-req-steps">{steps.map((s, i) => <li key={s} className={i <= k ? 'on' : ''}><i />{full ? <small>{T(s)}</small> : null}</li>)}</ol>
      )}
      {full && r.lines.length ? <ul className="b3-req-l">{r.lines.map((l, i) => <li key={i}>{r.order?.lines[i] && byId(r.order.lines[i].id) ? <span className="kt-pic b3-pic"><img loading="lazy" decoding="async" src={byId(r.order.lines[i].id)!.img} alt="" /></span> : null}<span>{l.qty} × {l.title}{l.grade ? ' · ' + T(byId(r.order?.lines[i]?.id || '')?.gradeName || l.grade) : ''}</span><b>{l.amt ? aed(l.amt, false) : T('Price to confirm')}</b></li>)}</ul> : null}
      {full ? <span className="b3-req-a">
        {r.thread ? <a className="sp-btn sm ghost" href="#messages">{T('Open the conversation')}</a> : <a className="sp-btn sm wa" href={'https://wa.me/971503420015?text=' + encodeURIComponent('Hi Sam Electronics, about my order ' + r.no)} target="_blank" rel="noopener noreferrer">{T('Ask about this order')}</a>}
        {r.order ? <button type="button" className="sp-btn sm ghost" onClick={() => r.order!.lines.forEach((l) => byId(l.id) && store.add(l.id, l.qty))}>{T('Order again')}</button> : null}
        {r.order ? <PaperActs paper={() => orderPaper(r.order!)} /> : null}
      </span> : null}
    </div>
  );
}

function Orders({ reqs }: { reqs: Req[] }) {
  const [f, setF] = useState<'all' | Req['state']>('all');
  const F: ['all' | Req['state'], string][] = [['all', 'All'], ['req', 'Requested'], ['ok', 'Confirmed'], ['done', 'Completed'], ['no', 'Declined']];
  const shown = reqs.filter((r) => f === 'all' || r.state === f);
  return (
    <>
      <Head k="SHOPPING" t="Orders" d="Every order, whichever way you sent it. Yellow: waiting for us. Green: confirmed. Red: declined, with the reason." right={<a className="sp-btn sm" href="/shop">{T('Go to the shop')}</a>} />
      <div className="b3-filter">{F.map(([k, l]) => { const n = k === 'all' ? reqs.length : reqs.filter((r) => r.state === k).length; return <button key={k} type="button" className={(f === k ? 'on ' : '') + 's-' + k} onClick={() => setF(k)}><i />{T(l)}<small>{n}</small></button>; })}</div>
      {shown.length ? <div className="b3-reqs">{shown.map((r) => <ReqRow key={r.id} r={r} full />)}</div> : <Blank icon={I.box} t={reqs.length ? 'Nothing in this list' : 'No orders yet'} d="Orders you place on the site, on WhatsApp or by e-mail appear here." a="Go to the shop" h="/shop" />}
      <p className="b3-fine">{T('We confirm stock and price before you pay. You get a notification, a sound and an e-mail the moment an order changes.')}</p>
    </>
  );
}

function Saved() {
  const st = useStore(), [shareKit, setShareKit] = useState<string | null>(null); const shk = shareKit ? st.kits.find((k) => k.name === shareKit) : null;
  const lines = st.cart.map((l) => ({ l, p: byId(l.id) })).filter((x) => x.p) as { l: { id: string; qty: number }; p: Product }[];
  const sub = lines.reduce((a, { l, p }) => a + (p.price || 0) * l.qty, 0), unknown = lines.some(({ p }) => !p.price);
  return (
    <>
      <Head k="SHOPPING" t="Cart & saved" d="Your cart with its total, the parts you saved, your stars, your lists and your price alerts." />
      <div className="b3-cart">
        <div className="b3-cart-l">
          {lines.length ? lines.map(({ l, p }) => (
            <div key={p.id} className="b3-ci">
              <a href={'/shop?p=' + p.id} className="b3-ci-img"><img src={p.img} alt="" loading="lazy" /></a>
              <span className="b3-ci-t"><a href={'/shop?p=' + p.id}><b>{p.title}</b></a><small>{p.gradeName}{p.stock_qty > 0 ? ' · ' + T('In stock') : ' · ' + T('On request')}</small></span>
              <span className="b3-qty"><button type="button" aria-label="−" onClick={() => store.qty?.(p.id, Math.max(0, l.qty - 1))}>−</button><b>{l.qty}</b><button type="button" aria-label="+" onClick={() => store.add(p.id)}>+</button></span>
              <b className="b3-ci-p">{p.price ? aed(p.price * l.qty, false) : T('On request')}</b>
              <button type="button" className="b3-ci-x" aria-label={T('Remove')} onClick={() => store.qty?.(p.id, 0)}>×</button>
            </div>
          )) : <Blank icon={I.cart} t="Your cart is empty" d="Parts you add in the shop wait here, on every device you sign in on." a="Go to the shop" h="/shop" />}
        </div>
        <div className="b3-cart-s">
          <span className="b3-k">{T('SUMMARY')}</span>
          <span><small>{T('Parts')}</small><b>{lines.reduce((a, { l }) => a + l.qty, 0)}</b></span>
          <span><small>{T('Subtotal')}</small><b>{aed(sub, false)}</b></span>
          <span><small>{T('VAT 5%')}</small><b>{aed(sub * 0.05, false)}</b></span>
          <span className="tot"><small>{T('Total')}</small><b>{aed(sub * 1.05, false)}</b></span>
          {unknown ? <small className="b3-fine">{T('Some prices are confirmed by the team before you pay.')}</small> : null}
          <a className={'sp-btn' + (lines.length ? '' : ' off')} href="/cart">{T('Checkout')} →</a>
        </div>
      </div>
      <Shelf title="Saved for later" icon={I.box} ids={st.saved} act={['Move to cart', (id) => store.add(id)]} />
      <Shelf title="Stars" icon={I.star} ids={st.favs} act={['Remove star', (id) => store.fav(id)]} />
      {shk ? <ListShareSheet name={shk.name} ids={shk.ids} onClose={() => setShareKit(null)} /> : null}
      {st.kits.map((k) => <Shelf key={k.name} title={k.name} icon={I.box} ids={k.ids} note={k.note} share={() => setShareKit(k.name)} all={() => k.ids.forEach((id) => store.add(id))} act={['Remove', (id) => store.toList(k.name, id)]} />)}
      <Shelf title="Price & stock alerts" icon={I.bell} ids={st.alerts} act={['Stop alert', (id) => store.alert(id)]} note="We message you when the price drops or stock is back." />
    </>
  );
}
function Shelf({ title, icon, ids, act, note, share, all }: { title: string; icon: string; ids: string[]; act: [string, (id: string) => void]; note?: string; share?: () => void; all?: () => void }) {
  const ps = ids.map(byId).filter(Boolean) as Product[];
  return (
    <section className="b3-shelf">
      <div className="b3-shelf-h"><i><Ico d={icon} /></i><b>{T(title)}</b><small>{ps.length}</small><span>{share && ps.length ? <button type="button" className="sp-btn sm ghost" onClick={share}>{T('Share')}</button> : null}{all && ps.length ? <button type="button" className="sp-btn sm" onClick={all}>{T('Add all to cart')}</button> : null}</span></div>
      {note ? <small className="b3-fine">{T(note)}</small> : null}
      {ps.length ? <div className="b3-shelf-g">{ps.map((p) => <div key={p.id} className="b3-pc"><a href={'/shop?p=' + p.id}><img src={p.img} alt="" loading="lazy" /><b>{p.title}</b></a><small>{p.gradeName} · {priceText(p.price)}</small><button type="button" className="b3-link" onClick={() => act[1](p.id)}>{T(act[0])}</button></div>)}</div> : <small className="b3-fine">{T('Nothing here yet.')}</small>}
    </section>
  );
}

function Points({ me, pts, level, lv, refresh, orders }: { me: User; pts: number; level: number; lv: string[]; refresh: () => void; orders: Order[] }) {
  const [kind, setKind] = useState<'circuit' | 'grid' | 'circle'>(me.card?.kind || 'circuit'), [no, setNo] = useState(''), [err, setErr] = useState('');
  const NEXT = [0, 1000, 5000, 15000, 40000], nxt = NEXT[level + 1];
  const link = async (e: React.FormEvent) => { e.preventDefault(); const r = await backend.linkCard(kind, no); if (r.ok) { setErr(''); refresh(); } else setErr(T(r.error)); };
  const hist = orders.filter((o) => o.status !== 'Cancelled').slice(0, 8);
  return (
    <>
      <Head k="REWARDS" t="Points & card" d="AED 1 = 1 point on every part and repair. Your card level charges up as your points do." />
      <div className="b3-pts">
        <div className="b3-pts-card"><MemberCard kind={me.card?.kind || 'circuit'} name={me.name} no={me.card?.no || 'SC ••• ••• ••••'} level={me.card ? me.card.level : Math.min(level, 4)} ghost={!me.card} />{!me.card ? <small className="b3-fine">{T('This is how your card looks once it is connected.')}</small> : null}</div>
        <div className="b3-pts-r">
          <span className="b3-k">{T('YOUR POINTS')}</span>
          <b className="b3-big">{pts.toLocaleString('en-US')}</b>
          <span className="b3-lvl"><b>{T(lv[Math.min(level, lv.length - 1)] || 'Member')}</b>{nxt ? <small>{(nxt - pts).toLocaleString('en-US')} {T('points to')} {T(lv[level + 1] || '')}</small> : <small>{T('Top level reached')}</small>}</span>
          <div className="b3-cells">{lv.slice(0, 5).map((n, i) => <span key={n} className={i < level ? 'full' : i === level ? 'cur' : ''} style={{ ['--f' as string]: i === level && nxt ? Math.max(6, Math.min(100, ((pts - NEXT[level]) / (nxt - NEXT[level])) * 100)) + '%' : undefined } as React.CSSProperties}><i /><small>{T(n)}</small><em>{NEXT[i].toLocaleString('en-US')}</em></span>)}</div>
        </div>
      </div>
      <div className="b3-earn">{([[I.box, 'Parts', 'Every part, in the shop or online: AED 1 = 1 point.'], [I.wrench, 'Repairs', 'The part and the fitting fee both count.'], [I.star, 'Levels', 'Each level unlocks a perk: alerts, early deals, offers.'], [I.shield, 'Never lost', 'Points live in your account, not on the plastic.']] as [string, string, string][]).map(([d, t, s]) => <span key={t}><i><Ico d={d} /></i><b>{T(t)}</b><small>{T(s)}</small></span>)}</div>
      <div className="b3-two">
        <section className="b3-panel">
          <h3 className="b3-h3">{T('Points history')}</h3>
          {hist.length ? <ul className="b3-hist">{hist.map((o) => <li key={o.id}><span><b className="mono">{o.no}</b><small>{new Date(o.createdAt).toLocaleDateString()}</small></span><b>+{Math.round(o.total).toLocaleString('en-US')}</b></li>)}</ul> : <p className="b3-fine">{T('Your first purchase starts the history.')}</p>}
        </section>
        <form className="b3-panel" onSubmit={link} noValidate>
          <h3 className="b3-h3">{me.card ? T('Change the connected card') : T('Connect your card')}</h3>
          <div className="b3-ck">{(['circuit', 'grid', 'circle'] as const).map((k, i) => <button key={k} type="button" className={kind === k ? 'on' : ''} onClick={() => setKind(k)}><i className={'k-' + k} /><b>{['Sam Rewards', 'Sam Supply', 'Sam Partner'][i]}</b><small>{T(['For customers', 'For shops and traders', 'By invitation'][i])}</small></button>)}</div>
          <label className="sp-field">{T('Card number')}<input className="sp-in" value={no} onChange={(e) => setNo(e.target.value.toUpperCase())} placeholder="SC 123 456 2700" required pattern="S[CGO] ?\d{3} ?\d{3} ?\d{4}" title={T('Card numbers look like SC 123 456 2700.')} /></label>
          {err ? <small className="au-fe">{err}</small> : null}
          <span className="b3-row"><button type="submit" className="sp-btn sm">{T('Connect')}</button><a className="b3-link" href="/membership">{T('No card yet? See the three cards')} →</a></span>
        </form>
      </div>
    </>
  );
}

function Companies({ me, cos, reload }: { me: User; cos: Company[]; reload: () => void }) {
  const blank = { name: '', kind: 'repair-shop' as Company['kind'], tradeLicence: '', trn: '', phone: '', email: '', website: '', locations: [] as Company['locations'], note: '' };
  const [ed, setEd] = useState<(typeof blank & { id?: string }) | null>(null), [err, setErr] = useState<Record<string, string>>({}), [x, setX] = useState<{ logo?: string; branches?: 'one' | 'many'; about?: string; since?: string; staff?: string }>({}), [cx, setCx] = useState(readCoX());
  const open = (c: typeof blank & { id?: string }) => { setEd({ ...c, locations: c.locations.length ? c.locations : [{ id: 'l' + Date.now(), label: 'Main shop', address: '', city: '', country: 'United Arab Emirates', main: true }] }); setX(c.id ? cx[c.id] || {} : { branches: 'one' }); setErr({}); };
  const loc = (i: number, k: 'label' | 'address' | 'city' | 'country', v: string) => ed && setEd({ ...ed, locations: ed.locations.map((l, j) => (j === i ? { ...l, [k]: v } : l)) });
  // MB25: numbers are numbers: a TRN is 15 digits, a licence has no stray symbols, the phone matches its country
  const save = async (e: React.FormEvent) => { e.preventDefault(); if (!ed) return; const E: Record<string, string> = {};
    if (ed.name.trim().length < 2) E.name = T('Type the company’s registered name.');
    if (!ed.tradeLicence.trim()) E.lic = T('The trade licence number is needed to verify the company.'); else if (!/^[A-Za-z0-9][A-Za-z0-9\-/ ]{2,24}$/.test(ed.tradeLicence.trim())) E.lic = T('A licence number has letters, digits, dashes or slashes only.');
    if (ed.trn && !/^\d{15}$/.test(ed.trn.replace(/\s/g, ''))) E.trn = T('A UAE TRN has exactly 15 digits.');
    const pe = phoneError(ed.phone); if (pe) E.phone = pe;
    if (ed.email && !/^[^@\s]+@[^@\s]+\.[^@\s]{2,}$/.test(ed.email)) E.email = T('That e-mail address does not look right: it needs an @ and a domain, e.g. name@gmail.com.');
    ed.locations.forEach((l, i) => { if (!l.country.trim() || !l.city.trim()) E['loc' + i] = T('Country and city are needed for every location.'); });
    setErr(E); if (Object.keys(E).length) return;
    const r = await backend.saveCompany(ed); if (r.ok) { saveCoX(r.data.id, x); setCx(readCoX()); setEd(null); reload(); } else setErr({ all: T(r.error) }); };
  const countries = DIAL.map((d) => d[1]);
  return (
    <>
      <Head k="BUSINESS" t="Companies" d="Your business profiles: logo, licence, TRN and every branch. Orders can be placed for a company, and trade prices follow it." right={!ed ? <button type="button" className="sp-btn sm" onClick={() => open({ ...blank })}>+ {T('Register a company')}</button> : null} />
      {ed ? (
        <form className="b3-panel b3-coform" onSubmit={save} noValidate>
          <div className="b3-co-top">
            <label className="b3-logo">{x.logo ? <img src={x.logo} alt="" /> : <span><Ico d={I.build} s={26} /><small>{T('Logo')}</small></span>}<input type="file" accept="image/*" hidden onChange={async (e) => { const f = e.target.files?.[0]; if (f) setX({ ...x, logo: await squareImage(f, 200) }); }} /></label>
            <div><h3 className="b3-h3">{ed.id ? T('Edit company') : T('Register a company')}</h3><small className="b3-fine">{T('Fields marked * are needed to verify the company. We review it within one working day.')}</small></div>
          </div>
          <div className="b3-grid2">
            <label className="sp-field">{T('Company name')} *<input value={ed.name} onChange={(e) => setEd({ ...ed, name: e.target.value })} aria-invalid={!!err.name || undefined} />{err.name ? <small className="au-fe">{err.name}</small> : null}</label>
            <label className="sp-field">{T('Type')} *<select value={ed.kind} onChange={(e) => setEd({ ...ed, kind: e.target.value as Company['kind'] })}>{KINDS.map(([k, l]) => <option key={k} value={k}>{T(l)}</option>)}</select></label>
            <label className="sp-field">{T('Trade licence number')} *<input value={ed.tradeLicence} onChange={(e) => setEd({ ...ed, tradeLicence: e.target.value })} aria-invalid={!!err.lic || undefined} placeholder="e.g. 1234567" />{err.lic ? <small className="au-fe">{err.lic}</small> : null}</label>
            <label className="sp-field">{T('TRN (VAT number)')}<input inputMode="numeric" value={ed.trn} onChange={(e) => setEd({ ...ed, trn: e.target.value.replace(/[^0-9 ]/g, '') })} aria-invalid={!!err.trn || undefined} placeholder="100 1234 5678 9003" />{err.trn ? <small className="au-fe">{err.trn}</small> : null}</label>
            <div className="b3-span"><PhoneField label={T('Company phone (WhatsApp)')} value={ed.phone} onChange={(v) => setEd({ ...ed, phone: v })} bad={!!err.phone} />{err.phone ? <small className="au-fe">{err.phone}</small> : null}</div>
            <label className="sp-field">{T('Company e-mail')}<input type="email" value={ed.email} onChange={(e) => setEd({ ...ed, email: e.target.value })} aria-invalid={!!err.email || undefined} />{err.email ? <small className="au-fe">{err.email}</small> : null}</label>
            <label className="sp-field">{T('Website or social page')}<input value={ed.website} onChange={(e) => setEd({ ...ed, website: e.target.value })} placeholder="instagram.com/yourshop" /></label>
            <label className="sp-field">{T('In business since')}<input inputMode="numeric" maxLength={4} value={x.since || ''} onChange={(e) => setX({ ...x, since: e.target.value.replace(/\D/g, '') })} placeholder="2015" /></label>
            <label className="sp-field">{T('Team size')}<select value={x.staff || ''} onChange={(e) => setX({ ...x, staff: e.target.value })}><option value="">—</option>{['1–2', '3–5', '6–15', '16–50', '50+'].map((v) => <option key={v} value={v}>{v}</option>)}</select></label>
            <label className="sp-field b3-span">{T('About the company')}<textarea rows={2} value={x.about || ''} onChange={(e) => setX({ ...x, about: e.target.value })} placeholder={T('What you repair or sell, and who your customers are')} /></label>
          </div>
          {/* MB26: one shop or several branches; every location needs its country and city */}
          <h4 className="b3-h4">{T('Locations')}</h4>
          <div className="b3-seg">{([['one', 'One location'], ['many', 'Several branches']] as const).map(([k, l]) => <button key={k} type="button" className={(x.branches || 'one') === k ? 'on' : ''} onClick={() => { setX({ ...x, branches: k }); if (k === 'one') setEd({ ...ed, locations: ed.locations.slice(0, 1) }); }}>{T(l)}</button>)}</div>
          {ed.locations.map((l, i) => (
            <div key={l.id} className={'b3-loc' + (err['loc' + i] ? ' bad' : '')}>
              <span className="b3-loc-n"><Ico d={I.pin} s={16} />{i === 0 ? T('Main location') : T('Branch') + ' ' + (i + 1)}</span>
              {(x.branches || 'one') === 'many' ? <input className="sp-in" value={l.label} onChange={(e) => loc(i, 'label', e.target.value)} placeholder={T('Name, e.g. Deira branch')} /> : null}
              <select className="sp-in" value={l.country} onChange={(e) => loc(i, 'country', e.target.value)}>{[...new Set([l.country, ...countries])].filter(Boolean).map((c) => <option key={c} value={c}>{T(c)}</option>)}</select>
              <input className="sp-in" value={l.city} onChange={(e) => loc(i, 'city', e.target.value)} placeholder={T('City') + ' *'} />
              <input className="sp-in b3-loc-a" value={l.address} onChange={(e) => loc(i, 'address', e.target.value)} placeholder={T('Street, building, shop number')} />
              {i > 0 ? <button type="button" className="b3-ci-x" onClick={() => setEd({ ...ed, locations: ed.locations.filter((_, j) => j !== i) })} aria-label={T('Remove')}>×</button> : null}
              {err['loc' + i] ? <small className="au-fe">{err['loc' + i]}</small> : null}
            </div>
          ))}
          {(x.branches || 'one') === 'many' ? <button type="button" className="sp-btn sm ghost" onClick={() => setEd({ ...ed, locations: [...ed.locations, { id: 'l' + Date.now(), label: '', address: '', city: '', country: ed.locations[0]?.country || 'United Arab Emirates', main: false }] })}>+ {T('Add a branch')}</button> : null}
          {Object.keys(err).length ? <div className="sp-note au-err">{err.all || T('Please fix the {n} marked fields.').replace('{n}', String(Object.keys(err).length))}</div> : null}
          <span className="b3-row"><button type="submit" className="sp-btn">{T('Save company')}</button><button type="button" className="sp-btn ghost" onClick={() => setEd(null)}>{T('Cancel')}</button></span>
        </form>
      ) : null}
      {cos.length ? <div className="b3-cos">{cos.map((c) => { const e = cx[c.id] || {}; return (
        <article key={c.id} className="b3-co">
          <div className="b3-co-banner"><span className="b3-co-logo">{e.logo ? <img src={e.logo} alt="" /> : c.name.slice(0, 2).toUpperCase()}</span><span className={'b3-pill ' + (c.approved ? 's-ok' : 's-req')}>{c.approved ? T('Verified') : T('Waiting for review')}</span></div>
          <div className="b3-co-b">
            <h3>{c.name}</h3>
            <small>{T(KINDS.find((k) => k[0] === c.kind)?.[1] || '')}{e.since ? ' · ' + T('since') + ' ' + e.since : ''}{e.staff ? ' · ' + e.staff + ' ' + T('people') : ''}</small>
            {e.about ? <p>{e.about}</p> : null}
            <dl>{c.tradeLicence ? <><dt>{T('Licence')}</dt><dd className="mono">{c.tradeLicence}</dd></> : null}{c.trn ? <><dt>TRN</dt><dd className="mono">{c.trn}</dd></> : null}{c.phone ? <><dt>{T('Phone')}</dt><dd dir="ltr">{c.phone}</dd></> : null}{c.email ? <><dt>{T('E-mail')}</dt><dd>{c.email}</dd></> : null}</dl>
            <div className="b3-co-locs">{c.locations.map((l) => <span key={l.id}><Ico d={I.pin} s={14} />{l.label ? l.label + ' · ' : ''}{l.city}{l.country ? ', ' + T(l.country) : ''}</span>)}</div>
            <span className="b3-row"><button type="button" className="sp-btn sm ghost" onClick={() => open({ ...blank, ...c, tradeLicence: c.tradeLicence || '', trn: c.trn || '', phone: c.phone || '', email: c.email || '', website: c.website || '', note: c.note || '' })}>{T('Edit')}</button><button type="button" className="b3-link" onClick={async () => { await backend.removeCompany(c.id); reload(); }}>{T('Remove')}</button></span>
          </div>
        </article>
      ); })}</div> : !ed ? <Blank icon={I.build} t="No companies yet" d="Buying for a repair shop or a business? Register it once and order for it." a="Register a company" on={() => open({ ...blank })} /> : null}
      {!me.tradeApproved ? <div className="b3-callout"><Ico d={I.bolt} /><span>{T('Buying for a business? Add your company, then apply for trade prices: once approved you see both prices in the shop.')}</span><a className="sp-btn sm" href="/wholesale#apply">{T('Apply for trade prices')}</a></div> : null}
    </>
  );
}

function Devices() {
  const st = useStore(), D = data(), [q, setQ] = useState(''), [brand, setBrand] = useState('');
  const brands = useMemo(() => (D ? D.brands.filter((b) => D.models.some((m) => m.brand_id === b.id)).slice(0, 14) : []), [D]);
  const found = useMemo(() => { if (!D) return []; const t = q.trim().toLowerCase(); return D.models.filter((m) => (!brand || m.brand_id === brand) && (!t || (m.name + ' ' + m.series).toLowerCase().includes(t))).slice(0, brand || t ? 24 : 0); }, [q, brand, D]);
  const has = (id: string) => st.devices.some((d) => d.model_id === id);
  return (
    <>
      <Head k="SHOPPING" t="My devices" d="The phones you own or fix. The shop marks every part that fits them, and Find My Part opens on them." />
      <div className="b3-panel b3-dfind">
        <label className="b3-search"><Ico d={I.search} /><input value={q} onChange={(e) => setQ(e.target.value)} placeholder={T('Search any model, e.g. Galaxy A54 or iPhone 13')} /></label>
        <div className="b3-brands">{brands.map((b) => <button key={b.id} type="button" className={brand === b.id ? 'on' : ''} onClick={() => setBrand(brand === b.id ? '' : b.id)}>{b.name}</button>)}</div>
        {found.length ? <div className="b3-models">{found.map((m) => <button key={m.id} type="button" className={has(m.id) ? 'on' : ''} onClick={() => { store.device({ model_id: m.id, name: m.name }); unlock('device'); }}><ModelPhoto id={m.id} h={54} /><span>{m.name}</span><i><Ico d={has(m.id) ? I.check : I.plus} s={14} /></i></button>)}</div> : <small className="b3-fine">{T('Pick a brand or type a model to add it.')}</small>}
      </div>
      {st.devices.length ? <div className="b3-devs">{st.devices.map((d) => (
        <div key={d.model_id} className="b3-dev">
          <span className="b3-dev-ph"><ModelPhoto id={d.model_id} h={96} /></span>
          <b>{d.name}</b>
          <span className="b3-row"><a className="sp-btn sm" href={'/shop?model=' + d.model_id}>{T('Parts for it')}</a><a className="sp-btn sm ghost" href={'/repair?model=' + d.model_id}>{T('Repair it')}</a></span>
          <button type="button" className="b3-ci-x" aria-label={T('Remove')} onClick={() => store.device(d)}>×</button>
        </div>
      ))}</div> : <Blank icon={I.phone} t="No devices yet" d="Add a phone above: from then on the shop shows which parts fit it." />}
    </>
  );
}

function Chats() {
  const [list, setList] = useState<Chat[]>([]), [seen, setSeen] = useState<Record<string, number>>({});
  useEffect(() => { try { setList(JSON.parse(localStorage.getItem('se-chats') || '[]')); setSeen(JSON.parse(localStorage.getItem('se-chat-seen') || '{}')); } catch { /* */ } }, []);
  const unread = (c: Chat) => { const last = c.msgs[c.msgs.length - 1]; return !!last && !last.me && (seen[c.id] || 0) < c.at; };
  const open = (c: Chat) => { try { localStorage.setItem('se-chat-seen', JSON.stringify({ ...seen, [c.id]: Date.now() })); } catch { /* */ } };
  const n = list.filter(unread).length;
  return (
    <>
      <Head k="SERVICE" t="Samsoom chats" d="Every conversation with Samsoom, our assistant, on this device. Unread answers are marked." right={<a className="sp-btn sm" href="/samsoom">{T('New chat')}</a>} />
      {list.length ? (
        <>
          <div className="b3-chat-sum"><span><b>{list.length}</b><small>{T('chats')}</small></span><span><b>{list.reduce((a, c) => a + c.msgs.length, 0)}</b><small>{T('messages')}</small></span><span className={n ? 'red' : ''}><b>{n}</b><small>{T('unread')}</small></span></div>
          <div className="b3-chats">{list.map((c) => { const u = unread(c), last = c.msgs[c.msgs.length - 1]; return (
            <a key={c.id} className={'b3-chat' + (u ? ' new' : '')} href={'/samsoom?c=' + c.id} onClick={() => open(c)}>
              <i className="b3-chat-i"><Ico d={I.bot} /></i>
              <span><b>{c.title}</b><em>{last ? (last.me ? T('You') + ': ' : 'Samsoom: ') + last.t.slice(0, 110) : ''}</em></span>
              <small>{ago(c.at)}<br />{c.msgs.length} {T('messages')}</small>{u ? <span className="b3-dot" aria-label={T('unread')} /> : null}
            </a>
          ); })}</div>
        </>
      ) : <Blank icon={I.bot} t="No chats yet" d="Ask Samsoom about any part, price or repair. Your chats are kept here." a="Ask Samsoom" h="/samsoom" />}
    </>
  );
}

// MB30: system notices never open a new chat each time: they sit in one read-only "Sam Electronics · System" line
function Messages({ me, threads, reload }: { me: User; threads: Thread[]; reload: () => void }) {
  const [open, setOpen] = useState<string | null>(null), [msgs, setMsgs] = useState<Message[]>([]), [text, setText] = useState(''), [topic, setTopic] = useState('Stock question');
  const people = threads.filter((t) => !SYS.test(t.topic)), sys = threads.filter((t) => SYS.test(t.topic));
  const [sysMsgs, setSysMsgs] = useState<Message[]>([]);
  useEffect(() => { if (open && open !== 'sys') backend.messages(open).then(setMsgs); if (open === 'sys') Promise.all(sys.slice(0, 20).map((t) => backend.messages(t.id))).then((a) => setSysMsgs(a.flat().sort((x, y) => x.at - y.at))); }, [open]); // eslint-disable-line react-hooks/exhaustive-deps
  const send = async (e: React.FormEvent) => { e.preventDefault(); if (!text.trim() || open === 'sys') return; const r = await backend.send({ thread: open || undefined, name: me.name, email: me.email, topic, text }); if (r.ok) { setText(''); setOpen(r.data.thread); backend.messages(r.data.thread).then(setMsgs); reload(); } };
  const cur = people.find((t) => t.id === open);
  return (
    <>
      <Head k="SERVICE" t="Messages" d="Write to the team: real people answer from the shop during opening hours, and you get a notification and an e-mail when they do." />
      <div className="b3-msg">
        <div className="b3-th">
          <button type="button" className={'b3-tt new' + (!open ? ' on' : '')} onClick={() => { setOpen(null); setMsgs([]); }}><i><Ico d={I.plus} /></i><b>{T('New message')}</b></button>
          {sys.length ? <button type="button" className={'b3-tt sys' + (open === 'sys' ? ' on' : '')} onClick={() => setOpen('sys')}><i><img src="/assets/se-logo-128.webp" alt="" /></i><span><b>{T('Sam Electronics · System')}</b><small>{T('Notices about your account. Read only.')}</small></span><em>{sys.length}</em></button> : null}
          {people.map((t) => <button key={t.id} type="button" className={'b3-tt' + (open === t.id ? ' on' : '')} onClick={() => setOpen(t.id)}><i><Ico d={I.chat} /></i><span><b>{T(t.topic.split(' · ')[0])}</b><small>{t.last.replace(/\*/g, '').split('\n')[0].slice(0, 60)}</small></span>{t.unread ? <em className="red">{t.unread}</em> : <span className={'b3-pill ' + (t.status === 'waiting' ? 's-ok' : t.status === 'closed' ? 's-done' : 's-req')}>{t.status === 'waiting' ? T('Answered') : t.status === 'closed' ? T('Closed') : T('Open')}</span>}</button>)}
        </div>
        <div className="b3-conv">
          <div className="b3-conv-h">{open === 'sys' ? <><b>{T('Sam Electronics · System')}</b><small>{T('Automatic notices. Replies are not read here: write a new message instead.')}</small></> : cur ? <><b>{T(cur.topic.split(' · ')[0])}</b><small>{T('The team usually answers within the hour while we are open.')}</small></> : <><b>{T('New message')}</b><small>{T('Pick a topic and write to the team.')}</small></>}</div>
          <div className="b3-ms">
            {open === 'sys' ? sysMsgs.map((m) => <div key={m.id} className="b3-m sys"><p>{m.text.split('━')[0].replace(/\*/g, '').trim()}</p><small>{new Date(m.at).toLocaleString()}</small></div>)
              : !open ? <div className="b3-ms-0"><span className="b3-blank-i"><Ico d={I.chat} s={26} /></span><b>{T('How can the team help?')}</b><span>{T('Stock, orders, repairs, trade or shipping: pick a topic below.')}</span></div>
              : msgs.map((m) => <div key={m.id} className={'b3-m ' + m.from}><small>{m.from === 'staff' ? m.name + ' · Sam Electronics' : T('You')}</small><p>{m.text}</p><small>{new Date(m.at).toLocaleString()}</small></div>)}
          </div>
          {open !== 'sys' ? (
            <form className="b3-send" onSubmit={send}>
              {!open ? <select className="sp-in" value={topic} onChange={(e) => setTopic(e.target.value)}>{['Stock question', 'Order question', 'Repair', 'Trade account', 'Shipping', 'Something else'].map((t) => <option key={t} value={t}>{T(t)}</option>)}</select> : null}
              <input className="sp-in" value={text} onChange={(e) => setText(e.target.value)} placeholder={T('Write a message…')} />
              <button type="submit" className="sp-btn sm">{T('Send')}</button>
            </form>
          ) : null}
        </div>
      </div>
    </>
  );
}

// MB33/MB12/MB34: more about you, how we reach you, and what Samsoom may use to help you
function Profile({ me, refresh }: { me: User; refresh: () => void }) {
  const [f, setF] = useState({ name: me.name, phone: me.phone || '', contactEmail: me.contactEmail || '', country: me.country || '', city: me.city || '', lang: me.lang || 'en' });
  const [x, setX] = useState<Extra>({}), [ok, setOk] = useState(''), [err, setErr] = useState<Record<string, string>>({});
  useEffect(() => setX({ orderMail: true, codeVia: 'email', channel: 'WhatsApp', ...readExtra() }), []);
  const save = async (e: React.FormEvent) => { e.preventDefault(); const E: Record<string, string> = {};
    if (f.name.trim().split(/\s+/).length < 2) E.name = T('Please type your first and last name, letters only.');
    const pe = phoneError(f.phone); if (pe) E.phone = pe;
    if (x.phone2 && phoneError(x.phone2, false)) E.phone2 = phoneError(x.phone2, false);
    if (f.contactEmail && !/^[^@\s]+@[^@\s]+\.[^@\s]{2,}$/.test(f.contactEmail)) E.email = T('That e-mail address does not look right: it needs an @ and a domain, e.g. name@gmail.com.');
    if (!f.country) E.country = T('Please choose your country.');
    setErr(E); if (Object.keys(E).length) return;
    saveExtra(x); const r = await backend.updateMe(f); if (r.ok) { setOk(T('Saved.')); refresh(); window.setTimeout(() => setOk(''), 2200); } };
  const tog = (k: keyof Extra) => <button type="button" role="switch" aria-checked={!!x[k]} className={'b3-sw' + (x[k] ? ' on' : '')} onClick={() => { const n = { ...x, [k]: !x[k] }; setX(n); saveExtra(n); }}><i /></button>;
  return (
    <>
      <Head k="ACCOUNT" t="Profile & settings" d="Your details, how we reach you, and how the site behaves for you." />
      <form className="b3-panel" onSubmit={save} noValidate>
        <h3 className="b3-h3">{T('About you')}</h3>
        <div className="b3-grid2">
          <label className="sp-field">{T('Full name')} *<input value={f.name} onChange={(e) => setF({ ...f, name: e.target.value })} aria-invalid={!!err.name || undefined} />{err.name ? <small className="au-fe">{err.name}</small> : null}</label>
          <label className="sp-field">{T('Sign-in e-mail')}<input value={me.email} disabled /></label>
          <div><PhoneField label={T('WhatsApp number')} value={f.phone} onChange={(v) => setF({ ...f, phone: v })} bad={!!err.phone} />{err.phone ? <small className="au-fe">{err.phone}</small> : null}</div>
          <div><PhoneField label={T('Other phone (optional)')} value={x.phone2 || ''} onChange={(v) => setX({ ...x, phone2: v })} required={false} bad={!!err.phone2} /></div>
          <label className="sp-field">{T('Contact e-mail (if different)')}<input type="email" value={f.contactEmail} onChange={(e) => setF({ ...f, contactEmail: e.target.value })} aria-invalid={!!err.email || undefined} />{err.email ? <small className="au-fe">{err.email}</small> : null}</label>
          <label className="sp-field">{T('Date of birth (optional)')}<input type="date" value={x.dob || ''} onChange={(e) => setX({ ...x, dob: e.target.value })} /><small className="b3-fine">{T('For a birthday offer, nothing else.')}</small></label>
          <label className="sp-field">{T('Country')} *<select value={f.country} onChange={(e) => setF({ ...f, country: e.target.value })} aria-invalid={!!err.country || undefined}><option value="">—</option>{DIAL.map((d) => <option key={d[0]} value={d[1]}>{T(d[1])}</option>)}</select>{err.country ? <small className="au-fe">{err.country}</small> : null}</label>
          <label className="sp-field">{T('City')}<input value={f.city} onChange={(e) => setF({ ...f, city: e.target.value })} /></label>
          <label className="sp-field">{T('What do you do?')}<select value={x.job || ''} onChange={(e) => setX({ ...x, job: e.target.value })}><option value="">—</option>{['I fix my own phones', 'Repair technician', 'Shop owner', 'Trader or exporter', 'Something else'].map((v) => <option key={v} value={v}>{T(v)}</option>)}</select></label>
          <label className="sp-field">{T('Delivery address')}<input value={x.address || ''} onChange={(e) => setX({ ...x, address: e.target.value })} placeholder={T('Street, building, flat')} /></label>
        </div>
        <span className="b3-row"><button type="submit" className="sp-btn">{T('Save changes')}</button>{ok ? <small className="b3-ok"><Ico d={I.check} s={14} />{ok}</small> : null}</span>
      </form>
      <section className="b3-panel">
        <h3 className="b3-h3">{T('How we reach you')}</h3>
        <div className="b3-set">
          <span><b>{T('Preferred channel')}</b><small>{T('Where order and repair updates go first.')}</small></span>
          <div className="b3-seg">{['WhatsApp', 'E-mail', 'Phone call', 'WeChat'].map((c) => <button key={c} type="button" className={x.channel === c ? 'on' : ''} onClick={() => { const n = { ...x, channel: c }; setX(n); saveExtra(n); }}>{T(c)}</button>)}</div>
        </div>
        <div className="b3-set">
          <span><b>{T('Sign-in codes')}</b><small>{T('Codes come by e-mail. Text messages start once an SMS provider is connected.')}</small></span>
          <div className="b3-seg">{([['email', 'E-mail'], ['sms', 'Text message']] as const).map(([k, l]) => <button key={k} type="button" disabled={k === 'sms'} className={x.codeVia === k ? 'on' : ''} onClick={() => { const n = { ...x, codeVia: k }; setX(n); saveExtra(n); }}>{T(l)}{k === 'sms' ? ' · ' + T('soon') : ''}</button>)}</div>
        </div>
        <div className="b3-set"><span><b>{T('Order and repair e-mails')}</b><small>{T('A branded e-mail each time an order or repair changes.')}</small></span>{tog('orderMail')}</div>
        <div className="b3-set"><span><b>{T('Offers and new stock')}</b><small>{T('At most one message a week. Never shared.')}</small></span>{tog('offers')}</div>
        <div className="b3-set"><span><b>{T('Quiet hours')}</b><small>{T('No sounds or pop-ups between 22:00 and 09:00.')}</small></span>{tog('quiet')}</div>
      </section>
      <section className="b3-panel">
        <h3 className="b3-h3">{T('Samsoom')}</h3>
        <div className="b3-set"><span><b>{T('Let Samsoom use my bench')}</b><small>{T('Samsoom may read your devices, orders and saved parts to answer faster, e.g. “parts for my phones”. Only on this device; switch it off at any time.')}</small></span>{tog('samsoomAccess')}</div>
      </section>
      <section className="b3-panel">
        <h3 className="b3-h3">{T('Site settings')}</h3>
        <SoundSettings />
        <div className="b3-set"><span><b>{T('Language')}</b><small>{T('24 languages, Arabic and Urdu right to left.')}</small></span><button type="button" className="sp-btn sm ghost" onClick={() => (window as unknown as { seTour?: () => void }).seTour?.()}>{T('Change language')}</button></div>
        <div className="b3-set"><span><b>{T('Privacy choices')}</b><small>{T('Cookies, memory on this device and what we measure.')}</small></span><button type="button" className="sp-btn sm ghost" onClick={() => window.dispatchEvent(new CustomEvent('se:settings', { detail: 'privacy' }))}>{T('Open')}</button></div>
      </section>
      <section className="b3-panel b3-danger">
        <div className="b3-set"><span><b>{T('Password')}</b><small>{T('Forgot it or want a new one? We e-mail you a reset link.')}</small></span><button type="button" className="sp-btn sm ghost" onClick={() => backend.resetPassword(me.email).then(() => setOk(T('Reset link sent.')))}>{T('Send reset link')}</button></div>
        <div className="b3-set"><span><b>{T('Your data')}</b><small>{T('Ask us for a copy of your data, or to delete your account, at any time.')}</small></span><a className="sp-btn sm ghost" href="/contact#privacy">{T('Privacy requests')}</a></div>
      </section>
    </>
  );
}
