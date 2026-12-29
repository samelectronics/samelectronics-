'use client';
// Watches what the visitor does and hands out medals (pages visited, language changed, cart, stars, Find My Part,
// Samsoom chat, the teardown watched to the end), and shows a short, quiet toast when one is earned:
// the medal swings in, its name, and a link to see them all in My Bench.
import React, { useEffect, useState } from 'react';
import EdgeTimer from '@/components/site/EdgeTimer';
import { usePathname } from 'next/navigation';
import Medal from './Medal';
import { MEDALS, unlock, visitMedal, level, XP, LEVELS, got } from '@/lib/achievements';
import LiveSam from '@/components/samsoom/LiveSam';
const LEVELS_AT = (i: number) => LEVELS[i].at;
import { T } from '@/components/site/ui';
import { play, playRise } from '@/lib/sound';

// R24 #10 (owner: "the token-unlocked pop-up timer is too fast"): 3.6 s left no time to read the token, the points and the
// level line; now 7 s (still a slim pill that never blocks anything, and it pauses while the pointer is on it)
const MS = 7000;
export default function MedalWatch() {
  const path = usePathname(), [shows, setShows] = useState<string[]>([]), [lv, setLv] = useState<number | null>(null);
  const drop = (id: string) => setShows((a) => a.filter((x) => x !== id));
  useEffect(() => { if (path && !path.startsWith('/staff')) { visitMedal(path); if (path === '/account') { /* the bench itself */ } } }, [path]);
  useEffect(() => { (window as unknown as { __seLvl?: () => { name: string; xp: number } }).__seLvl = () => level(); }, []);
  useEffect(() => {
    const on: [string, (e: Event) => void][] = [
      ['se:lang', () => unlock('polyglot')], ['se:fmp', () => unlock('fmp')], ['se:chat', () => unlock('chat')], ['se:td-done', () => unlock('teardown')],
      ['se:store', (e) => { const s = (e as CustomEvent).detail || {}; if (s.cart?.length) unlock('cart'); if (s.favs?.length) unlock('star'); if (s.devices?.length) unlock('device'); }],
    ];
    on.forEach(([k, f]) => window.addEventListener(k, f));
    let t = 0;
    // the Find My Part panel is a working screen: the medal waits until it is closed so the list stays usable
    const busy = () => !!document.querySelector('.fp-scrim');
    // R36 E2 (owner: "achievement pop-ups sometimes appear at the bottom: always at the top; when several show, the older one sits
    // slightly below the newer one"): a small stack at the top, newest in front, at most three
    // R36 E3 ("the sound must be cinematic"): a short rising swell into the ta-da
    const run = (id: string) => { setShows((a) => [id, ...a.filter((x) => x !== id)].slice(0, 3)); playRise(4, 8); window.setTimeout(() => playRise(6, 8), 110); window.setTimeout(() => play('tada', true), 240);
      // owner (doc 1): when a level is completed, a big, quick, fun pop-up: the tokens fly in and spread, the level, the reward, buttons and a cross
      const md = MEDALS.find((x) => x.id === id), L0 = level(); if (md && L0.i > 0 && L0.xp - XP[md.tier] < LEVELS_AT(L0.i)) window.setTimeout(() => { setLv(L0.i); play('success'); }, 900); };
    const got2 = (e: Event) => { const id = (e as CustomEvent).detail as string; window.clearTimeout(t);
      // the panel mounts a moment after its event, so look again before deciding
      window.setTimeout(() => { if (!busy()) { run(id); return; } const iv = window.setInterval(() => { if (!busy()) { window.clearInterval(iv); run(id); } }, 500); window.setTimeout(() => window.clearInterval(iv), 180000); }, 700); };
    window.addEventListener('se:medal', got2);
    return () => { on.forEach(([k, f]) => window.removeEventListener(k, f)); window.removeEventListener('se:medal', got2); window.clearTimeout(t); };
  }, []);
  const showLv = lv !== null && !path?.startsWith('/staff') ? <LevelShow i={lv} onClose={() => setLv(null)} /> : null;
  if (!shows.length || path?.startsWith('/staff')) return showLv;
  // owner (R11): "something small, not huge, a quicker timer; it must never interrupt": a slim pill at the top, the token
  // flips in, its name, the points, and the level line. The pill opens My Bench; it never blocks clicks elsewhere.
  // R36 E1: every timed pop-up has an X, and the timer holds while the pointer is on it
  // R36 E3 (owner: "it used to look better, now it's bland"): a light sweeps across the pill as it lands, sparks burst from
  // the token and a halo in the token's own colour breathes behind it
  const L = level();
  const TN: Record<string, string> = { bronze: 'Bronze token', silver: 'Steel token', gold: 'Gold token', platinum: 'Platinum token' };
  return (
    <>
    {showLv}
    <div className="mdt-dock mdt3-dock r36-stack" style={{ ['--n' as string]: shows.length } as React.CSSProperties}>
      {shows.filter((id) => MEDALS.some((x) => x.id === id)).map((id, k) => { const m = MEDALS.find((x) => x.id === id)!; const up = L.i > 0 && L.xp - XP[m.tier] < LEVELS_AT(L.i);
        return (
          <div key={id} className={'mdt3 r36-md t-' + m.tier} role="status" aria-live="polite" style={{ ['--k' as string]: k } as React.CSSProperties}>
            <a className="r36-md-go" href="/account#medals" onClick={() => drop(id)} aria-label={T(m.t)} />
            <span className="mdt3-tok"><i className="r36-halo" aria-hidden="true" /><i className="r36-sparks" aria-hidden="true">{Array.from({ length: 10 }, (_, j) => <u key={j} style={{ ['--a' as string]: j * 36 + 'deg' } as React.CSSProperties} />)}</i><Medal tier={m.tier} size={40} group={m.id === 'teardown' ? 'teardown' : m.group} /></span>
            <span className="mdt3-tx"><small>{T(TN[m.tier])} · <em>+{XP[m.tier]} {T('points')}</em></small><b>{T(m.t)}</b></span>
            <span className="mdt3-lv"><small>{up ? T('Level up') : T('Lv') + ' ' + (L.i + 1)}</small><b>{T(L.name)}</b><span className="bar"><i style={{ width: L.pct + '%' }} /></span></span>
            <button type="button" className="r36-md-x" aria-label={T('Close')} onClick={() => drop(id)}><svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.6" strokeLinecap="round" aria-hidden="true"><path d="M6 6l12 12M18 6L6 18" /></svg></button>
            <i className="r36-shine" aria-hidden="true" />
            <EdgeTimer ms={MS} r={999} onEnd={() => drop(id)} />
          </div>
        ); })}
    </div>
    </>
  );
}

