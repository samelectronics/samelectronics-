'use client';
// CC p84-87 (SC1-SC3) · Sam Charge, re-planned. The hero shows one card at a time (no broken fan), the Home's
// "Pick up your card" showroom is replaced by a two-question finder that tells you which card is yours and how to get it,
// and a comparison of the three cards side by side.
import React, { useEffect, useState } from 'react';
import MemberCard, { type CardKind } from '@/components/account/MemberCard';
import { openChatChoice } from '@/components/site/ChatChoice';
import { T } from '@/components/site/ui';

const NO: Record<CardKind, string> = { circuit: 'SC 214 508 2731', grid: 'SG 771 093 2840', circle: 'SO 300 112 2903' };
const NAME: Record<CardKind, string> = { circuit: 'Sam Rewards', grid: 'Sam Supply', circle: 'Sam Partner' };
const FOR: Record<CardKind, string> = { circuit: 'For customers', grid: 'For shops and traders', circle: 'By invitation' };

export function CardStack({ name }: { name: string }) {
  const K: CardKind[] = ['circuit', 'grid', 'circle'];
  const [i, setI] = useState(0), [hold, setHold] = useState(false);
  useEffect(() => { if (hold || window.matchMedia('(prefers-reduced-motion: reduce)').matches) return; const t = window.setTimeout(() => setI((x) => (x + 1) % 3), 3400); return () => window.clearTimeout(t); }, [i, hold]);
  return (
    <div className="mx3-stack" onPointerEnter={() => setHold(true)} onPointerLeave={() => setHold(false)}>
      <div className="mx3-deck">
        {K.map((k, j) => <div key={k} className={'mx3-c ' + (j === i ? 'on' : j === (i + 1) % 3 ? 'next' : 'prev')} aria-hidden={j !== i}><MemberCard kind={k} name={name} no={NO[k]} level={0} tilt={j === i} /></div>)}
      </div>
      <div className="mx3-tabs" role="tablist">{K.map((k, j) => <button key={k} type="button" role="tab" aria-selected={j === i} className={j === i ? 'on' : ''} onClick={() => setI(j)}><b>{NAME[k]}</b><small>{T(FOR[k])}</small></button>)}</div>
    </div>
  );
}

/** Two questions, one answer: which card is yours and the exact next step. */
export function CardFinder({ signedIn }: { signedIn: boolean }) {
  const [who, setWho] = useState<'' | 'me' | 'biz'>(''), [lic, setLic] = useState<'' | 'y' | 'n'>('');
  useEffect(() => { if (who === 'me' || lic) import('@/lib/achievements').then((m) => m.unlock('finder')).catch(() => {}); }, [who, lic]);
  const res: CardKind | '' = who === 'me' ? 'circuit' : who === 'biz' && lic === 'y' ? 'grid' : who === 'biz' && lic === 'n' ? 'circuit' : '';
  const why = res === 'grid' ? 'Your trade licence opens the Sam Supply card: trade prices on every part, and a level that follows your monthly volume.' : who === 'biz' ? 'Start with Sam Rewards today: points on every part. Apply for Sam Supply the day your trade licence is ready.' : 'Sam Rewards: register online, your first purchase activates it, and AED 1 = 1 point on parts and repairs.';
  return (
    <div className="mx3-find">
      <div className="mx3-q">
        <div className="mx3-step"><span className="mono">01</span><b>{T('Who do you buy for?')}</b>
          <div className="mx3-opts">{([['me', 'Myself, my family, my own phone'], ['biz', 'A repair shop or a business']] as const).map(([k, l]) => <button key={k} type="button" className={who === k ? 'on' : ''} aria-pressed={who === k} onClick={() => { setWho(k); if (k === 'me') setLic(''); }}>{T(l)}</button>)}</div>
        </div>
        <div className={'mx3-step' + (who === 'biz' ? '' : ' off')}><span className="mono">02</span><b>{T('Do you have a trade licence?')}</b>
          <div className="mx3-opts">{([['y', 'Yes'], ['n', 'Not yet']] as const).map(([k, l]) => <button key={k} type="button" disabled={who !== 'biz'} className={lic === k ? 'on' : ''} aria-pressed={lic === k} onClick={() => setLic(k)}>{T(l)}</button>)}</div>
        </div>
      </div>
      <div className={'mx3-ans' + (res ? ' on' : '')}>
        {res ? (
          <div key={res + who + lic} className="mx3-ans-in">
            <span className="mx3-k mono">{T('YOUR CARD')}</span>
            <div className="mx3-ans-card"><MemberCard kind={res} name={T('Your name here')} no={NO[res]} level={0} /></div>
            <h3>{NAME[res]}</h3>
            <p>{T(why)}</p>
            <div className="mx3-ans-a">{res === 'grid' ? <a className="sp-btn" href="/wholesale#apply">{T('Apply for a Supply card')} <i>→</i></a> : <a className="sp-btn" href={signedIn ? '/account#points' : '/account?signup=1'}>{signedIn ? T('See my card') : T('Register online')} <i>→</i></a>}<a className="sp-btn ghost" href={'#' + res}>{T('All the details')}</a></div>
          </div>
        ) : <div className="mx3-wait"><b>{T('Answer on the left')}</b><small>{T('Two taps and you know which card is yours.')}</small></div>}
      </div>
    </div>
  );
}

const ROWS: [string, string, string, string][] = [
  ['Who it is for', 'Customers', 'Repair shops, traders, exporters', 'Our most loyal customers'],
  ['How you get it', 'Register online; your first purchase activates it', 'Apply with your trade licence; activated by hand', 'By invitation from the management'],
  ['Levels', '5, from Connected to Lightning', '5, from Node to Mainframe', 'One: Sam Partner member'],
  ['How you move up', 'Points: AED 1 = 1 point', 'Your monthly trade volume', 'No levels, no points'],
  ['Best for', 'Repairs and parts for your own phones', 'Trade prices on every part', 'Personal offers nobody else gets'],
];
export function CardCompare() {
  const [hl, setHl] = useState(-1);
  return (
    <div className="mx3-cmp" role="table">
      <div className="mx3-cr head" role="row"><span role="columnheader" />{(['circuit', 'grid', 'circle'] as CardKind[]).map((k, j) => <span key={k} role="columnheader" className={'c' + j + (hl === j ? ' hl' : '')} onPointerEnter={() => setHl(j)} onPointerLeave={() => setHl(-1)}><i className={'mx3-chip k-' + k} aria-hidden="true" /><b>{NAME[k]}</b></span>)}</div>
      {ROWS.map(([k, a, b, c]) => <div key={k} className="mx3-cr" role="row"><span className="mx3-ck mono" role="rowheader">{T(k)}</span>{[a, b, c].map((v, j) => <span key={j} role="cell" className={'c' + j + (hl === j ? ' hl' : '')}>{T(v)}</span>)}</div>)}
    </div>
  );
}

export const askPartner = () => openChatChoice('Sam Partner\n• Request: Please consider me for the Sam Partner loyalty card', 'Sam Partner');
