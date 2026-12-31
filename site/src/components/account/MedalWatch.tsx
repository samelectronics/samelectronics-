'use client';
// Watches what the visitor does and hands out medals (pages visited, language changed, cart, stars, Find My Part,
// Samsoom chat, the teardown watched to the end), and shows a short, quiet toast when one is earned:
// the medal swings in, its name, and a link to see them all in My Bench.
import React, { useEffect, useState } from 'react';
import EdgeTimer from '@/components/site/EdgeTimer';
import { usePathname } from 'next/navigation';
import Medal, { Badge } from './Medal';
import { MEDALS, unlock, visitMedal, level, XP, LEVELS, TRACKS, got } from '@/lib/achievements';
import LiveSam from '@/components/samsoom/LiveSam';
const LEVELS_AT = (i: number) => LEVELS[i].at;
import { T } from '@/components/site/ui';
import { boom, playRise } from '@/lib/sound';
import { panelOpen } from '@/lib/panel-open';
import { startOpenFlags } from '@/lib/openFlags';

// R24 #10 (owner: "the token-unlocked pop-up timer is too fast"): 3.6 s left no time to read the token, the points and the
// level line; now 7 s (still a slim pill that never blocks anything, and it pauses while the pointer is on it)
const MS = 7000;
export default function MedalWatch() {
  const path = usePathname(), [shows, setShows] = useState<string[]>([]), [big, setBig] = useState<Win[]>([]);
  const drop = (id: string) => setShows((a) => a.filter((x) => x !== id));
  useEffect(() => { startOpenFlags(); }, []);
  useEffect(() => { if (path && !path.startsWith('/staff')) { visitMedal(path); if (path === '/account') { /* the bench itself */ } } }, [path]);
  useEffect(() => { (window as unknown as { __seLvl?: () => { name: string; xp: number } }).__seLvl = () => level(); }, []);
  useEffect(() => {
    const on: [string, (e: Event) => void][] = [
      ['se:lang', () => unlock('polyglot')], ['se:fmp', () => unlock('fmp')], ['se:chat', () => unlock('chat')], ['se:td-done', () => unlock('teardown')],
      ['se:store', (e) => { const s = (e as CustomEvent).detail || {}; if (s.cart?.length) unlock('cart'); if (s.favs?.length) unlock('star'); if (s.devices?.length) unlock('device'); }],
    ];
    on.forEach(([k, f]) => window.addEventListener(k, f));
    let t = 0;
    // the last level that had its show, so two tokens earned together can never hide a level-up (comparing points did)
    const seen = () => { try { const v = localStorage.getItem('se-lvl'); return v === null ? 0 : +v || 0; } catch { return 99; } }, mark = (i: number) => { try { localStorage.setItem('se-lvl', String(i)); } catch { /* private mode */ } };
    if (typeof localStorage !== 'undefined' && localStorage.getItem('se-lvl') === null) mark(level().i);
    // R40: any open pop-up is a working screen: the medal waits until it is closed so the list stays usable
    // R47: it also waits for the loading screen and the shop's shutter, so the entry is never covered
    const busy = () => panelOpen() || !!document.querySelector('.se-bootv, .shut, .kt-hold');
    // R36 E2 (owner: "achievement pop-ups sometimes appear at the bottom: always at the top; when several show, the older one sits
    // slightly below the newer one"): a small stack at the top, newest in front, at most three
    // R36 E3 ("the sound must be cinematic"): a short rising swell into the ta-da
    const run = (id: string) => { setShows((a) => [id, ...a.filter((x) => x !== id)].slice(0, 3)); window.setTimeout(() => boom(false), 240); /* its hit (120 ms in) falls on the token's landing */
      // owner (doc 1): when a level is completed, a big, quick, fun pop-up: the tokens fly in and spread, the level, the reward, buttons and a cross
      const L0 = level(); const won: Win[] = L0.i > seen() ? [{ k: 'level', i: L0.i }] : [];
      if (won.length) mark(L0.i);
      // R46: every token of a track collected (its badge), or every token there is, has its show as well; once each
      const g = got(), full = (k: string) => MEDALS.every((m) => (k !== 'all' && m.group !== k) || g[m.id]);
      let had: string[] = []; try { had = JSON.parse(localStorage.getItem('se-won') || '[]'); } catch { /* private mode */ }
      const mine = [MEDALS.find((m) => m.id === id)?.group || '', 'all'].filter((k) => k && !had.includes(k) && full(k));
      mine.forEach((k) => won.push({ k: k as Win['k'], i: L0.i }));
      if (mine.length) { try { localStorage.setItem('se-won', JSON.stringify([...had, ...mine])); } catch { /* private mode */ } }
      // the big show never lands on an open pop-up, an order preview or a fresh receipt
      if (won.length) { const show = () => { if (busy()) { window.setTimeout(show, 600); return; } setBig((a) => [...a, ...won]); }; window.setTimeout(show, 1500); } };
    const got2 = (e: Event) => { const id = (e as CustomEvent).detail as string; window.clearTimeout(t);
      // the panel mounts a moment after its event, so look again before deciding
      window.setTimeout(() => { if (!busy()) { run(id); return; } const iv = window.setInterval(() => { if (!busy()) { window.clearInterval(iv); run(id); } }, 500); window.setTimeout(() => window.clearInterval(iv), 180000); }, 700); };
    window.addEventListener('se:medal', got2);
    return () => { on.forEach(([k, f]) => window.removeEventListener(k, f)); window.removeEventListener('se:medal', got2); window.clearTimeout(t); };
  }, []);
  // the tour offer sits in the same place: it steps aside while a card is up
  useEffect(() => { document.documentElement.classList.toggle('se-acu', shows.length > 0); }, [shows.length]);
  const showLv = big.length && !path?.startsWith('/staff') ? <WinShow key={big[0].k + big[0].i} w={big[0]} onClose={() => setBig((a) => a.slice(1))} /> : null;
  if (!shows.length || path?.startsWith('/staff')) return showLv;
  // R45 (owner, 30 Dec: "looks a bit weak and cheap"): a real card. The struck coin stands in its own lit studio on the left, big enough to
  // see; beside it what was achieved, what for, the points, and how far the next rank is. It still never blocks the page: it opens My Bench,
  // has its X, and the timer holds while the pointer is on it.
  const L = level();
  return (
    <>
    {showLv}
    <div className="mdt-dock mdt3-dock r36-stack acu-dock" style={{ ['--n' as string]: shows.length } as React.CSSProperties}>
      {shows.filter((id) => MEDALS.some((x) => x.id === id)).map((id, k) => { const m = MEDALS.find((x) => x.id === id)!, was = Math.max(0, L.next ? L.pct - Math.round((XP[m.tier] / (L.next.at - LEVELS_AT(L.i))) * 100) : 100);
        return (
          <div key={id} className={'acu t-' + m.tier + (k ? ' back' : '')} role="status" aria-live="polite" style={{ ['--k' as string]: k } as React.CSSProperties}>
            <a className="acu-go" href="/account#medals" onClick={() => drop(id)} aria-label={T(m.t)} />
            {/* R51 (owner, 31 Dec: "looks a bit cheap"): one solid graphite plaque; the struck coin drops into a machined seat and stands out over its edge */}
            <span className="acu-pl" aria-hidden="true"><i className="acu-sheen" /><EdgeTimer ms={MS} r={26} onEnd={() => drop(id)} /></span>
            <span className="acu-st" aria-hidden="true"><i className="acu-seat" /><i className="acu-ring" /><i className="acu-ring b" /><span className="acu-coin"><Medal tier={m.tier} size={160} id={m.id} /><i className="acu-glint" /></span></span>
            <span className="acu-tx">
              <small className="acu-k">{T('Achievement unlocked')}</small>
              <b className="acu-t">{T(m.t)}</b>
              <span className="acu-d">{T(m.d)}</span>
              <span className="acu-p"><em>+{XP[m.tier]} {T('points')}</em><span className="acu-bar"><i style={{ ['--w0' as string]: was + '%', ['--w1' as string]: L.pct + '%' } as React.CSSProperties} /></span>{L.next ? <b className="acu-lv" aria-hidden="true">{L.i + 2}</b> : null}</span>
              <small className="acu-n">{L.next ? T('{n} points to {x}').replace('{n}', String(L.next.at - L.xp)).replace('{x}', T(L.next.n)) : T('Top rank reached')}</small>
            </span>
            <button type="button" className="acu-x" aria-label={T('Close')} onClick={() => drop(id)}><svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.6" strokeLinecap="round" aria-hidden="true"><path d="M6 6l12 12M18 6L6 18" /></svg></button>
          </div>
        ); })}
    </div>
    </>
  );
}

