'use client';
// R38 · Rank & badges (MB15-MB19). One vocabulary, explained on the page: TOKENS are earned for single actions, a
// BADGE is awarded when every token of a track is collected, and your RANK climbs with the points tokens bring.
// The rank is a battery that fills cell by cell; lessons show the page they teach, not Samsoom ten times; earned tokens
// come first and every token opens its own card with its story and how to get it.
import React, { useEffect, useState } from 'react';
import { T } from '@/components/site/ui';
import Medal, { Rank, Badge } from './Medal';
import MemberCard from './MemberCard';
import { MEDALS, LESSONS, LEVELS, XP, got, startLesson, level } from '@/lib/achievements';
import { Head, Ico, I } from './BenchKit';

export function useMedals() { const [g, setG] = useState<Record<string, number>>({}); useEffect(() => { setG(got()); const f = () => setG(got()); window.addEventListener('se:medal', f); return () => window.removeEventListener('se:medal', f); }, []); return g; }
const TIER = (t: string) => (t === 'platinum' ? 'Platinum' : t === 'gold' ? 'Gold' : t === 'silver' ? 'Steel' : 'Bronze');
const TRACKS: [string, string, string, string][] = [
  ['train', 'Training', 'Samsoom Certified', 'Every lesson finished: you know the site better than most of the team.'],
  ['explore', 'Exploring', 'Pathfinder', 'Every corner of Sam Electronics visited, from the teardown to the shipping desk.'],
  ['shop', 'Shopping', 'Prime Buyer', 'Found, starred, ordered and booked: a customer the counter knows by name.'],
  ['bench', 'Your bench', 'Bench Master', 'Photo, card, company and devices: a bench set up like a pro’s.'],
];
// MB17: each lesson shows the page it teaches
const preview = (id: string): React.ReactNode => ({
  shop: <span className="b3-pv-shop"><i>{T('Search “Redmi Note 12 charging flex”')}</i><span><b /><b /><b /><b /></span></span>,
  bench: <span className="b3-pv-bench"><i /><span><b /><b /><b /></span></span>,
  repair: <span className="b3-pv-rep"><span><b>{T('Screen')}</b><b>{T('Battery')}</b><b>{T('Charging')}</b></span><i>AED 250</i></span>,
  trade: <span className="b3-pv-card"><MemberCard kind="grid" name={T('YOUR SHOP')} no="SG 771 093 2840" level={1} /></span>,
  card: <span className="b3-pv-card"><MemberCard kind="circuit" name={T('YOUR NAME')} no="SC 214 508 2731" level={2} /></span>,
  home: <span className="b3-pv-home"><img src="/assets/se-logo-128.webp" alt="" /><i /><i /></span>,
} as Record<string, React.ReactNode>)[id];

