'use client';
// P2 · The shop's search: free typing like the home hero, forgiving typos ("iphon 13 scren" → iPhone 13 screen), with
// suggestions (models, brands, parts) as you type and your recent searches (kept on this device, removable).
import React, { useEffect, useMemo, useRef, useState } from 'react';
import { matchSubParts } from '@/lib/subparts';
import { FAMILIES } from '@/content/families'; // R36 J2: search shows the same part families as everywhere else
import { suggest, fix, products, aed, byId, data, prettyQuery } from '@/lib/catalog';
import { GradeTag } from './Tags';
import { reportThis } from './ShareSheets';
import { store, useStore } from '@/lib/store';
import { T } from '@/components/site/ui';
import SEBrandLogo from '@/components/dc/SEBrandLogo';
import { brandInk } from '@/lib/brandInk';
import ModelPhoto, { hasModelPhoto } from './ModelPhoto';

const TRY = ['iPhone 13 screen', 'A54 battery', 'Redmi Note 12 charging flex', 'S23 back cover', 'Pixel 7 camera'];

// the photo is chosen right here, then Samsoom opens with it already in the message: one tap, no second menu
async function sendPhoto(f: File) {
  try { const b = await createImageBitmap(f), k = Math.min(1, 1400 / Math.max(b.width, b.height)), c = document.createElement('canvas'); c.width = Math.round(b.width * k); c.height = Math.round(b.height * k); c.getContext('2d')!.drawImage(b, 0, 0, c.width, c.height); sessionStorage.setItem('se-photo', c.toDataURL('image/jpeg', .85)); } catch { /* unreadable: Samsoom's own photo menu opens instead */ }
  location.href = '/samsoom?tool=photo';
}

