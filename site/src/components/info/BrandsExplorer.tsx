'use client';
// CC p65-67 (owner: "brands page: not boxes. A profile for each brand (founding date, speciality), its models in branches
// with pictures, details once clicked, linked to the shop; the manufacturers the same; and the grades page only shows four
// qualities when we added more: quick view, detail, brands covered, comparisons, shop links").
// Three explorers built from the real catalogue: brands (profile + series + models + model facts), makers (profile + what
// they make + brands covered) and all ten grades (quick view + compare two). Model facts come only from modelSpecs.ts
// (each one checked, with its source); anything not confirmed is left out, never guessed.
import React, { useEffect, useMemo, useState } from 'react';
import { T } from '@/components/site/ui';
import SEBrandLogo from '@/components/dc/SEBrandLogo';
import ModelPhoto, { hasModelPhoto } from '@/components/shop/ModelPhoto';
import { brandInk } from '@/lib/brandInk';
import { specOf } from '@/content/modelSpecs';

type Brand = { id: string; name: string; group: string };
type Model = { id: string; brand_id: string; series: string; name: string; device: string };
type Part = { id: string; brand: string; model_id?: string; model?: string; grade: string; manufacturer: string; category: string };
type Cat = { id: string; name: string };

// well-known public facts about each company (founding year, head office, what it is known for)
const FACT: Record<string, [number, string, string, string]> = {
  apple: [1976, 'Cupertino', 'USA', 'Own chips and software. Some parts are paired to the phone, so screens and batteries need careful fitting.'],
  samsung: [1969, 'Suwon', 'South Korea', 'Makes its own AMOLED screens, which many other brands use too.'],
  xiaomi: [2010, 'Beijing', 'China', 'High specs for the price, and a huge range of models.'],
  redmi: [2013, 'Beijing', 'China', 'Xiaomi’s value line: big screens and strong batteries at low prices.'],
  poco: [2018, 'Beijing', 'China', 'Xiaomi’s performance line: fast chips at mid-range prices.'],
  huawei: [1987, 'Shenzhen', 'China', 'Strong cameras, with its own chips (Kirin) and software (HarmonyOS).'],
  honor: [2013, 'Shenzhen', 'China', 'Started inside Huawei and became independent in 2020.'],
  oppo: [2004, 'Dongguan', 'China', 'Fast charging (VOOC) and slim, camera-focused designs.'],
  realme: [2018, 'Shenzhen', 'China', 'Started as an Oppo line: affordable phones with fast charging.'],
  oneplus: [2013, 'Shenzhen', 'China', 'Smooth software and very fast charging; part of the Oppo family.'],
  vivo: [2009, 'Dongguan', 'China', 'Camera-focused phones, from the same family as Oppo.'],
  infinix: [2013, 'Hong Kong', 'China', 'Transsion group: big batteries and screens at low prices.'],
  tecno: [2006, 'Shenzhen', 'China', 'Transsion group: phones made for African markets first.'],
  google: [2016, 'Mountain View', 'USA', 'Google’s own Pixel phones: clean Android and strong photo processing.'],
  nokia: [1865, 'Espoo', 'Finland', 'Phones made by HMD since 2016: tough, simple and long-lasting.'],
};
const GROUP: Record<string, string> = { standalone: 'Independent', 'xiaomi-group': 'Xiaomi Group', bbk: 'BBK / OPlus Group', transsion: 'Transsion Group' };

