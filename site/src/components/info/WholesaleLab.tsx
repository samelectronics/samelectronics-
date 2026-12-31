'use client';
// CC p71-73 (WT2/WT3) · Wholesale, re-planned. Nothing here is borrowed from Home: the Sam Supply card with its five
// levels, a personal-vs-trade switch, a paste-your-list quote that reads a real parts list against the live catalogue,
// a volume ladder that shows which level a monthly spend reaches, and the trade's own ledger (confirmed history + live stock).
import React, { useEffect, useMemo, useState } from 'react';
import { products, data, aed, type Product } from '@/lib/catalog';
import { lookup } from '@/components/samsoom/brain2';
import MemberCard, { LEVELS } from '@/components/account/MemberCard';
import { openChatChoice } from '@/components/site/ChatChoice';
import { T } from '@/components/site/ui';
import PaperActs from '@/components/site/PaperActs';
import { cartQr, partRow } from '@/lib/orderPaper';

const useProducts = () => { const [l, setL] = useState<Product[]>([]); useEffect(() => { const iv = window.setInterval(() => { const x = products(); if (x.length) { window.clearInterval(iv); setL(x); } }, 90); return () => window.clearInterval(iv); }, []); return l; };

// the Sam Supply levels, the same facts as the membership page
export const SUPPLY: [string, number, string[]][] = [
  ['Node', 0, ['Trade prices on every grade', 'Bulk lists quoted the same day']],
  ['Hub', 10000, ['Trade price tiers', 'Credit on approved orders']],
  ['Network', 50000, ['A dedicated account manager', 'Export paperwork handled']],
  ['Backbone', 150000, ['First pick of incoming shipments', 'Custom stock reserved for you']],
  ['Mainframe', 400000, ['Direct line to management', 'Factory-direct allocations']],
];

/** Hero: the Sam Supply card climbing its five levels. */
export function SupplyHero() {
  const [lv, setLv] = useState(0);
  useEffect(() => { if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return; const iv = window.setInterval(() => setLv((x) => (x + 1) % 5), 2600); return () => window.clearInterval(iv); }, []);
  return (
    <div className="wl-hero" aria-hidden="true">
      <div className="wl-hcard"><MemberCard kind="grid" name="Your shop" no="SG 771 093 2840" level={lv} tilt={false} /></div>
      <div className="wl-hlv">{LEVELS.grid.map((n, i) => <span key={n} className={i === lv ? 'on' : i < lv ? 'past' : ''}><i />{T(n)}</span>)}</div>
    </div>
  );
}

/** Personal or trade: one switch, every difference side by side. */
const ROWS: [string, string, string][] = [
  ['Who it is for', 'Anyone fixing their own phone', 'Repair shops, traders, exporters'],
  ['Prices you see', 'The retail price', 'Retail and your trade price, on every part'],
  ['Minimum order', 'None', 'None: no fixed minimum'],
  ['Bulk lists', 'Ask the team', 'Quoted the same day'],
  ['Payment', 'Pay per order', 'Credit on approved orders (Hub and above)'],
  ['Account manager', 'The shop team', 'A dedicated manager (Network and above)'],
  ['Shipping', 'UAE delivery or pick-up', 'Export paperwork handled, door to door'],
  ['Your card', 'Sam Rewards: points on every dirham', 'Sam Supply: your volume sets your level'],
  ['How to get it', 'Sign up in a minute', 'Apply with your trade licence; approved by hand'],
];
export function PersonalVsTrade() {
  const [tr, setTr] = useState(true);
  return (
    <div className={'wl-pt' + (tr ? ' tr' : '')} data-rise>
      <div className="wl-sw" role="tablist">
        <button type="button" role="tab" aria-selected={!tr} className={!tr ? 'on' : ''} onClick={() => setTr(false)}>{T('Personal account')}</button>
        <button type="button" role="tab" aria-selected={tr} className={tr ? 'on' : ''} onClick={() => setTr(true)}>{T('Trade account')}</button>
        <i className="wl-knob" aria-hidden="true" />
      </div>
      <div className="wl-rows">
        {ROWS.map(([k, p, t], i) => (
          <div key={k} className="wl-r" style={{ ['--i' as string]: i }}>
            <span className="wl-k">{T(k)}</span>
            <span className="wl-v p">{T(p)}</span>
            <span className="wl-v t"><b className="wl-tick" aria-hidden="true">✓</b>{T(t)}</span>
          </div>
        ))}
      </div>
      <div className="wl-pt-f">
        {tr ? <a className="sp-btn" href="#apply">{T('Apply for a trade account')} <i>→</i></a> : <a className="sp-btn" href="/account?signup=1">{T('Create a free account')} <i>→</i></a>}
        <small>{tr ? T('Approved by our management team, usually within one working day.') : T('A personal account is free and takes a minute.')}</small>
      </div>
    </div>
  );
}

