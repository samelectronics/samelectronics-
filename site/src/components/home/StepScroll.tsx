'use client';
// Owner (15 Dec): "a scroll button on laptop: press it and the website scrolls to the next part by itself, step by
// step, smoothly". Laptop/desktop only. ↓ = next section (inside the teardown, the next layer, through the teardown's
// own step engine); ▶ = a guided tour that steps on its own every few seconds and stops the moment the visitor
// scrolls, types or touches. Hidden at the very end of the page.
import React, { useEffect, useRef, useState } from 'react';
import { T } from '@/components/site/ui';

const IDS = ['top', 'teardown', 'families', 'board', 'quality', 'deals', 'wholesale', 'repair', 'network', 'circuit', 'story', 'team', 'samsoom', 'social', 'visit', 'reviews', 'finale'];
const NAV = 76;

function list() { return IDS.map((id) => document.getElementById(id)).filter((e): e is HTMLElement => !!e && e.offsetHeight > 0); }
function inTeardown() { const td = document.getElementById('teardown'); if (!td) return false; const r = td.getBoundingClientRect(); return r.top <= NAV + 4 && r.bottom > innerHeight + 40; }
function next() {
  const w = window as unknown as { seTdNext?: () => boolean };
  if (inTeardown() && w.seTdNext && w.seTdNext()) return true;
  const s = list().find((e) => e.getBoundingClientRect().top > NAV + 12);
  if (!s) return false;
  window.scrollTo({ top: window.scrollY + s.getBoundingClientRect().top - NAV + 2, behavior: 'smooth' });
  return true;
}

export default function StepScroll() {
  const [on, setOn] = useState(false), [end, setEnd] = useState(false), [label, setLabel] = useState('');
  const tm = useRef(0);
  useEffect(() => {
    const upd = () => { const ss = list(); const n = ss.find((e) => e.getBoundingClientRect().top > NAV + 12); setEnd(ss.length > 3 && !n && !inTeardown()); setLabel(n ? (((n.querySelector('h2') as HTMLElement | null)?.innerText || '').replace(/\s+/g, ' ').trim().replace(/^(.+?)\s+\1(?=\s|$)/, '$1').slice(0, 44)) /* the teardown title carries an outline copy: say it once */ : ''); };
    upd(); const iv = window.setInterval(upd, 1500); window.addEventListener('scroll', upd, { passive: true }); return () => { window.clearInterval(iv); window.removeEventListener('scroll', upd); };
  }, []);
  useEffect(() => {
    if (!on) return;
    const stop = (e: Event) => { if (e.isTrusted) setOn(false); };
    const go = () => { if (!next()) { setOn(false); return; } tm.current = window.setTimeout(go, inTeardown() ? 2600 : 4200); };
    tm.current = window.setTimeout(go, 400);
    window.addEventListener('wheel', stop, { passive: true }); window.addEventListener('keydown', stop); window.addEventListener('touchstart', stop, { passive: true });
    return () => { window.clearTimeout(tm.current); window.removeEventListener('wheel', stop); window.removeEventListener('keydown', stop); window.removeEventListener('touchstart', stop); };
  }, [on]);
  return (
    <div className={'ssx' + (end ? ' end' : '') + (on ? ' on' : '')} role="group" aria-label={T('Scroll through the page')}>
      <button type="button" className="ssx-next" onClick={() => { setOn(false); next(); }} aria-label={T('Next section')}>
        <span className="ssx-chev" aria-hidden="true"><i /><i /><i /></span>
        <span className="ssx-t"><small>{T('Next')}</small><b dir="auto">{label}</b></span>
      </button>
      <button type="button" className="ssx-play" onClick={() => setOn((x) => !x)} aria-pressed={on} aria-label={on ? T('Stop the tour') : T('Play the tour')} title={on ? T('Stop the tour') : T('Play the tour')}>
        {on ? <svg width="12" height="12" viewBox="0 0 24 24" fill="currentColor"><rect x="6" y="5" width="4" height="14" rx="1" /><rect x="14" y="5" width="4" height="14" rx="1" /></svg>
          : <svg width="12" height="12" viewBox="0 0 24 24" fill="currentColor"><path d="M7 4.5v15l13-7.5z" /></svg>}
      </button>
    </div>
  );
}