/* ───────────── brands ───────────── */
export function BrandExplorer({ brands, models, parts, cats }: { brands: Brand[]; models: Model[]; parts: Part[]; cats: Cat[] }) {
  const [bid, setBid] = useState(brands[0]?.id || ''), [ser, setSer] = useState(''), [mid, setMid] = useState(''), [q, setQ] = useState(''), [all, setAll] = useState(false);
  // a link like /brands?model=apple-iphone-12 (from the Repair Lab or a part page) opens that brand with the model's card
  useEffect(() => { const id = new URLSearchParams(location.search).get('model'); const m = id && models.find((x) => x.id === id); if (m) { setBid(m.brand_id); setMid(m.id); setAll(true); } }, [models]);
  const byModel = useMemo(() => { const m = new Map<string, Part[]>(); parts.forEach((p) => { if (p.model_id) m.set(p.model_id, [...(m.get(p.model_id) || []), p]); }); return m; }, [parts]);
  const b = brands.find((x) => x.id === bid) || brands[0];
  const ms = models.filter((m) => m.brand_id === b.id);
  const series = [...new Set(ms.map((m) => m.series).filter(Boolean))];
  const needle = q.trim().toLowerCase();
  // the search looks through every brand; a pick from another brand switches the profile to it
  const hits = needle.length > 1 ? models.filter((m) => (m.name + ' ' + m.series).toLowerCase().includes(needle)).slice(0, 8) : [];
  // newest first, models with parts in the shop first, models with a photo before those without
  const list = ms.filter((m) => !ser || m.series === ser).sort((a, c) => (byModel.has(c.id) ? 1 : 0) - (byModel.has(a.id) ? 1 : 0) || (hasModelPhoto(c.id) ? 1 : 0) - (hasModelPhoto(a.id) ? 1 : 0));
  const shown = all ? list : list.slice(0, 12);
  const sel = ms.find((m) => m.id === mid) || null;
  const f = FACT[b.id], np = parts.filter((p) => p.brand === b.id).length;
  const pick = (id: string) => { setBid(id); setSer(''); setMid(''); setAll(false); };
  const fmt = (s: string) => (/ series$/i.test(s) ? T('{x} series').replace('{x}', s.replace(/ series$/i, '')) : s);
  return (
    <div className="bx" style={{ ['--bc' as string]: brandInk(b.id) } as React.CSSProperties}>
      <div className="bx-find">
        <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><circle cx="11" cy="11" r="7" /><path d="m20 20-3.5-3.5" /></svg>
        <input value={q} onChange={(e) => setQ(e.target.value)} placeholder={T('Find your phone: type a model, e.g. Galaxy A54')} aria-label={T('Find your phone')} />
        {hits.length ? (
          <span className="bx-hits" role="listbox">{hits.map((m) => (
            <button key={m.id} type="button" role="option" aria-selected="false" onClick={() => { setBid(m.brand_id); setSer(''); setMid(m.id); setQ(''); setAll(true); }}>
              <span className="bx-hp">{hasModelPhoto(m.id) ? <ModelPhoto id={m.id} h={34} /> : null}</span><b data-no-i18n="">{m.name}</b><small>{brands.find((x) => x.id === m.brand_id)?.name}</small>
            </button>
          ))}</span>
        ) : needle.length > 1 ? <span className="bx-hits"><em>{T('No model found. Try the model code from the phone settings.')}</em></span> : null}
      </div>

      <div className="bx-rail" role="tablist" aria-label={T('Phone brands')}>{brands.map((x) => (
        <button key={x.id} type="button" role="tab" aria-selected={x.id === b.id} className={x.id === b.id ? 'on' : ''} onClick={() => pick(x.id)} style={{ ['--bc' as string]: brandInk(x.id) } as React.CSSProperties}>
          <SEBrandLogo brand={x.id} h={20} fit="110x24" color={x.id === b.id ? brandInk(x.id) : undefined} />
        </button>
      ))}</div>

      <div className="bx-body" key={b.id}>
        <aside className="bx-pro">
          <span className="bx-logo"><SEBrandLogo brand={b.id} h={34} fit="190x40" color={brandInk(b.id)} /></span>
          {f ? <p className="bx-known">{T(f[3])}</p> : null}
          <dl className="bx-facts">
            {f ? <div><dt>{T('Founded')}</dt><dd>{f[0]}</dd></div> : null}
            {f ? <div><dt>{T('Head office')}</dt><dd><span data-no-i18n="">{f[1]}</span>, {T(f[2])}</dd></div> : null}
            <div><dt>{T('Group')}</dt><dd>{T(GROUP[b.group] || b.group)}</dd></div>
          </dl>
          <div className="bx-nums">
            <span><b>{ms.length}</b><small>{T('models')}</small></span>
            <span><b>{series.length || 1}</b><small>{T('Series')}</small></span>
            <span><b>{np}</b><small>{T('parts in the shop')}</small></span>
          </div>
          <span className="sp-acts"><a className="sp-btn sm" href={'/shop?brand=' + b.id}>{T('Shop')} {b.name}</a><a className="sp-btn sm ghost" href={'/repair?brand=' + b.id}>{T('Repairs')}</a></span>
        </aside>

        <div className="bx-models">
          {series.length > 1 ? (
            <div className="bx-ser" role="tablist" aria-label={T('Series')}>
              <button type="button" className={!ser ? 'on' : ''} onClick={() => { setSer(''); setAll(false); }}>{T('All series')}</button>
              {series.map((s) => <button key={s} type="button" className={ser === s ? 'on' : ''} onClick={() => { setSer(s); setAll(false); }} data-no-i18n="">{fmt(s)}</button>)}
            </div>
          ) : null}
          <div className="bx-grid">{shown.map((m, i) => {
            const n = byModel.get(m.id)?.length || 0;
            return (
              <button key={m.id} type="button" className={'bx-m' + (m.id === mid ? ' on' : '')} onClick={() => setMid(m.id === mid ? '' : m.id)} style={{ ['--i' as string]: i % 12 } as React.CSSProperties}>
                <span className="bx-mp">{hasModelPhoto(m.id) ? <ModelPhoto id={m.id} h={86} /> : <i className="bx-ph" aria-hidden="true" />}</span>
                <b data-no-i18n="">{m.name}</b>
                <small>{n ? n + ' ' + T('parts') : T('On request')}</small>
              </button>
            );
          })}</div>
          {list.length > 12 ? <button type="button" className="bx-more" onClick={() => setAll(!all)}>{all ? T('Show fewer') : T('Show all {n} models').replace('{n}', String(list.length))}</button> : null}
          {!list.length ? <p className="bx-empty">{T('Models coming soon')}</p> : null}
        </div>

        <ModelCard m={sel} parts={sel ? byModel.get(sel.id) || [] : []} cats={cats} brand={b.name} />
      </div>
    </div>
  );
}

