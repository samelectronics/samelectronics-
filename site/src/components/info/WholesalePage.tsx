'use client';
// P4 · WHOLESALE (/wholesale): information and invitation only (owner). Buying happens in the shop: approved trade
// accounts simply see both prices on every part. This page explains who it is for, what you get, how approval works,
// the Sam Supply card, bulk quotes and export, and takes the application (#apply → backend.apply, reviewed in the Control Room).
import React, { useEffect, useState } from 'react';
import { backend, useMe } from '@/lib/backend';
import { waCard } from '@/lib/catalog';
import HowTo from '@/components/site/HowTo';
import { PageHero, T, useRise } from '@/components/site/ui';
import { AppTracker, markSent } from './WholesaleBits';
import { SupplyHero, PersonalVsTrade, ListQuote, SupplyLadder, TradeLedger } from './WholesaleLab';
import { openChatChoice } from '@/components/site/ChatChoice';
import PaperActs from '@/components/site/PaperActs';

export default function WholesalePage() {
  const [me] = useMe(), [done, setDone] = useState(false), [err, setErr] = useState('');
  const [f, setF] = useState({ company: '', name: '', email: '', phone: '', country: 'United Arab Emirates', kind: 'Repair shop', volume: 'AED 10,000 – 50,000', licence: '', cats: [] as string[], note: '' });
  useEffect(() => { if (me) setF((x) => ({ ...x, name: x.name || me.name, email: x.email || me.email, phone: x.phone || me.phone || '' })); }, [me]);
  useRise();
  const appNo = 'SG-' + String(f.company.length * 37 + 1000).slice(-4);
  const set = (k: keyof typeof f) => (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement>) => setF({ ...f, [k]: e.target.value });
  const submit = async (e: React.FormEvent) => { e.preventDefault(); const r = await backend.apply({ type: 'wholesale', name: f.name, email: f.email, phone: f.phone, data: { company: f.company, country: f.country, kind: f.kind, volume: f.volume, licence: f.licence, categories: f.cats.join(', '), note: f.note } }); if (r.ok) { markSent(f.company); window.dispatchEvent(new CustomEvent('se:trade-app')); setDone(true); } else setErr(T(r.error)); };
  return (
    <>
      <PageHero eb={T('WHOLESALE · TRADE ACCOUNTS')} title={T('Stock up.')} accent={T('Cost down.')} crumb={[[T('Wholesale')]]} seed={71}
        sub={T('For repair shops, traders and exporters. Get approved once and the shop shows you two prices on every part: the price for everyone, and yours.')}
        right={<SupplyHero />}>
        <div className="sp-acts"><a className="sp-btn" href="#apply">{T('Apply for a trade account')}</a><a className="sp-btn ghost" href="/shop">{T('Browse the shop')}</a></div>
      </PageHero>

      {/* CC p71-73: re-planned from scratch; no Home pieces (pallets, globe, repair film, boxes) */}
      <section className="sp-sec w"><div className="sp-wrap">
        <div className="sp-head" data-rise><div><span className="sp-eb">{T('PERSONAL OR TRADE')}</span><h2 className="sp-h2">{T('Same shop. Two ways to buy.')}</h2><p className="sp-p">{T('Fixing your own phone? A personal account is all you need. Buying for a shop, a stall or an export order? The trade account changes what you pay and how we work with you.')}</p></div></div>
        <PersonalVsTrade />
      </div></section>

      <section id="list" className="sp-sec g"><div className="sp-wrap">
        <div className="sp-head" data-rise><div><span className="sp-eb">{T('PASTE YOUR LIST')}</span><h2 className="sp-h2" style={{ color: '#fff' }}>{T('Your parts list, priced in seconds.')}</h2><p className="sp-p">{T('Type or paste the list you would send us on WhatsApp. Each line is matched to a real part on our shelves, with stock and both prices.')}</p></div></div>
        <ListQuote />
      </div></section>

      <section className="sp-sec y"><div className="sp-wrap">
        <div className="sp-head" data-rise><div><span className="sp-eb">{T('SAM SUPPLY · THE TRADE CARD')}</span><h2 className="sp-h2">{T('The more you trade, the more it opens.')}</h2><p className="sp-p">{T('Your Sam Supply card starts at Node the day you are approved. Your monthly volume moves it up; drag to see where your shop lands.')}</p></div></div>
        <SupplyLadder />
      </div></section>

      <section className="sp-sec g"><div className="sp-wrap">
        <div className="sp-head" data-rise><div><span className="sp-eb">{T('THE TRADE LEDGER')}</span><h2 className="sp-h2" style={{ color: '#fff' }}>{T('Supplying repair shops since 2003.')}</h2><p className="sp-p">{T('The trade has carried this shop since our first counter in Deira. Same management, every year since.')}</p></div></div>
        <TradeLedger />
      </div></section>

      <section className="sp-sec y"><div className="sp-wrap">
        <HowTo eb="HOW IT WORKS" title="Four screens to trade prices." steps={[
          { t: 'Create your account', d: 'In My Bench, with your company profile.', url: '/account?signup=1', screen: { h: 'Create your account', rows: ['Company name', 'E-mail', 'Password'], btn: 'Create account' } },
          { t: 'Apply here', d: 'Trade licence and a few details.', url: '/wholesale#apply', screen: { h: 'Apply for a trade account', rows: ['Trade licence number', 'Monthly volume'], btn: 'Send application' } },
          { t: 'We verify and approve', d: 'Usually within one working day, by e-mail and WhatsApp.', url: '/account', screen: { h: 'Your application', btn: 'Approved', done: 'Trade prices on' } },
          { t: 'Shop with your price', d: 'Both prices on every part, and your Sam Supply card.', url: '/shop', screen: { h: 'Sam Supply', card: 'grid', btn: 'Shop with trade prices' } },
        ]} />
      </div></section>

      <section id="apply" className="sp-sec w"><div className="sp-wrap wh-apply">
        <div data-rise>
          <span className="sp-eb">{T('APPLY')}</span><h2 className="sp-h2">{T('Apply for a trade account')}</h2>
          <p className="sp-p">{T('Our management team reviews every application by hand. We reply by e-mail and WhatsApp.')}</p>
          {!done ? <div style={{ marginBottom: 14 }}><AppTracker /></div> : null}
          {!me ? <div className="sp-note" style={{ background: 'rgba(255,255,255,.55)' }}>{T('Tip: create your account first so the approval is linked to it.')} <a href="/account?next=trade">{T('Create account')}</a></div> : null}
          <div className="wl-quick"><a className="sp-btn ghost" href="#list">{T('Just need a quote? Paste your list')} <i>↑</i></a><button type="button" className="sp-btn ghost" onClick={() => openChatChoice(waCard('Bulk quote', [['Request', 'Trade prices for my list'], ['My list', '…']]), 'Bulk quote')}>{T('Message the trade desk')}</button></div>
        </div>
        {done ? <div style={{ display: 'grid', gap: 14 }}><AppTracker /><div className="sp-card" data-rise><b className="sp-h3">{T('Application received.')}</b><p className="sp-p">{T('Thank you. We will review it and reply within one working day.')}</p><PaperActs paper={() => ({ doc: T('Trade application'), no: appNo, facts: [[T('Company name'), f.company], [T('Your name'), f.name], [T('E-mail'), f.email], [T('Phone'), f.phone], [T('Country'), f.country], [T('Business type'), T(f.kind)], [T('Trade licence number'), f.licence], [T('Monthly volume (estimate)'), f.volume], [T('What do you buy most?'), f.cats.map((c) => T(c)).join(', ')]], blocks: [{ h: T('Anything else?'), b: f.note }], qr: '/wholesale#apply', notes: [T('This is your own copy. Our team already has it.')] })} /></div></div> : (
          <form className="sp-card wh-form wf2-console" onSubmit={submit} data-rise>
            <span className="wf2-con-h" style={{ gridColumn: '1 / -1' }}><b>{T('TRADE APPLICATION')}</b><small className="mono">{appNo}</small></span>
            <label className="sp-field">{T('Company name')}<input required value={f.company} onChange={set('company')} /></label>
            <label className="sp-field">{T('Your name')}<input required value={f.name} onChange={set('name')} /></label>
            <label className="sp-field">{T('E-mail')}<input required type="email" value={f.email} onChange={set('email')} /></label>
            <label className="sp-field">{T('Phone (WhatsApp)')}<input required value={f.phone} onChange={set('phone')} /></label>
            <label className="sp-field">{T('Country')}<input value={f.country} onChange={set('country')} /></label>
            <label className="sp-field">{T('Business type')}<select value={f.kind} onChange={set('kind')}>{['Repair shop', 'Trader', 'Exporter', 'Retailer', 'Corporate'].map((k) => <option key={k}>{T(k)}</option>)}</select></label>
            <label className="sp-field">{T('Trade licence number')}<input value={f.licence} onChange={set('licence')} /></label>
            <label className="sp-field">{T('Monthly volume (estimate)')}<select value={f.volume} onChange={set('volume')}>{['Under AED 10,000', 'AED 10,000 – 50,000', 'AED 50,000 – 150,000', 'AED 150,000 – 400,000', 'Above AED 400,000'].map((k) => <option key={k}>{k}</option>)}</select></label>
            <div className="sp-field" style={{ gridColumn: '1 / -1' }}>{T('What do you buy most?')}<span className="wh-cats">{['Screens', 'Batteries', 'Flex cables', 'Back covers', 'Frames', 'Cameras', 'Small parts', 'Tools'].map((c) => <button key={c} type="button" className={'sp-chip' + (f.cats.includes(c) ? ' on' : '')} onClick={() => setF({ ...f, cats: f.cats.includes(c) ? f.cats.filter((x) => x !== c) : [...f.cats, c] })}>{T(c)}</button>)}</span></div>
            <label className="sp-field" style={{ gridColumn: '1 / -1' }}>{T('Anything else?')}<textarea value={f.note} onChange={set('note')} /></label>
            {err ? <small style={{ color: '#9B1C20' }}>{err}</small> : null}
            <button type="submit" className="sp-btn dark" style={{ gridColumn: '1 / -1' }}>{T('Send application')}</button>
          </form>
        )}
      </div></section>
    </>
  );
}
