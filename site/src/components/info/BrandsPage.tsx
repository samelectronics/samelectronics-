'use client';
// P4 · BRANDS & MANUFACTURERS (/brands): every phone brand we stock (with its models, series and parts) and every parts
// manufacturer (Service Pack, OEM, GX, ZY…) explained — who makes it, what it is like, which grades and warranty. Shop
// products link here (#apple, #maker-gx). Manufacturer descriptions are drafts for the owner to confirm.
import React, { useEffect, useState } from 'react';
import { data, products } from '@/lib/catalog';
import { PageHero, T, useRise } from '@/components/site/ui';
import { BrandExplorer, MakerExplorer, GradeLab } from './BrandsExplorer';

const MAKER: Record<string, [string, string, string]> = {
  'service-pack': ['The brand’s own part', 'Original parts in the brand’s service packaging, the same ones authorised service centres fit. Exact colors, brightness, touch and battery life.', 'Original · 6 months'],
  oem: ['Made by the original supplier', 'Produced by the factories that supply the brands, sold outside the brand’s own box. Very close to original.', 'Original / Compatible · up to 6 months'],
  repaied: ['Refurbished original', 'Original parts recovered and rebuilt (for example a new glass on an original panel), then tested.', 'Original grade · 3 months'],
  oled: ['OLED panels', 'Flexible OLED panels made to the original specification: deep blacks and true colors.', 'OLED Soft / Big / Small · 3 months'],
  gx: ['GX', 'A well-known aftermarket maker with consistent quality and packaging; our usual AAA choice.', 'AAA · 1 month'],
  zy: ['ZY', 'Aftermarket Incell and LCD panels: bright, reliable and affordable.', 'Incell · 1 month'],
  yk: ['YK', 'Aftermarket parts for the best price on older models.', 'AA / Standard · 1 month'],
  taiwan: ['Taiwan', 'Parts made in Taiwan factories, between original and aftermarket.', 'Compatible · 1–3 months'],
  anther: ['Other makers', 'Parts from other factories, tested and labelled by us.', 'As labelled'],
};

export default function BrandsPage() {
  const [ready, setReady] = useState(false);
  useEffect(() => { const iv = window.setInterval(() => { if (data() && products().length) { window.clearInterval(iv); setReady(true); } }, 60); return () => window.clearInterval(iv); }, []);
  useRise(ready);
  useEffect(() => { if (ready && location.hash) window.setTimeout(() => document.querySelector(location.hash)?.scrollIntoView({ behavior: 'smooth', block: 'start' }), 300); }, [ready]);
  const D = data(); if (!ready || !D) return <div className="shop-wait"><span /><span /><span /></div>;
  const P = products();
  return (
    <>
      <PageHero eb={T('BRANDS & MANUFACTURERS')} title={T('Every brand.')} accent={T('Every maker, explained.')} crumb={[[T('Brands & manufacturers')]]} seed={109}
        sub={T('The phones we stock parts for, and the factories behind every part, so you always know exactly what you are buying.')}>
        <div className="sp-acts"><a className="sp-btn" href="#brands">{T('Phone brands')}</a><a className="sp-btn ghost" href="#makers">{T('Part manufacturers')}</a></div>
      </PageHero>

      {/* CC p65 (owner: "the moving techy stuff in the background from two opposite directions"): two rows of outline
          brand names drift in opposite directions behind the explorer */}
      <section id="brands" className="sp-sec w bx-sec"><div className="bx-drift" aria-hidden="true" data-no-i18n="">
        {[0, 1].map((r) => <span key={r} className={'bx-row r' + r}>{[0, 1].map((k) => <span key={k}>{D.brands.map((b) => <b key={b.id}>{b.name}</b>)}</span>)}</span>)}
      </div><div className="sp-wrap">
        <div className="sp-head" data-rise><div><span className="sp-eb">{T('PHONE BRANDS')}</span><h2 className="sp-h2">{D.brands.length} {T('brands,')} {D.models.length} {T('models')}</h2><p className="sp-p">{T('Pick a brand to meet it: where it comes from, what it is known for, and every model we know, by series. Tap a model for its facts and the parts we carry.')}</p></div></div>
        <BrandExplorer brands={D.brands} models={D.models} parts={P} cats={D.categories} />
      </div></section>

      <section id="makers" className="sp-sec d"><div className="sp-wrap">
        <div className="sp-head" data-rise><div><span className="sp-eb">{T('PART MANUFACTURERS')}</span><h2 className="sp-h2" style={{ color: '#fff' }}>{T('Who makes your part.')}</h2><p className="sp-p">{T('Every part in the shop is labelled with two things: its quality, and who made it. Here is what each manufacturer means.')}</p></div></div>
        <MakerExplorer gradeNames={D.gradeNames} parts={P} brands={D.brands} cats={D.categories} makers={D.manufacturers.map((m) => { const [t, d, w] = MAKER[m.id] || ['', '', '']; const ps = P.filter((p) => p.manufacturer === m.id); return { id: m.id, name: m.name, t, d, w, n: ps.length, grades: [...new Set(ps.map((p) => p.grade))] }; })} />
      </div></section>

      <section id="grades" className="sp-sec y"><div className="sp-wrap">
        <div className="sp-head" data-rise><div><span className="sp-eb">{T('GRADES')}</span><h2 className="sp-h2">{T('{n} grades, one honest label.').replace('{n}', String(Object.keys(D.gradeNames).length))}</h2><p className="sp-p">{T('Every grade we sell, side by side. Pick one for its quick view, then compare it with another.')}</p></div></div>
        <GradeLab gradeNames={D.gradeNames} parts={P} brands={D.brands} />
      </div></section>
    </>
  );
}