// the level-up show: a veil, one card, Samsoom celebrating, the earned tokens flying in one after another, the level and its reward
function LevelShow({ i, onClose }: { i: number; onClose: () => void }) {
  const g = got(), L = LEVELS[i], earned = MEDALS.filter((x) => g[x.id]).sort((a, b) => XP[b.tier] - XP[a.tier]).slice(0, 14);
  useEffect(() => { const k = (e: KeyboardEvent) => { if (e.key === 'Escape') onClose(); }; window.addEventListener('keydown', k); return () => window.removeEventListener('keydown', k); }, [onClose]);
  // owner (end of home p.25): "a sound effect of each achievement flying in, then they make a show and spread in order": a soft tick as each token lands
  // R33 G36 (owner: "bring back the suspense sound while the tokens come in, then the ta-da"): each landing token is one
  // note higher (the same rising scale as the tour steps), and once the last one lands the ta-da plays
  useEffect(() => { const n = Math.min(10, earned.length), ts = Array.from({ length: n }, (_, k) => window.setTimeout(() => playRise(k, n + 1), 800 + k * 90 + 420)); ts.push(window.setTimeout(() => play('tada'), 800 + n * 90 + 620)); return () => ts.forEach((t) => window.clearTimeout(t)); }, []); // eslint-disable-line react-hooks/exhaustive-deps
  return (
    <div className="lvs-veil" role="dialog" aria-modal="true" aria-label={T('Level up')} onClick={(e) => { if (e.target === e.currentTarget) onClose(); }}>
      <div className="lvs">
        <span className="lvs-sparks" aria-hidden="true">{Array.from({ length: 28 }, (_, k) => <i key={k} style={{ ['--a' as string]: (k * 360) / 28 + 'deg', ['--d' as string]: 120 + (k % 5) * 38 + 'px', ['--t' as string]: (k % 7) * 0.05 + 's' } as React.CSSProperties} />)}</span>
        <button type="button" className="lvs-x" aria-label={T('Close')} onClick={onClose}><svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round"><path d="M6 6l12 12M18 6L6 18" /></svg></button>
        <span className="lvs-sam" aria-hidden="true"><LiveSam fit size={118} pose="celebrate" /></span>
        <small className="lvs-k">{T('LEVEL UP')} · {i + 1}</small>
        <b className="lvs-h">{T(L.n)}</b>
        <p className="lvs-p">{T('You unlocked')}: <b>{T(L.reward)}</b></p>
        {/* H.20.1a (CC25: "plan the levels"): the six levels as nodes on one circuit; the line runs up to the new level and it lights */}
        <span className="lvs-rail" aria-hidden="true" style={{ ['--n' as string]: LEVELS.length, ['--i' as string]: i } as React.CSSProperties}>
          <span className="lvs-trk"><em /></span>
          {LEVELS.map((l, k) => <span key={l.n} className={'lvs-nd' + (k < i ? ' done' : k === i ? ' now' : '')}><b>{k + 1}</b><small>{T(l.n)}</small></span>)}
        </span>
        <span className="lvs-tokens" aria-hidden="true">{earned.map((x, k) => <span key={x.id} style={{ ['--k' as string]: k } as React.CSSProperties}><Medal tier={x.tier} size={60} group={x.group} /></span>)}</span>
        <span className="lvs-acts"><a className="lvs-b y" href="/account#medals" onClick={onClose}>{T('See my bench')}</a><button type="button" className="lvs-b" onClick={onClose}>{T('Keep going')}</button></span>
        <EdgeTimer ms={11000} r={28} onEnd={onClose} />
      </div>
    </div>
  );
}