function ModelCard({ m, parts, cats, brand }: { m: Model | null; parts: Part[]; cats: Cat[]; brand: string }) {
  if (!m) return <aside className="bx-card idle"><i className="bx-tap" aria-hidden="true" /><p>{T('Pick a model to see its details.')}</p></aside>;
  const sp = specOf(m.id);
  const fam = Object.entries(parts.reduce<Record<string, number>>((a, p) => { a[p.category] = (a[p.category] || 0) + 1; return a; }, {})).sort((a, c) => c[1] - a[1]);
  const rows: [string, string][] = sp ? ([['Released', sp.year ? String(sp.year) : ''], ['Screen', sp.display || ''], ['Chip', sp.chip || ''], ['Battery', sp.battery || ''], ['Storage', (sp.storage || []).join(' · ')]] as [string, string][]).filter((r) => r[1]) : [];
  return (
    <aside className="bx-card" key={m.id}>
      <span className="bx-cp">{hasModelPhoto(m.id) ? <ModelPhoto id={m.id} h={150} /> : <i className="bx-ph big" aria-hidden="true" />}</span>
      <small className="bx-cb">{brand}{m.series ? ' · ' : ''}<span data-no-i18n="">{m.series}</span></small>
      <b className="bx-cn" data-no-i18n="">{m.name}</b>
      {rows.length ? <dl className="bx-spec">{rows.map(([k, v]) => <div key={k}><dt>{T(k)}</dt><dd data-no-i18n="">{v}</dd></div>)}</dl> : null}
      {sp?.note ? <p className="bx-note">{sp.note}</p> : null}
      <span className="bx-fam-h">{T('Parts we carry')}</span>
      {fam.length ? <span className="bx-fam">{fam.map(([c, n]) => <a key={c} href={'/shop?model=' + m.id + '&cat=' + c}>{T(cats.find((x) => x.id === c)?.name || c)}<em>{n}</em></a>)}</span> : <p className="bx-note">{T('No parts in the shop yet: ask us, we source on request.')}</p>}
      <span className="sp-acts">
        <a className="sp-btn sm" href={'/shop?model=' + m.id}>{T('Shop these parts')}</a>
        <a className="sp-btn sm ghost" href={'/repair?model=' + m.id}>{T('Book a repair')}</a>
      </span>
      <small className="bx-src">{T('Facts we have not confirmed yet are left out.')}</small>
    </aside>
  );
}

