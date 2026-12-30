'use client';
// Every advert in the Shop is this one stage, in three sizes (big · side · row), so they all follow the same rules:
//  · one clean wall in yellow, then graphite, then white, always in that order; its topic slides across it in giant letters (owner, 30 Dec: no circuits)
//  · one message, one object: a small line, a two-line title, one sentence and a button on one side, the part on the other,
//    always in the same place and always filling the same space
//  · the letters rush in and settle into a glide behind the part; the next advert wipes over the last one
//  · one shared clock: adverts side by side change one after the other and never wear the same colour at the same moment
import React, { useEffect, useLayoutEffect, useRef, useState } from 'react';
import { T } from '@/components/site/ui';
import SEBrandLogo from '@/components/dc/SEBrandLogo';
import LiveSam from '@/components/samsoom/LiveSam';
import Medal from '@/components/account/Medal';
import { GradeTag } from './Tags';

export type AdFx = 'grades' | 'fix' | 'parts' | 'card' | 'medals' | 'sam';
export type AdItem = { id: string; k: string; /** the giant sliding word, when the small line is not the best one */ w?: string; brand?: string; a: string; b?: string; d?: React.ReactNode; cta: string; href?: string; go?: () => void; pic?: string; loose?: boolean; fx?: AdFx };
export const BEAT = 6000;
const O = '/assets/shopads/', TONES = ['y', 'd', 'w'] as const;

/** the giant sliding letters: the advert's own topic, leaning lines, neighbours running against each other */
function Run({ w }: { w: string }) {
  const n = Math.max(2, Math.ceil(26 / (w.length + 2))), set = Array.from({ length: n }, (_, i) => <i key={i}>{w}</i>);
  return <span className="adz-wall" aria-hidden="true" data-no-i18n=""><span className="adz-fade"><span className="adz-tilt">{[0, 1, 2, 3, 4].map((r) => <span key={r} className="adz-rw"><span className="adz-ru"><b>{set}</b><b>{set}</b></span></span>)}</span></span></span>;
}

/** a title of one sentence becomes two balanced lines; two sentences stay two lines */
export function twoLines(t: string): [string, string?] {
  const s = t.match(/^(.+?[.。!?؟])\s+(.+)$/); if (s) return [s[1], s[2]];
  const w = t.split(' '); if (w.length < 3) return [t];
  let best = 1, d = 1e9; for (let i = 1; i < w.length; i++) { const m = Math.max(w.slice(0, i).join(' ').length, w.slice(i).join(' ').length); if (m < d) { d = m; best = i; } }
  return [w.slice(0, best).join(' '), w.slice(best).join(' ')];
}

const GR: [string, string, string][] = [['samsung-sp', 'OR', 'Original'], ['apple-gx', 'OL', 'OLED Soft'], ['apple-zy', 'IN', 'Incell'], ['apple-temp', 'AQ', 'AAA']];
const FAM = ['part-disp', 'part-bat', 'part-cam', 'part-bcv'];
function Obj({ a, size }: { a: AdItem; size: string }) {
  if (a.fx === 'grades') return <>{GR.map(([p, g, n], i) => <span key={p} className="adz-gr" style={{ ['--i' as string]: i } as React.CSSProperties}><img className="adz-pic" src={O + p + '.webp'} alt="" /><GradeTag g={g} name={n} size={size === 'side' ? 'sm' : undefined} /></span>)}</>;
  if (a.fx === 'fix') return <><img className="adz-pic was" src={O + 'rep-crack.webp'} alt="" /><img className="adz-pic now" src={O + 'rep-fixed.webp'} alt="" /></>;
  if (a.fx === 'parts') return <>{FAM.map((p, i) => <span key={p} className="adz-gr" style={{ ['--i' as string]: i } as React.CSSProperties}><img className="adz-pic" src={O + p + '.webp'} alt="" /></span>)}</>;
  if (a.fx === 'sam') return <span className="adz-mid"><span className="adz-disc"><LiveSam circle size={size === 'side' ? 104 : 164} mood="think" /></span></span>;
  if (a.fx === 'medals') return <span className="adz-mid adz-med">{(['bronze', 'silver', 'gold'] as const).map((t, k) => <span key={t} style={{ ['--i' as string]: k } as React.CSSProperties}><Medal tier={t} size={size === 'side' ? 54 : 104} group={(['explore', 'shop', 'train'] as const)[k]} /></span>)}</span>;
  if (a.fx === 'card') return <span className="adz-mid"><span className="adz-card" data-no-i18n=""><b>SAM CHARGE</b><img src="/assets/se-logo-320.webp" alt="" /><small>CONNECTED → LIGHTNING</small></span></span>;
  return <img className={'adz-pic' + (a.loose ? ' loose' : '')} src={a.pic} alt="" />;
}