/** Paste your list: each line is read against the live catalogue (model, part, grade, quantity). */
const SAMPLE = '20 x iPhone 13 screen\n10 iPhone 12 battery\nGalaxy A54 charging port x 15\n5 Redmi Note 12 back cover';
export function ListQuote() {
  const all = useProducts();
  const [list, setList] = useState(SAMPLE), [per, setPer] = useState(2);
  const rows = useMemo(() => !all.length ? [] : list.split(/\n+/).map((l) => l.trim()).filter(Boolean).slice(0, 40).map((l) => {
    const mq = l.match(/^(\d{1,4})\s*(?:x|×|pcs|pc)?\s+(.+)$/i) || l.match(/^(.+?)\s*(?:x|×|-|,)?\s*(\d{1,4})\s*(?:pcs|pc)?$/i);
    const lead = /^\d/.test(l), qty = mq ? +(lead ? mq[1] : mq[2]) : 1, text = mq ? (lead ? mq[2] : mq[1]) : l;
    const lk = lookup(text), pool = lk.list.filter((x) => x.retail_price > 0);
    const p = pool.find((x) => x.stock_qty >= qty) || pool.find((x) => x.stock_qty > 0) || pool[0] || null;
    return { line: l, qty: Math.max(1, Math.min(9999, qty)), p };
  }), [list, all]);
  const ok = rows.filter((r) => r.p) as { line: string; qty: number; p: Product }[];
  const r = ok.reduce((s, x) => s + x.p.retail_price * x.qty, 0), w = ok.reduce((s, x) => s + (x.p.wholesale_price > 0 ? x.p.wholesale_price : x.p.retail_price) * x.qty, 0);
  const send = () => {
    const txt = 'Trade list\n' + rows.map((x) => x.p ? '• ' + x.qty + ' × ' + x.p.modelName + ' · ' + x.p.catName + ' · ' + x.p.gradeName : '• ' + x.line + ' · (please check)').join('\n') + '\nEstimate at retail: ' + aed(r, false);
    openChatChoice(txt, 'Trade list'); import('@/lib/achievements').then((m) => m.unlock('listquote')).catch(() => {});
  };
  return (
    <div className="wl-q" data-rise>
      <div className="wl-q-in">
        <div className="wl-q-h"><b>{T('Your list')}</b><small>{T('One part per line, with the quantity. Any order of words.')}</small></div>
        <textarea value={list} onChange={(e) => setList(e.target.value)} rows={8} spellCheck={false} aria-label={T('Your list')} />
        <div className="wl-q-acts"><button type="button" className="sp-chip" onClick={() => setList(SAMPLE)}>{T('Example list')}</button><button type="button" className="sp-chip" onClick={() => setList('')}>{T('Clear')}</button></div>
      </div>
      <div className="wl-q-out">
        <div className="wl-q-tab">
          {rows.length ? rows.map((x, i) => (
            <div key={i} className={'wl-q-r' + (x.p ? '' : ' miss')} style={{ ['--i' as string]: i }}>
              <b className="mono">{x.qty}×</b>
              {x.p ? <span><em>{x.p.modelName}</em><small>{T(x.p.catName)} · {x.p.gradeName} · {x.p.stock_qty >= x.qty ? <i className="in">{T('In stock')}</i> : x.p.stock_qty > 0 ? <i className="lo">{T('Part of it in stock')}</i> : <i className="lo">{T('We can order it')}</i>}</small></span> : <span><em>{x.line}</em><small>{T('Not matched: the team will check it')}</small></span>}
              <strong>{x.p ? aed(x.p.retail_price * x.qty, false) : '—'}</strong>
            </div>
          )) : <div className="wl-q-empty">{all.length ? T('Paste or type your list on the left.') : T('Loading parts…')}</div>}
        </div>
        <div className="wl-q-sum">
          <span><small>{T('Everyone pays')}</small><b>{aed(r, false)}</b></span>
          <span className="y"><small>{T('With a trade account')}</small><b>{aed(w, false)}</b></span>
          <label className="wl-q-per"><small>{T('Orders like this per month')}</small><input type="range" min={1} max={12} value={per} onChange={(e) => setPer(+e.target.value)} /><b className="mono">{per}×</b></label>
          <p>{T('You save')} <b>{aed(r - w, false)}</b> {T('per order')} · <b>{aed((r - w) * per * 12, false)}</b> {T('a year')}</p>
          <button type="button" className="sp-btn" disabled={!ok.length} onClick={send}>{T('Send this list for a quote')} <i>→</i></button>
          {ok.length ? <PaperActs one paper={() => ({ doc: T('Parts list'), no: 'TL-' + Date.now().toString(36).toUpperCase().slice(-6), table: { head: ['#', T('Part'), T('Qty'), T('Unit'), T('Total')], w: [0.06, 0.5, 0.08, 0.18, 0.18], rows: rows.map((x, i) => ({ ...(x.p ? partRow(x.p.id, []) : {}), cells: [String(i + 1), x.p ? x.p.modelName + ' · ' + T(x.p.catName) : x.line, String(x.qty), x.p ? aed(x.p.retail_price, false) : T('To confirm'), x.p ? aed(x.p.retail_price * x.qty, false) : ''], ...(x.p ? {} : { sub: T('Not matched: the team will check it') }) })) }, sums: [[T('Total'), aed(r, false), 'tot']], ...cartQr(rows.filter((x) => x.p).map((x) => ({ id: x.p!.id, qty: x.qty }))), notes: [T('Estimates from today\'s prices. The team confirms stock and the final price.')] })} /> : null}
          <small className="wl-q-note">{T('Estimates from today\'s prices. The team confirms stock and the final price.')}</small>
        </div>
      </div>
    </div>
  );
}