/* ───────────── makers ───────────── */
type Maker = { id: string; name: string; t: string; d: string; w: string; n: number; grades: string[] };
export function MakerExplorer({ makers, gradeNames, parts, brands, cats }: { makers: Maker[]; gradeNames: Record<string, string>; parts: Part[]; brands: Brand[]; cats: Cat[] }) {
  const [id, setId] = useState(makers[0]?.id || '');
  const m = makers.find((x) => x.id === id) || makers[0]; if (!m) return null;
  const ps = parts.filter((p) => p.manufacturer === m.id);
  const bs = brands.filter((b) => ps.some((p) => p.brand === b.id));
  const fam = Object.entries(ps.reduce<Record<string, number>>((a, p) => { a[p.category] = (a[p.category] || 0) + 1; return a; }, {})).sort((a, c) => c[1] - a[1]).slice(0, 6);
  const mono = (s: string) => s.replace(/[^A-Za-z]/g, '').slice(0, 2).toUpperCase();
  return (
    <div className="mx2">
      <div className="mx2-list" role="tablist" aria-label={T('Part manufacturers')}>{makers.map((x) => (
        <button key={x.id} type="button" role="tab" aria-selected={x.id === m.id} className={x.id === m.id ? 'on' : ''} onClick={() => setId(x.id)}>
          <span className="mx2-mono" aria-hidden="true">{mono(x.name)}</span><span><b>{x.name}</b>{x.t && x.t !== x.name ? <small>{T(x.t)}</small> : null}</span><em>{x.n}</em>
        </button>
      ))}</div>
      <article className="mx2-pro" key={m.id}>
        <span className="mx2-top"><span className="mx2-mono big" aria-hidden="true">{mono(m.name)}</span><span><b>{m.name}</b>{m.t && m.t !== m.name ? <small>{T(m.t)}</small> : <small>{T('Part manufacturer')}</small>}</span></span>
        <p>{T(m.d)}</p>
        <div className="mx2-row">
          <div><span className="mx2-k">{T('Warranty')}</span><span className="mx2-v">{T(m.w)}</span></div>
          <div><span className="mx2-k">{T('Grades it makes')}</span><span className="mx2-g">{m.grades.length ? m.grades.map((g) => <span key={g} className={'pc-gr g-' + g}>{gradeNames[g]}</span>) : <small>{T('On request')}</small>}</span></div>
          <div><span className="mx2-k">{T('In the shop')}</span><span className="mx2-v"><b>{ps.length}</b> {T('parts')}</span></div>
        </div>
        <span className="mx2-k">{T('Brands covered')}</span>
        <span className="mx2-brands">{bs.length ? bs.map((b) => <a key={b.id} href={'/shop?maker=' + m.id + '&brand=' + b.id} title={b.name}><SEBrandLogo brand={b.id} h={16} fit="88x20" color={brandInk(b.id)} /></a>) : <small>{T('On request')}</small>}</span>
        {fam.length ? <><span className="mx2-k">{T('Most made')}</span><span className="bx-fam">{fam.map(([c, n]) => <a key={c} href={'/shop?maker=' + m.id + '&cat=' + c}>{T(cats.find((x) => x.id === c)?.name || c)}<em>{n}</em></a>)}</span></> : null}
        <span className="sp-acts"><a className="sp-btn sm" href={'/shop?maker=' + m.id}>{T('Shop')} {m.name} →</a></span>
      </article>
    </div>
  );
}