export default function BenchRanks() {
  const g = useMedals(), L = level(g), [open, setOpen] = useState<string | null>(null);
  const have = (k: string) => MEDALS.filter((m) => m.group === k && g[m.id]).length, all = (k: string) => MEDALS.filter((m) => m.group === k).length;
  const badges = TRACKS.filter(([k]) => have(k) === all(k)).length;
  const sorted = [...MEDALS].sort((a, b) => (g[b.id] ? 1 : 0) - (g[a.id] ? 1 : 0) || (g[b.id] || 0) - (g[a.id] || 0));
  const m = open ? MEDALS.find((x) => x.id === open) : null;
  const when = (x: number) => new Date(x).toLocaleDateString(undefined, { day: 'numeric', month: 'short', year: 'numeric' });
  return (
    <>
      <Head k="REWARDS" t="Rank & badges" d="Tokens for what you do, badges for the tracks you finish, and a rank that rises with every point." />
      {/* the rank: a battery, one cell per rank */}
      <div className="b3-rank">
        <div className="b3-rank-l">
          <span className="b3-k">{T('YOUR RANK')} · {L.i + 1} / {LEVELS.length}</span>
          <b className="b3-rank-n">{T(L.name)}</b>
          <span className="b3-rank-x"><b>{L.xp}</b> {T('points')} · <b>{L.tokens}</b> {T('tokens')} · <b>{badges}</b> {T('badges')}</span>
          <small>{L.next ? T('{n} points to {x}').replace('{n}', String(L.next.at - L.xp)).replace('{x}', T(L.next.n)) : T('Top rank reached')}</small>
        </div>
        <div className="b3-batt" aria-label={T(L.name)}>
          {LEVELS.map((l, k) => <span key={l.n} className={k < L.i ? 'full' : k === L.i ? 'cur' + ((L.next ? L.pct : 100) >= 40 ? ' hi' : '') : ''} style={{ ['--f' as string]: k === L.i ? (L.next ? L.pct : 100) + '%' : undefined } as React.CSSProperties}><i /><b>{T(l.n)}</b><small>{l.at}</small></span>)}
          <em aria-hidden="true" />
        </div>
        <ol className="b3-rewards">{LEVELS.map((l, k) => <li key={l.n} className={k <= L.i ? 'on' : ''}><Ico d={k <= L.i ? I.check : I.lock} s={14} /><span><b>{T(l.n)}</b><small>{T(l.reward)}</small></span></li>)}</ol>
      </div>
      <div className="b3-vocab">
        <span><Medal tier="silver" size={34} /><b>{T('Tokens')}</b><small>{T('One for each thing you do. Bronze +10, Steel +25, Gold +60, Platinum +120 points.')}</small></span>
        <span><Rank on size={34} /><b>{T('Badges')}</b><small>{T('Awarded when every token of a track is yours.')}</small></span>
        <span><span className="b3-vocab-b"><Ico d={I.bolt} s={18} /></span><b>{T('Rank')}</b><small>{T('Climbs with your points. Each rank unlocks a reward.')}</small></span>
      </div>

      <Head k="TRAINING" t="Learn the site in a minute" d="Each lesson opens the real page and walks you through it. Finish one to earn its token." />
      <div className="b3-lessons">
        {LESSONS.map((l) => { const ok = !!g['lesson-' + l.id]; return (
          <div key={l.id} className={'b3-les' + (ok ? ' done' : '')}>
            <span className="b3-pv"><span className="b3-pv-bar"><i /><i /><i /><small>{l.path}</small></span><span className="b3-pv-in">{preview(l.id)}</span><em><Ico d={I.play} s={14} />{l.min}</em></span>
            <span className="b3-les-t"><b>{T(l.t)}</b><p>{T(l.d)}</p></span>
            <span className="b3-les-f"><span className={'b3-les-tok' + (ok ? ' on' : '')}><Medal tier="silver" size={22} on={ok} group="train" />{ok ? T('Token earned') : '+' + XP.silver + ' ' + T('points')}</span>
              <button type="button" className={'sp-btn sm' + (ok ? ' ghost' : '')} onClick={() => startLesson(l.id)}>{ok ? T('Try it again') : T('Try it')} →</button></span>
          </div>
        ); })}
      </div>

      <Head k="BADGES" t="Four tracks, four badges" d="Collect every token of a track to be awarded its badge." />
      <div className="b3-badges">
        {TRACKS.map(([k, tn, bn, story]) => { const h = have(k), a = all(k), on = h === a; return (
          <div key={k} className={'b3-bdg' + (on ? ' on' : '')}>
            <Badge group={k} have={h} of={a} size={92} label={T(bn)} />
            <span><small>{T(tn)}</small><b>{T(bn)}</b><em>{on ? T('Awarded') : h + ' / ' + a + ' ' + T('tokens')}</em><p>{T(story)}</p></span>
            <i className="b3-bdg-bar"><i style={{ width: Math.round((h / Math.max(1, a)) * 100) + '%' }} /></i>
          </div>
        ); })}
      </div>

      <Head k="TOKENS" t="Your tokens" d="Earned first, then the ones still waiting. Tap any token for its story." />
      <div className="b3-toks">
        {sorted.map((x) => { const on = !!g[x.id]; return (
          <button key={x.id} type="button" className={'b3-tok' + (on ? ' on' : '')} onClick={() => setOpen(x.id)}>
            <Medal tier={x.tier} on={on} size={58} group={x.id === 'teardown' ? 'teardown' : x.group} />
            <b>{T(x.t)}</b><small>{on ? when(g[x.id]) : T(TIER(x.tier))}</small><i className={'t-' + x.tier}>+{XP[x.tier]}</i>
          </button>
        ); })}
      </div>
      <div className="b3-future"><Ico d={I.star} s={18} /><span><b>{T('Rewards to claim are coming')}</b><small>{T('Your tokens and rank are kept. When rewards open, the ones you have earned are waiting here to claim.')}</small></span></div>

      {m ? (
        <div className="b3-modal" role="dialog" aria-modal="true" aria-label={T(m.t)} onClick={() => setOpen(null)}>
          <div className={'b3-mcard' + (g[m.id] ? ' on' : '')} onClick={(e) => e.stopPropagation()}>
            <button type="button" className="b3-x" onClick={() => setOpen(null)} aria-label={T('Close')}>×</button>
            <span className="b3-mmed"><Medal tier={m.tier} on={!!g[m.id]} size={128} group={m.id === 'teardown' ? 'teardown' : m.group} /></span>
            <small className="b3-k">{T(TIER(m.tier))} {T('token')} · +{XP[m.tier]} {T('points')}</small>
            <h3>{T(m.t)}</h3>
            <p>{T(m.d)}</p>
            <span className={'b3-mstate' + (g[m.id] ? ' on' : '')}>{g[m.id] ? T('Earned on') + ' ' + when(g[m.id]) : T('Not earned yet')}</span>
            {!g[m.id] && m.path ? <a className="sp-btn" href={m.path}>{T('Go and earn it')} →</a> : null}
          </div>
        </div>
      ) : null}
    </>
  );
}