type Win = { k: 'level' | 'explore' | 'train' | 'shop' | 'bench' | 'all'; i: number };
// where the tokens stand: one to three arcs round Samsoom, in hundredths of the stage's width: [how many, radius, token size]
const ARCS = (n: number): [number, number, number][] => n <= 8 ? [[n, 36, 14.5]] : n <= 18 ? [[Math.round(n * .4), 28.5, n < 13 ? 12 : 11], [n - Math.round(n * .4), 40.5, n < 13 ? 12 : 11]] : [[Math.round(n * .23), 23.5, 8.4], [Math.round(n * .33), 32.5, 8.4], [n - Math.round(n * .23) - Math.round(n * .33), 41.5, 8.4]];

// R46 (owner, 30 Dec: "the pop-up when you collect them all and Samsoom congratulates you"; before: "a huge pop-up … each achievement flying
// in with its sound, then they make a show and spread in an order, then the level, the message, buttons and X … quick, fun, cool, not empty or
// cheap"): in the dark the tokens fly into a ring, each a note higher; the ring is pulled into the middle; on the boom the card lands, Samsoom
// stands in his studio circle in the middle of a graphite stage and the tokens burst out of him to their places in arcs round him, the highest in
// front. Under the stage: what was won, what it brings, the road of levels, two buttons. The same show for a level, a finished track (its badge)
// and the whole collection.
function WinShow({ w, onClose }: { w: Win; onClose: () => void }) {
  const g = got(), L = LEVELS[w.i], tr = TRACKS.find(([k]) => k === w.k), lvl = w.k === 'level';
  const all = MEDALS.filter((x) => g[x.id] && (!tr || x.group === w.k)).sort((a, b) => XP[b.tier] - XP[a.tier]);
  useEffect(() => { const k = (e: KeyboardEvent) => { if (e.key === 'Escape') onClose(); }; window.addEventListener('keydown', k); return () => window.removeEventListener('keydown', k); }, [onClose]);
  // boom() has its own 340 ms swell before the hit, so the picture and the hit are timed on the same number
  const calm = typeof matchMedia !== 'undefined' && matchMedia('(prefers-reduced-motion: reduce)').matches;
  const ring = all.slice(0, 10), n = ring.length, land = (k: number) => 220 + k * 115, swell = calm ? 0 : land(n) + 240, hit = calm ? 0 : swell + 340;
  useEffect(() => { const ts = calm ? [] : ring.map((_, k) => window.setTimeout(() => playRise(k, n + 1), land(k) + 330)); ts.push(window.setTimeout(() => boom(true), swell)); return () => ts.forEach((t) => window.clearTimeout(t)); }, []); // eslint-disable-line react-hooks/exhaustive-deps
  const arcs = ARCS(all.length); let at = 0;
  const seats = arcs.flatMap(([c, r, s], row) => { const own = all.slice(at, at + c); at += c; const lo = c === 1 ? 90 : c < 4 ? 42 : 7, step = c === 1 ? 0 : (180 - 2 * lo) / (c - 1);
    return own.map((x, k) => { const a = ((180 - lo - k * step) * Math.PI) / 180; return { x, s, o: row * 4 + k, px: Math.cos(a) * r, py: -Math.sin(a) * r }; }); });
  const top = arcs[arcs.length - 1], hgt = Math.min(top[1] + top[2] / 2 + 2.5, 49);
  // the same width the stylesheet gives the stage, so he is drawn at the size of his circle on every screen
  const vw = window.innerWidth - 32, W = Math.max(Math.min(330, vw), Math.min(700, vw, (window.innerHeight - 400) * 1.9)), sd = arcs.length === 1 ? 33 : arcs.length === 2 ? 27 : 23;
  const kick = lvl ? T('LEVEL UP') : tr ? T('Badge earned') : T('Top rank reached'), head = lvl ? T(L.n) : tr ? T(tr[2]) : T('Every token is yours');
  return (
    <div className="lvs-veil lvs-cine lv5-veil" style={{ ['--hit' as string]: hit + 'ms', ['--in' as string]: swell + 'ms' } as React.CSSProperties} role="dialog" aria-modal="true" aria-label={head} onClick={(e) => { if (e.target === e.currentTarget) onClose(); }}>
      {calm ? null : <span className="lvs-ring" aria-hidden="true">{ring.map((x, k) => <span key={x.id} style={{ ['--a' as string]: (k * 360) / n + 'deg', ['--t' as string]: land(k) + 'ms' } as React.CSSProperties}><Medal tier={x.tier} size={96} id={x.id} /></span>)}</span>}
      <i className="lvs-wave" aria-hidden="true" /><i className="lvs-wave b" aria-hidden="true" />
      {calm ? null : <span className="lv5-conf" aria-hidden="true">{Array.from({ length: 44 }, (_, k) => { const a = (k * 137.5 * Math.PI) / 180, d = 24 + ((k * 53) % 30); return <i key={k} className={'c' + (k % 4)} style={{ ['--x' as string]: (Math.cos(a) * d).toFixed(1) + 'vmax', ['--y' as string]: (Math.sin(a) * d * .55 - 12).toFixed(1) + 'vmax', ['--r' as string]: 220 + ((k * 97) % 500) + 'deg', ['--d' as string]: ((k * 29) % 9) * 22 + 'ms' } as React.CSSProperties} />; })}</span>}
      <div className="lv5">
        <span className="lv5-st" aria-hidden="true" style={{ ['--h' as string]: hgt } as React.CSSProperties}>
          <i className="lv5-light" />
          {arcs.map(([, r], k) => <i key={r} className="lv5-orb" style={{ ['--r' as string]: r, ['--k' as string]: k } as React.CSSProperties} />)}
          {seats.map(({ x, s, o, px, py }) => <span key={x.id} className={'lv5-tk t-' + x.tier} style={{ ['--x' as string]: px.toFixed(2), ['--y' as string]: py.toFixed(2), ['--s' as string]: s, ['--k' as string]: o } as React.CSSProperties}><Medal tier={x.tier} size={92} id={x.id} /></span>)}
          <span className="lv5-sam" style={{ ['--d' as string]: sd } as React.CSSProperties}><LiveSam fit size={Math.round((sd * W) / 100)} pose="celebrate" /></span>
          {lvl ? <b className="lv5-no">{w.i + 1}</b> : tr ? <span className="lv5-bdg"><Badge group={w.k} have={1} of={1} size={96} /></span> : null}
        </span>
        <button type="button" className="lv5-x" aria-label={T('Close')} onClick={onClose}><svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round"><path d="M6 6l12 12M18 6L6 18" /></svg></button>
        <span className={'lv5-tx' + (tr ? ' bd' : '')}>
          <small className="lv5-k">{kick}</small>
          <b className="lv5-h">{head}</b>
          {lvl ? <span className="lv5-rw"><svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="M4 11h16v9H4zM2.5 7h19v4h-19zM12 7v13M12 7S10.5 2.5 8 3.5 9 7 12 7zM12 7s1.5-4.5 4-3.5S15 7 12 7z" /></svg><span><small>{T('You unlocked')}</small><b>{T(L.reward)}</b></span></span>
            : <span className="lv5-d">{T(tr ? tr[3] : 'You found every token on the site. Samsoom is proud of you.')}</span>}
          {/* the road of levels: one line, the new level lights as the line reaches it */}
          <span className="lv5-rail" aria-hidden="true" style={{ ['--n' as string]: LEVELS.length, ['--i' as string]: w.i } as React.CSSProperties}>
            <span className="lv5-trk"><em /></span>
            {LEVELS.map((l, k) => <span key={l.n} className={'lv5-nd' + (k < w.i ? ' done' : k === w.i ? ' now' : '')}><b>{k < w.i ? <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="4" strokeLinecap="round" strokeLinejoin="round"><path d="M4 13l5 5L20 6" /></svg> : k + 1}</b><small>{T(l.n)}</small></span>)}
          </span>
          <span className="lv5-acts"><a className="lv5-b y" href="/account#medals" onClick={onClose}>{T('See my bench')}</a><button type="button" className="lv5-b" onClick={onClose}>{T('Keep going')}</button></span>
        </span>
        <EdgeTimer ms={12000 + hit} r={30} onEnd={onClose} />
      </div>
    </div>
  );
}