/* ───────────── grades ───────────── */
// qualitative 1–5 guide per axis (Brightness, Colour, Touch, Battery life, Value, Warranty), the same scale as the shop
const CMP: Record<string, number[]> = {
  OR: [5, 5, 5, 5, 2, 5], CO: [4, 4, 4, 4, 3, 4], ST: [3, 3, 4, 3, 4, 3], AQ: [4, 4, 4, 4, 4, 3], AA: [3, 3, 3, 3, 4, 2],
  OL: [4, 5, 5, 4, 3, 4], OB: [5, 5, 5, 4, 3, 3], OS: [4, 5, 4, 4, 4, 3], IN: [3, 3, 4, 3, 5, 2],
};
const AX = ['Brightness', 'Colour', 'Touch', 'Battery life', 'Value', 'Warranty'];
const LINE: Record<string, [string, string]> = {
  OR: ['The original', 'Exactly what the phone came with.'],
  CO: ['Made to match', 'Made by a third party to fit and work like the original.'],
  ST: ['Everyday quality', 'Good, honest quality at a fair price.'],
  AQ: ['Everyday value', 'A high-grade copy, close to the original.'],
  AA: ['Budget copy', 'A step under AAA, for the lowest price.'],
  OL: ['Deep blacks', 'Flexible OLED, close to original, a fair price.'],
  OB: ['Full-size OLED', 'A full-size OLED panel with the original look.'],
  OS: ['Compact OLED', 'A compact OLED panel with the original colours.'],
  IN: ['Best price', 'An LCD with the touch built in: bright and reliable.'],
  OT: ['Other qualities', 'Something specific? We source it on request.'],
};
export function GradeLab({ gradeNames, parts, brands }: { gradeNames: Record<string, string>; parts: Part[]; brands: Brand[] }) {
  const G = Object.keys(gradeNames);
  const [g, setG] = useState(G[0] || 'OR'), [vs, setVs] = useState('');
  const ps = parts.filter((p) => p.grade === g), bs = brands.filter((b) => ps.some((p) => p.brand === b.id));
  const a = CMP[g], c = vs ? CMP[vs] : null;
  return (
    <div className="gl">
      <div className="gl-rail" role="tablist" aria-label={T('All grades')}>{G.map((x, k) => (
        <button key={x} type="button" role="tab" aria-selected={x === g} className={x === g ? 'on' : ''} onClick={() => { setG(x); if (vs === x) setVs(''); }} style={{ ['--i' as string]: k } as React.CSSProperties}>
          <span className={'pc-gr g-' + x}>{gradeNames[x]}</span><small>{T((LINE[x] || [''])[0])}</small><em>{parts.filter((p) => p.grade === x).length}</em>
        </button>
      ))}</div>
      <div className="gl-body" key={g + vs}>
        <div className="gl-pro">
          <span className={'pc-gr g-' + g}>{gradeNames[g]}</span>
          <b className="gl-t">{T((LINE[g] || [gradeNames[g]])[0])}</b>
          <p>{T((LINE[g] || ['', ''])[1])}</p>
          <span className="mx2-k">{T('Brands covered')}</span>
          <span className="mx2-brands">{bs.length ? bs.map((b) => <a key={b.id} href={'/shop?grade=' + g + '&brand=' + b.id} title={b.name}><SEBrandLogo brand={b.id} h={15} fit="80x18" color={brandInk(b.id)} /></a>) : <small>{T('On request')}</small>}</span>
          <span className="sp-acts"><a className="sp-btn sm" href={'/shop?grade=' + g}>{T('Shop')} {gradeNames[g]} →</a></span>
        </div>
        <div className="gl-cmp">
          <span className="gl-vs">
            <span className="mx2-k">{T('Compare with')}</span>
            <span className="gl-vs-b">{G.filter((x) => x !== g && CMP[x]).map((x) => <button key={x} type="button" className={x === vs ? 'on' : ''} onClick={() => setVs(x === vs ? '' : x)}>{gradeNames[x]}</button>)}</span>
          </span>
          {a ? (
            <div className="gl-bars">{AX.map((ax, i) => (
              <div key={ax} className="gl-bar">
                <span>{T(ax)}</span>
                <span className="gl-tr"><i className="a" style={{ ['--v' as string]: a[i] / 5 } as React.CSSProperties} />{c ? <i className="b" style={{ ['--v' as string]: c[i] / 5 } as React.CSSProperties} /> : null}</span>
                <em>{a[i]}{c ? <small> · {c[i]}</small> : null}</em>
              </div>
            ))}
              <span className="gl-key"><i className="a" />{gradeNames[g]}{c ? <><i className="b" />{gradeNames[vs]}</> : null}</span>
            </div>
          ) : <p className="gl-req">{T('Something specific? We source it on request.')}</p>}
          <small className="gc-note">{T('A guide to how the grades usually compare. Each part’s own label and warranty are on its page.')}</small>
        </div>
      </div>
    </div>
  );
}
