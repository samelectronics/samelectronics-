// R6 Part A: the sections below the teardown live in their own chunk, so the hero (and the teardown it hands over to)
// parse and render first; this chunk loads right after, in parallel. Order and content are unchanged.
'use client';
import React, { useEffect, useState } from 'react';
import { type Vals } from '@/dc/runtime';
import SEBenchTest from './SEBenchTest';
import SEFinale from './SEFinale';
import SEHomeDeals from './SEHomeDeals';
// SEShowcase: kept for the Shop screens page
import SEMeet from './SEMeet';
import FeedWall from '../home/FeedWall';
import SEReviews from './SEReviews';
import SEVisit from './SEVisit';
import SELiveBoard from './SELiveBoard';
import SEWhatWeOffer from './SEWhatWeOffer';
import SEWholesale from './SEWholesale';
import SEStory from './SEStory';
import SETeam from './SETeam';
// SEWho: no longer on Home
import SECircuit from './SECircuit';
import RepairLab from '../home/sections/RepairLab';
import RepairLabFull from '../home/RepairLabFull';
import Worldwide from '../home/sections/Worldwide';
import Footer from '../home/sections/Footer';

/** speed (owner, 15 Dec: "the website is heavy, you load everything at once… think of Google"): the sections below the
 *  teardown are built one at a time while the browser is idle (the first two straight away), instead of all at once
 *  with the hero. Within a couple of seconds the whole page exists, so anchors, the step button and search keep working;
 *  a jump to a section that is not built yet builds everything first. */
export default function HomeRest({ v }: { v: Vals }) {
  const parts = [
      <React.Fragment key="0">
      {/* owner (28 Oct): strict color rotation, white → grey → yellow, never the same color twice before the other two:
          W families · G board · Y quality · W showcase · G deals · Y wholesale · W repair · G network · Y circuit ·
          W story · G team · Y samsoom · W everyone · G feed · Y request & visit · W reviews · G finale + footer */}
      <SEWhatWeOffer />
      </React.Fragment>,
      <React.Fragment key="1">
      <SELiveBoard />
      </React.Fragment>,
      <React.Fragment key="2">
      <SEBenchTest />
      </React.Fragment>,
      <React.Fragment key="3">
      {/* owner (15 Nov): Showcase removed from Home (it repeated the grades; it moves to the Shop screens page) */}
      <SEHomeDeals />
      </React.Fragment>,
      <React.Fragment key="4">
      <SEWholesale />
      </React.Fragment>,
      <React.Fragment key="5">
      <RepairLab v={v} />
      </React.Fragment>,
      <React.Fragment key="6">
      <RepairLabFull v={v} />
      </React.Fragment>,
      <React.Fragment key="7">
      <Worldwide v={v} />
      </React.Fragment>,
      <React.Fragment key="8">
      <SECircuit />
      </React.Fragment>,
      <React.Fragment key="9">
      <SEStory todayHours={v.todayHours} dirLink={v.dirLink} wa={v.visit?.wa} dot={v.visit?.dot} notify={v.story?.notify} />
      </React.Fragment>,
      <React.Fragment key="10">
      <SETeam />
      </React.Fragment>,
      <React.Fragment key="11">
      <SEMeet />
      </React.Fragment>,
      <React.Fragment key="12">
      {/* owner (15 Nov): Who are you removed from Home (it repeated Membership and Wholesale) */}
      <FeedWall />
      </React.Fragment>,
      <React.Fragment key="13">
      <SEVisit />
      </React.Fragment>,
      <React.Fragment key="14">
      <SEReviews />
      </React.Fragment>,
      <React.Fragment key="15">
      <SEFinale />
      </React.Fragment>,
      <React.Fragment key="16">
      <Footer v={v} />
      </React.Fragment>
  ];
  const [n, setN] = useState(2);
  useEffect(() => {
    if (n >= parts.length) return;
    const all = () => setN(parts.length);
    if (location.hash.length > 1) { all(); return; }
    const w = window as unknown as { requestIdleCallback?: (cb: () => void, o?: { timeout: number }) => number; cancelIdleCallback?: (id: number) => void };
    const id = w.requestIdleCallback ? w.requestIdleCallback(() => setN((k) => k + 1), { timeout: 600 }) : window.setTimeout(() => setN((k) => k + 1), 120);
    const onClick = (e: MouseEvent) => { const a = (e.target as Element | null)?.closest?.('a[href*="#"]') as HTMLAnchorElement | null; if (!a || a.pathname !== location.pathname) return; const h = a.hash.slice(1); if (h && !document.getElementById(h)) { e.preventDefault(); all(); window.setTimeout(() => document.getElementById(h)?.scrollIntoView({ behavior: 'smooth' }), 80); } };
    const onScroll = () => { if (window.scrollY + window.innerHeight * 3 > document.documentElement.scrollHeight) setN((k) => Math.min(parts.length, k + 2)); };
    window.addEventListener('se:mount-all', all); document.addEventListener('click', onClick, true); window.addEventListener('scroll', onScroll, { passive: true });
    return () => { if (w.requestIdleCallback && w.cancelIdleCallback) w.cancelIdleCallback(id as number); else window.clearTimeout(id); window.removeEventListener('se:mount-all', all); document.removeEventListener('click', onClick, true); window.removeEventListener('scroll', onScroll); };
  }, [n, parts.length]);
  // a link straight to a section (/#visit): once everything is built, go there (the browser tried before it existed)
  useEffect(() => {
    if (n < parts.length) return; const h = decodeURIComponent(location.hash.slice(1)); if (!h) return;
    const go = () => { const el = document.getElementById(h); if (el && Math.abs(el.getBoundingClientRect().top - 76) > 40) window.scrollTo({ top: el.getBoundingClientRect().top + window.scrollY - 76, behavior: 'instant' as ScrollBehavior }); };
    const t = [400, 1200, 2500].map((ms) => window.setTimeout(go, ms));
    return () => t.forEach((x) => window.clearTimeout(x));
  }, [n, parts.length]);
  return <>{parts.slice(0, n)}</>;
}