function Layer({ a, tone, n, size, out }: { a: AdItem; tone: 'y' | 'd' | 'w'; n: number; size: string; out?: boolean }) {
  // the translated title sets its own size: a longer language is a little smaller, never cut and never into the part
  const [l1, l2] = a.b != null ? [T(a.a), T(a.b)] : twoLines(T(a.a)), ti = useRef<HTMLElement>(null), [fit, setFit] = useState(1);
  useLayoutEffect(() => { const el = ti.current; if (!el) return; const w = Math.max(...[...el.querySelectorAll('i')].map((x) => x.offsetWidth)); if (w) setFit((f) => Math.max(.45, Math.min(1, (el.parentElement!.clientWidth - parseFloat(getComputedStyle(el.parentElement!).paddingInlineStart) - parseFloat(getComputedStyle(el.parentElement!).paddingInlineEnd)) / (w / f)))); }, [l1, l2]);
  return (
    <span className={'adz-l ' + (out ? 'out' : 'in')} data-t={tone} data-e={n % 4} aria-hidden={out || undefined}>
      <Run w={(a.brand ? a.k.split('·')[0].trim() : (T(a.w || a.k) as string)).toLocaleUpperCase()} />
      <span className="adz-obj" aria-hidden="true"><span className="adz-in" key={a.id}><Obj a={a} size={size} /></span></span>
      <span className="adz-tx">
        <span className="adz-k">{a.brand ? <SEBrandLogo brand={a.brand} h={16} fit="90x18" color={tone === 'd' ? '#FFFFFF' : '#26282B'} /> : T(a.k)}</span>
        <b ref={ti} className="adz-t" data-no-i18n="" style={{ ['--fit' as string]: fit } as React.CSSProperties}><span><i>{l1}</i></span>{l2 ? <span className="two"><i>{l2}</i></span> : null}</b>
        {a.d ? <span className="adz-d">{typeof a.d === 'string' ? T(a.d) : a.d}</span> : null}
        <span className="adz-go">{T(a.cta)}<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.4" aria-hidden="true"><path d="M5 12h14M13 6l6 6-6 6" /></svg></span>
      </span>
    </span>
  );
}

let T0 = 0;
export default function AdStage({ list, size, start = 0 }: { list: AdItem[]; size: 'big' | 'side' | 'row'; start?: number }) {
  const box = useRef<HTMLAnchorElement>(null), [n, setN] = useState(0), [prev, setPrev] = useState<number | null>(null), [live, setLive] = useState(false), cur = useRef(0);
  useEffect(() => { const el = box.current; if (!el) return; const io = new IntersectionObserver(([e]) => setLive(e.isIntersecting), { rootMargin: '80px' }); io.observe(el); return () => io.disconnect(); }, []);
  // the shared clock; each stage follows the one before it by a breath
  useEffect(() => {
    if (!live || list.length < 2) return; if (!T0) T0 = Date.now();
    if (window.matchMedia?.('(prefers-reduced-motion: reduce)').matches) return;
    let id = 0; const lag = (start % 3) * 380;
    const next = () => { const now = Date.now() - T0 - lag; id = window.setTimeout(() => { if (!document.hidden && !document.documentElement.classList.contains('se-o-hold')) { const m = Math.max(1, Math.round((Date.now() - T0 - lag) / BEAT)); if (m !== cur.current) { setPrev(cur.current); cur.current = m; setN(m); } } next(); }, BEAT - (((now % BEAT) + BEAT) % BEAT) + 4); };
    next(); return () => window.clearTimeout(id);
  }, [live, start, list.length]);
  useEffect(() => { if (prev == null) return; const id = window.setTimeout(() => setPrev(null), 1000); return () => window.clearTimeout(id); }, [prev, n]);
  if (!list.length) return null;
  const at = (k: number) => list[k % list.length], tone = (k: number) => TONES[(k + start) % 3], a = at(n);
  return (
    <a ref={box} className={'adz ' + size + (live ? ' live' : '')} data-t={tone(n)} href={a.href || '#parts'} onClick={a.go ? (e) => { e.preventDefault(); a.go!(); } : undefined}>
      {prev != null ? <Layer key={prev} a={at(prev)} tone={tone(prev)} n={prev} size={size} out /> : null}
      <Layer key={n} a={a} tone={tone(n)} n={n} size={size} />
      {list.length > 1 ? <span className="adz-bar" aria-hidden="true">{list.map((x, k) => <i key={x.id + k} className={k === n % list.length ? 'on' : ''} />)}</span> : null}
    </a>
  );
}