export default function ShopSearch({ q, onQ, onFmp, compact, count, onFilters, nFilters = 0 }: { q: string; onQ: (q: string) => void; onFmp: () => void; compact?: boolean; count?: number; onFilters?: () => void; nFilters?: number }) {
  const [v, setV] = useState(q), [open, setOpen] = useState(false), [hi, setHi] = useState(-1), [ph, setPh] = useState(0), [nw, setNw] = useState(false);
  // in the docked bar on a phone or tablet there is only room for a short hint
  useEffect(() => { if (!compact) return; const f = () => setNw(window.innerWidth <= 1100); f(); window.addEventListener('resize', f); return () => window.removeEventListener('resize', f); }, [compact]);
  const narrow = compact && nw;
  const st = useStore(), box = useRef<HTMLDivElement>(null), inp = useRef<HTMLInputElement>(null);
  // S-4c (CC28): a steady yellow outline with one soft glint at a random spot every 4-7 s (not a fast racing light)
  const bar = useRef<HTMLDivElement>(null);
  useEffect(() => {
    if (typeof window === 'undefined' || window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    let t = 0; const next = () => { t = window.setTimeout(() => { const el = bar.current; if (el && !document.hidden) { (box.current || el).style.setProperty('--ssg', Math.round(Math.random() * 360) + 'deg'); el.classList.remove('glint'); void el.offsetWidth; el.classList.add('glint'); } next(); }, 4000 + Math.random() * 3000); };
    next(); return () => window.clearTimeout(t);
  }, []);
  // R47 (owner, many times: "treat the search open and the bar where you type as ONE outline"): the panel is one frame that starts at the top of
  // the bar and grows down from it, so its bottom line really is the bar's own bottom line travelling down. The bar only sits on it, with no
  // outline of its own. On closing the frame runs back up into the bar before it goes.
  const [shown, setShown] = useState(false), [geo, setGeo] = useState({ h: 64, r: 18 });
  useEffect(() => {
    if (open) { const b = bar.current; if (b) box.current?.style.setProperty('--room', Math.max(300, window.innerHeight - b.getBoundingClientRect().top - 16) + 'px'); if (b && !shown) setGeo({ h: b.offsetHeight, r: parseFloat(getComputedStyle(b).borderTopLeftRadius) || 18 }); setShown(true); return; }
    const t = window.setTimeout(() => setShown(false), 200); return () => window.clearTimeout(t);
  }, [open]); // eslint-disable-line react-hooks/exhaustive-deps
  useEffect(() => setV(q), [q]);
  useEffect(() => { const iv = window.setInterval(() => setPh((n) => (n + 1) % TRY.length), 2600); return () => window.clearInterval(iv); }, []);
  useEffect(() => { const out = (e: PointerEvent) => { if (box.current && !box.current.contains(e.target as Node)) setOpen(false); }; document.addEventListener('pointerdown', out); return () => document.removeEventListener('pointerdown', out); }, []);
  // "/" focuses the search from anywhere in the shop
  useEffect(() => { if (compact) return; const k = (e: KeyboardEvent) => { if (e.key === '/' && !(e.target as HTMLElement).closest('input,textarea')) { e.preventDefault(); inp.current?.focus(); } }; window.addEventListener('keydown', k); return () => window.removeEventListener('keydown', k); }, []);
  const sug = useMemo(() => { if (!v.trim()) return []; const base: ReturnType<typeof suggest> = suggest(v, 9); const have = new Set(base.map((x) => x.label.toLowerCase())); const subs = matchSubParts(v).filter((x) => !have.has(x.name.toLowerCase())).slice(0, 3).map((x) => ({ kind: 'part' as const, label: x.name, sub: x.n ? x.n + ' ' + T('in stock') : T('On request'), q: x.name })); return [...base, ...subs].slice(0, 12) as ReturnType<typeof suggest>; }, [v]);
  const fx = useMemo(() => (v.trim().length > 2 ? fix(v) : null), [v]);
  const go = (s: string) => { store.searched(s); onQ(s); setV(s); setOpen(false); inp.current?.blur(); };
  const items = v.trim() ? sug.map((s) => s.q) : [...st.recent, ...TRY.filter((t) => !st.recent.includes(t)).slice(0, 4)];
  const key = (e: React.KeyboardEvent) => {
    if (e.key === 'ArrowDown') { e.preventDefault(); setOpen(true); setHi((h) => Math.min(items.length - 1, h + 1)); }
    else if (e.key === 'ArrowUp') { e.preventDefault(); setHi((h) => Math.max(-1, h - 1)); }
    else if (e.key === 'Enter') { e.preventDefault(); go(hi >= 0 && items[hi] ? items[hi] : v); }
    else if (e.key === 'Escape') setOpen(false);
  };
  return (
    <div ref={box} className={'ss' + (shown ? ' open' : '') + (shown && !open ? ' bye' : '') + (compact ? ' sm' : '')} {...(compact ? {} : { 'data-tour-step': '1', 'data-tour-title': 'Search anything', 'data-tour-text': 'Type a model, a part or both. Spelling mistakes are fine: I will understand.' })}>
      <div className="ss-bar" ref={bar}>
        <svg className="ss-ic" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2"><circle cx="11" cy="11" r="7" /><path d="m20 20-3.5-3.5" /></svg>
        <input ref={inp} value={v} onChange={(e) => { setV(e.target.value); setOpen(true); setHi(-1); }} onFocus={() => setOpen(true)} onKeyDown={key}
          placeholder={narrow ? T('Search') : T('Search') + ' “' + T(TRY[ph]) + '”'} aria-label={T('Search the shop')} autoComplete="off" spellCheck={false} />
        {v ? <button type="button" className="ss-clr" onClick={() => { setV(''); onQ(''); inp.current?.focus(); }} aria-label={T('Clear')}>×</button> : <kbd className="ss-kbd">/</kbd>}
        {count != null ? <span className="ss-n" aria-live="polite"><b>{count.toLocaleString('en-US')}</b> {T('results')}</span> : null}
        {/* owner (19 Nov): Filters sits INSIDE the search, beside the send button */}
        {onFilters ? <button type="button" className="ss-flt" onClick={onFilters} aria-label={T('Filters')} title={T('Filters')} {...(compact ? {} : { 'data-tour-step': '1.5', 'data-tour-title': 'Customize everything', 'data-tour-text': 'Filters opens Customize everything: price, quality, manufacturer, colour, warranty and how the list looks, all in one panel.', 'data-tour-mood': 'found' })}><svg width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round"><path d="M4 6h16M7 12h10M10 18h4" /></svg><span className="ss-flt-t">{T('Filters')}</span>{nFilters ? <em>{nFilters}</em> : null}</button> : null}
        <button type="button" className="ss-go" aria-label={T('Search')} onClick={() => go(v)}><svg className="ss-go-ic" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="M5 12h14M13 6l6 6-6 6" /></svg><span className="ss-go-t">{T('Search')}</span></button>
      </div>
      {shown ? (
        <div className="sfr" style={{ ['--bh' as string]: geo.h + 'px', ['--br' as string]: geo.r + 'px' } as React.CSSProperties}><div className="sfr-in" role="listbox">
          {fx && fx.changed && fx.fixed.trim() && v.trim() ? <button type="button" className="ss-fix" onClick={() => go(fx.fixed)}>{T('Did you mean')} <b>{prettyQuery(fx.fixed)}</b>?</button> : null}
          {!v.trim() && st.recent.length ? <span className="ss-h">{T('Recent searches')}<button type="button" onClick={() => store.forget()}>{T('Clear all')}</button></span> : null}
          {v.trim()
            ? (() => {
                // owner (17 Nov): a premium two-column search: grouped results on the left (logo, picture, highlighted match,
                // price), a live preview of the highlighted one on the right
                const words = v.trim().toLowerCase().split(/\s+/).filter((w) => w.length > 1);
                const mark = (txt: string) => { if (!words.length) return txt; const re = new RegExp('(' + words.map((w) => w.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')).join('|') + ')', 'ig'); return txt.split(re).map((x, k) => (k % 2 ? <strong key={k} className="ss-m">{x}</strong> : x)); };
                // brand first, then its models, then parts; when a part is named, the parts come first and the best one is previewed
                const isPart = /screen|lcd|oled|display|batter|cover|glass|housing|frame|camera|lens|flex|charg|connector|speaker|mic|button|tray|tool/i.test((fx?.fixed || v)) && sug.some((x) => x.kind === 'part' && x.id);
                const cur = (hi >= 0 ? sug[hi] : isPart ? sug.find((x) => x.kind === 'part' && x.id) : sug[0]) || sug[0];
                const rel = cur ? products().filter((p) => (cur.kind === 'part' ? p.model_id === cur.model && p.category === products().find((x) => x.id === cur.id)?.category : cur.kind === 'model' ? p.model_id === cur.model : p.brand === cur.brand)) : [];
                const pic = cur?.img || rel.find((p) => p.img)?.img;
                const of = (k: string) => sug.filter((x) => x.kind === k), rest: [string, typeof sug][] = [['BRANDS', sug.filter((x) => x.kind !== 'part' && x.kind !== 'model')], ['MODELS', of('model')]], parts: [string, typeof sug] = ['PARTS', of('part')];
                const groups = isPart ? [parts, ...rest] : [...rest, parts];
                return (
                  <div className="ss-pal">
                    <div className="ss-list">
                      {groups.map(([g, xs]) => xs.length ? (
                        <div key={g} className="ss-grp"><span className="ss-gh">{T(g)}<i>{xs.length}</i></span>
                          {xs.map((s) => { const i = sug.indexOf(s); return (
                            <button key={s.kind + s.label} type="button" role="option" aria-selected={hi === i} className={'ss-it' + (s === cur ? ' hi' : '')} onMouseEnter={() => setHi(i)} onClick={() => go(s.q)}>
                              <span className={'ss-thumb' + (s.kind === 'model' && s.model && hasModelPhoto(s.model) ? ' mdl' : '')}>{s.kind === 'model' && s.model && hasModelPhoto(s.model) ? <ModelPhoto id={s.model} h={40} /> : s.img ? <img src={s.img.replace(/-480\.webp$/, '-240.webp')} alt="" /> : s.brand ? <SEBrandLogo brand={s.brand} h={14} fit="56x16" color={brandInk(s.brand)} /> : null}</span>
                              <span className="ss-txt"><b>{mark(s.kind === 'part' ? s.label.split(' · ')[0] : s.label)}</b><small>{s.brand && s.img ? <SEBrandLogo brand={s.brand} h={10} fit="44x12" color={brandInk(s.brand)} /> : null}{T(s.sub)}</small></span>
                              {s.kind === 'part' && s.id && byId(s.id) ? <GradeTag g={byId(s.id)!.grade} name={byId(s.id)!.gradeName} size="sm" /> : null}
                              {s.price ? <span className="ss-pr">{aed(s.price, false)}</span> : (() => { const ps = products().filter((p) => (s.kind === 'model' ? p.model_id === s.model : p.brand === s.brand)); return ps.length ? <span className="ss-cnt"><b>{ps.length} {T('parts')}</b><small>{T('from')} {aed(Math.min(...ps.map((p) => p.price)), false)}</small></span> : null; })()}
                              <svg className="ss-chev" width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round"><path d="M9 6l6 6-6 6" /></svg>
                            </button>); })}
                        </div>) : null)}
                    </div>
                    {cur ? (
                      <div className="ss-prev" key={cur.label}>
                        <span className={'ss-prev-img' + (cur.kind === 'model' && cur.model && hasModelPhoto(cur.model) ? ' mdl' : '')}>{cur.kind === 'model' && cur.model && hasModelPhoto(cur.model) ? <ModelPhoto id={cur.model} h={150} /> : pic ? <img src={pic} alt="" /> : null}</span>
                        <span className="ss-prev-k">{cur.brand ? <SEBrandLogo brand={cur.brand} h={14} fit="64x16" color={brandInk(cur.brand)} /> : null}<i>{cur.kind === 'part' ? T('Part') : cur.kind === 'model' ? T('Model') : T('Brand')}</i></span>
                        {/* S-4g (CC30-31): the grade is listed once, in the price-per-grade list below, never again in the title */}
                        <b className="ss-prev-t">{cur.kind === 'part' ? cur.label.replace(/ · [^·]+$/, '') : cur.label}</b>
                        <span className="ss-prev-g">{(() => {
                          // owner (doc 1): "it shows Original twice on all parts": one row per grade, with its lowest price and how many parts
                          const by = new Map<string, { p: (typeof rel)[number]; min: number; n: number }>();
                          rel.forEach((p) => { const k = String(p.grade); const c = by.get(k); if (!c) by.set(k, { p, min: p.price, n: 1 }); else { c.n++; c.min = Math.min(c.min, p.price); } });
                          return [...by.values()].slice(0, 5).map((g) => <span key={g.p.grade}><GradeTag g={g.p.grade} name={g.p.gradeName} size="sm" /><em>{g.n > 1 ? T('from') + ' ' : ''}{aed(g.min, false)}</em></span>);
                        })()}</span>
                        <span className="ss-prev-n">{rel.length} {T('parts')}</span>
                        <button type="button" className="ss-prev-go" onClick={() => go(cur.q)}>{T('Show results')} →</button>
                        <button type="button" data-sound="report" className="ss-prev-rep" onClick={() => reportThis({ id: cur.id, title: cur.label, kind: cur.kind, img: pic, price: cur.price ? String(aed(cur.price, false)) : undefined })}>{T('Report a problem with this result')}</button>
                      </div>
                    ) : null}
                  </div>
                );
              })()
            : <>
                {st.recent.map((r, i) => (
                  <span key={r} className={'ss-it rec' + (hi === i ? ' hi' : '')} onMouseEnter={() => setHi(i)}>
                    <button type="button" onClick={() => go(r)}><svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><circle cx="12" cy="12" r="9" /><path d="M12 7v5l3 2" /></svg>{r}</button>
                    <button type="button" className="ss-del" onClick={() => store.forget(r)} aria-label={T('Remove')}>×</button>
                  </span>
                ))}
                <span className="ss-h">{T('Popular right now')}</span>
                <span className="ss-pop">{items.slice(st.recent.length).map((t, k) => <button key={t} type="button" className={'sp-chip' + (hi === st.recent.length + k ? ' y' : '')} onClick={() => go(T(t))}>{T(t)}</button>)}</span>
                {/* owner (18 Nov): a richer start: browse by part, and the quick tools */}
                <span className="ss-h">{T('Browse by part')}</span>
                {/* the same eight families, the same pictures and the same size as the tiles of the shop */}
                <span className="sfr-fams">{FAMILIES.map((fm) => <button key={fm.id} type="button" disabled={fm.soon === 'soon'} onClick={() => { setOpen(false); inp.current?.blur(); window.dispatchEvent(new CustomEvent('se:shopfam', { detail: fm.id })); }}><img src={'/assets/pose/' + fm.img + '-240.webp'} alt="" loading="lazy" /><b>{T(fm.name)}</b><small>{fm.soon === 'soon' ? T('Coming soon') : fm.soon === 'req' ? T('On request') : products().filter((x) => fm.cats.includes(x.category)).length + ' ' + T('parts')}</small></button>)}</span>
                <span className="ss-tools">
                  <button type="button" className="y" onClick={() => { setOpen(false); onFmp(); }}><svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round"><circle cx="11" cy="11" r="7" /><path d="M20 20l-3.5-3.5" /></svg>{T('Find My Part')}<small>{T('Brand → model → part')}</small></button>
                  <a href="/samsoom"><svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round"><path d="M12 3.4c4.8 0 8.6 3.2 8.6 7.3s-3.8 7.3-8.6 7.3c-.95 0-1.85-.13-2.7-.38L5.2 20.4l.85-3.6C4.5 15.4 3.4 13.2 3.4 10.7 3.4 6.6 7.2 3.4 12 3.4z" /><circle cx="9.3" cy="10.7" r="1.15" fill="currentColor" stroke="none" /><circle cx="14.7" cy="10.7" r="1.15" fill="currentColor" stroke="none" /></svg>{T('Ask Samsoom')}<small>{T('Describe it in your words')}</small></a>
                  <label className="ss-photo"><input type="file" accept="image/*" onChange={(e) => { const p = e.target.files?.[0]; if (p) sendPhoto(p); }} /><svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round"><rect x="3" y="6" width="18" height="14" rx="2.5" /><circle cx="12" cy="13" r="3.6" /></svg>{T('Search by photo')}<small>{T('A label or Settings → About')}</small></label>
                </span>
              </>}
          {!v.trim() || sug.length || (fx && fx.changed) ? null : <span className="ss-hint">{T('No quick match. Press Enter to search everything.')}</span>}
        </div></div>
      ) : null}
    </div>
  );
}