/** Volume ladder: drag your monthly spend, see the level it reaches and everything it unlocks. */
const STOPS = [0, 5000, 10000, 25000, 50000, 100000, 150000, 250000, 400000, 600000];
export function SupplyLadder() {
  const [i, setI] = useState(4), v = STOPS[i];
  const lv = SUPPLY.reduce((a, s, k) => (v >= s[1] ? k : a), 0);
  return (
    <div className="wl-lad" data-rise>
      <div className="wl-lad-card">
        <MemberCard kind="grid" name="Your shop" no="SG 771 093 2840" level={lv} />
        <label className="wl-lad-sl"><span>{T('Your monthly trade')}</span><b className="mono">{v ? aed(v, false) : T('Just approved')}{i === STOPS.length - 1 ? '+' : ''}</b>
          <input type="range" min={0} max={STOPS.length - 1} value={i} onChange={(e) => setI(+e.target.value)} aria-label={T('Your monthly trade')} />
        </label>
      </div>
      <ol className="wl-steps">
        {SUPPLY.map(([n, min, perks], k) => (
          <li key={n} className={k < lv ? 'past' : k === lv ? 'on' : ''}>
            <span className="wl-st-n mono">{String(k + 1).padStart(2, '0')}</span>
            <div><b>{T(n)}</b><small>{min ? T('From {x} a month').replace('{x}', aed(min, false)) : T('Approved trade account')}</small></div>
            <ul>{perks.map((p) => <li key={p}>{T(p)}</li>)}</ul>
          </li>
        ))}
      </ol>
    </div>
  );
}

/** The trade's ledger: confirmed history, and what is on the shelves right now. */
export function TradeLedger() {
  const all = useProducts();
  const D = data() as unknown as { history?: { v: string; years: string; title: string; d: string }[]; countries?: { name: string }[] } | null;
  const H = D?.history || [], n = (D?.countries || []).filter((c) => c.name !== 'UAE').length;
  const units = all.reduce((s, p) => s + Math.max(0, p.stock_qty || 0), 0), models = new Set(all.map((p) => p.model_id)).size;
  const yrs = new Date().getFullYear() - 2003;
  return (
    <div className="wl-led" data-rise>
      <div className="wl-led-book">
        <div className="wl-led-h mono"><span>{T('YEAR')}</span><span>{T('ENTRY')}</span></div>
        {H.map((h, k) => <div key={h.v} className="wl-led-r" style={{ ['--i' as string]: k }}><span className="mono">{h.years}</span><span><b>{T(h.title)}</b><small>{T(h.d)}</small></span></div>)}
      </div>
      <div className="wl-led-nums">
        {[[String(yrs), 'years supplying the trade'], [String(n || '—'), 'countries we ship to'], [all.length ? units.toLocaleString('en-US') : '—', 'parts on the shelves today'], [all.length ? String(models) : '—', 'phone models we stock']].map(([b, s]) => <span key={s}><b>{b}</b><small>{T(s)}</small></span>)}
      </div>
    </div>
  );
}
