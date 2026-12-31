'use client';
// R9 · "+ Add a device": the branded picker (no grey browser dropdown). Search a model, or pick a brand then a model; the
// models with parts in the shop come first. Styles: shop.css (.dp-*).
import ModelPhoto, { hasModelPhoto, KindPhoto } from './ModelPhoto';
import DeviceArt from './DeviceArt';
import React, { useEffect, useMemo, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import LiveSam from '@/components/samsoom/LiveSam';
import { data, products } from '@/lib/catalog';
import { T } from '@/components/site/ui';

type Kind = 'phone' | 'tablet' | 'watch';
/** owner (R10): every saved device wears a little drawing of its back: a phone with its camera block, a tablet with one
 *  lens, a watch with its strap. Graphite lines, a yellow lens ring (our colours, no brand art). */
export function DevIcon({ kind = 'phone', size = 30 }: { kind?: string; size?: number }) {
  if (kind === 'watch') return (
    <svg className="dv-ic" width={size} height={size} viewBox="0 0 32 32" aria-hidden="true"><path d="M11 3h10l1 5H10zM10 24h12l-1 5H11z" fill="#C9CCD1" /><rect x="7.5" y="7.5" width="17" height="17" rx="5" fill="#fff" stroke="#3D3E3F" strokeWidth="1.6" /><circle cx="16" cy="16" r="3.4" fill="none" stroke="#F7C032" strokeWidth="1.8" /><rect x="24.6" y="13" width="1.8" height="4.5" rx=".9" fill="#3D3E3F" /></svg>
  );
  if (kind === 'tablet') return (
    <svg className="dv-ic" width={size} height={size} viewBox="0 0 32 32" aria-hidden="true"><rect x="5" y="3" width="22" height="26" rx="3.4" fill="#fff" stroke="#3D3E3F" strokeWidth="1.6" /><circle cx="10" cy="8" r="2.3" fill="#3D3E3F" /><circle cx="10" cy="8" r="1.1" fill="none" stroke="#F7C032" strokeWidth="1" /><rect x="13" y="13" width="6" height="6" rx="1.5" fill="none" stroke="#C9CCD1" strokeWidth="1.2" /></svg>
  );
  return (
    <svg className="dv-ic" width={size} height={size} viewBox="0 0 32 32" aria-hidden="true"><rect x="8" y="2" width="16" height="28" rx="4" fill="#fff" stroke="#3D3E3F" strokeWidth="1.6" /><rect x="10.5" y="4.6" width="7.4" height="8.2" rx="2.2" fill="#3D3E3F" /><circle cx="12.6" cy="6.9" r="1.3" fill="none" stroke="#F7C032" strokeWidth="1" /><circle cx="12.6" cy="10.6" r="1.3" fill="none" stroke="#F7C032" strokeWidth="1" /><circle cx="15.9" cy="8.7" r=".8" fill="#C9CCD1" /><rect x="13.5" y="19" width="5" height="5" rx="1.4" fill="none" stroke="#C9CCD1" strokeWidth="1.1" /></svg>
  );
}

/** R12b (owner: "the phone backs in Add a device look cheap; make them like the teardown parts"): a small 3D-shaded back of
 *  the phone: a brushed metal body with a glass sheen, and the brand's own camera layout with glass lenses and rings */
/** R15 (owner: "the phones are cartoons, I asked for realistic ones"): studio renders of a real phone back for each camera
 *  layout (made with three.js: brushed metal band, glass back, lenses with rings and glints, a soft floor shadow) */
const DEV_STYLE: Record<string, string> = { apple: 'apple', samsung: 'samsung', google: 'google', xiaomi: 'xiaomi', redmi: 'xiaomi', poco: 'xiaomi', huawei: 'huawei', honor: 'huawei' };
export function DevBack({ brand = '', size = 44 }: { brand?: string; size?: number }) {
  return <img className="dv-back dv-real" src={'/assets/devices/' + (DEV_STYLE[brand] || 'generic') + '.webp'} alt="" aria-hidden="true" width={Math.round(size * 0.47)} height={size} loading="lazy" decoding="async" />;
}
export const kindOf = (id: string) => (data()?.models.find((m) => m.id === id)?.device || 'phone') as Kind;

export default function DevicePicker({ onPick, have, cls }: { onPick: (m: { id: string; name: string }) => void; have: string[]; cls?: string }) {
  const [open, setOpen] = useState(false), [q, setQ] = useState(''), [brand, setBrand] = useState('apple'), [kinds, setKinds] = useState<Kind[]>(['phone']), box = useRef<HTMLSpanElement>(null), pane = useRef<HTMLDivElement>(null), inp = useRef<HTMLInputElement>(null);
  const D = data();
  const stocked = useMemo(() => { const m = new Map<string, number>(); products().forEach((p) => m.set(p.model_id, (m.get(p.model_id) || 0) + 1)); return m; }, [open]);
  useEffect(() => { const out = (e: PointerEvent) => { if (box.current && !box.current.contains(e.target as Node) && !(pane.current && pane.current.contains(e.target as Node))) setOpen(false); }; const esc = (e: KeyboardEvent) => { if (e.key === 'Escape') setOpen(false); }; document.addEventListener('pointerdown', out); document.addEventListener('keydown', esc); return () => { document.removeEventListener('pointerdown', out); document.removeEventListener('keydown', esc); }; }, []);
  useEffect(() => { if (open) window.setTimeout(() => inp.current?.focus(), 40); }, [open]);
  if (!D) return null;
  // R40 H18 (owner: "every model in Add device even if we don't have it; remove All; let me pick several"): every model of the
  // brand is here, newest first, phones / tablets / watches each in their own group; a tap adds or removes, the panel stays open
  const s = q.trim().toLowerCase().replace(/[\s-]/g, ''), bOf = (id: string) => D.brands.find((b) => b.id === id)?.name || '';
  const brands = D.brands.filter((b) => D.models.some((m) => m.brand_id === b.id));
  const nw = (m: unknown) => (m as { nw?: number }).nw ?? 1e9;
  const list = (s ? D.models.filter((m) => (bOf(m.brand_id) + m.name + (m.model_numbers || []).join('')).toLowerCase().replace(/[\s-]/g, '').includes(s)).slice(0, 120) : D.models.filter((m) => m.brand_id === brand && kinds.includes((m.device || 'phone') as Kind))).sort((a, b) => nw(a) - nw(b));
  const KN: [Kind, string][] = [['phone', 'Phones'], ['tablet', 'Tablets'], ['watch', 'Watches']];
  const groups = KN.map(([k, l]) => ({ k, l, ms: list.filter((m) => (m.device || 'phone') === k) })).filter((g) => g.ms.length);
  const nOf = (k: Kind) => D.models.filter((m) => m.brand_id === brand && (m.device || 'phone') === k).length;
  return (
    <span ref={box} className={'dp' + (open ? ' open' : '')}>
      {cls ? <button type="button" className={cls} aria-expanded={open} onClick={() => setOpen(!open)}><b aria-hidden="true">+</b>{T('Add a device')}</button> : <button type="button" className="dp-btn" aria-expanded={open} onClick={() => setOpen(!open)}>
        <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><rect x="6" y="2" width="12" height="20" rx="3" /><path d="M11 18h2" /></svg>
        {T('Add a device')}<svg className="dp-chev" width="10" height="10" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.8"><path d="M6 9l6 6 6-6" /></svg>
      </button>}
      {/* owner (19 Nov): a proper, centred pop-up in the site's style (not a side pop-out) */}
      {open && typeof document !== 'undefined' ? createPortal(
        <div className="dvx-veil">
        <div ref={pane} className="dvx" role="dialog" aria-modal="true" aria-label={T('Add a device')}>
          <span className="dvx-h"><span className="dvx-s" aria-hidden="true"><LiveSam fit size={60} pose="happy" /></span><span><b>{T('Add a device')}</b><small>{T('Save the devices you fix most. I will mark every part that fits them.')}</small></span><button type="button" className="dvx-x" aria-label={T('Close')} onClick={() => setOpen(false)}><svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round"><path d="M6 6l12 12M18 6L6 18" /></svg></button></span>
          <label className="dvx-q"><svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round"><circle cx="11" cy="11" r="7" /><path d="m20 20-3.5-3.5" /></svg><input ref={inp} value={q} onChange={(e) => setQ(e.target.value)} placeholder={T('Type your model, e.g. A54')} /></label>
          {!s ? <span className="dvx-f">
            <span className="dvx-b">{brands.map((b) => <button key={b.id} type="button" data-no-i18n="" aria-pressed={brand === b.id} className={brand === b.id ? 'on' : ''} onClick={() => { setBrand(b.id); if (!D.models.some((m) => m.brand_id === b.id && kinds.includes((m.device || 'phone') as Kind))) setKinds(['phone']); }}>{b.name}</button>)}</span>
            <span className="dvx-k" role="group">{KN.map(([k, l]) => { const on = kinds.includes(k), n = nOf(k); return n ? <button key={k} type="button" aria-pressed={on} className={on ? 'on' : ''} onClick={() => { const nx = on ? kinds.filter((x) => x !== k) : [...kinds, k]; if (nx.length) setKinds(nx); }}>{T(l)} <em>{n}</em></button> : null; })}</span>
          </span> : null}
          <span className="dvx-l" key={brand + kinds.join() + (s ? 's' : '')}>
            {groups.length ? groups.map((g) => <React.Fragment key={g.k}>
              {groups.length > 1 ? <span className="dvx-g">{T(g.l)}</span> : null}
              {g.ms.map((m) => { const on = have.includes(m.id), n = stocked.get(m.id) || 0; return (
              <button key={m.id} type="button" aria-pressed={on} className={'dvx-i' + (on ? ' on' : '')} onClick={() => onPick({ id: m.id, name: m.name })}>
                <span className="dvx-ph">{hasModelPhoto(m.id) ? <ModelPhoto id={m.id} h={92} /> : <DeviceArt kind={m.device || 'phone'} brand={m.brand_id} h={84} />}</span>
                <b data-no-i18n="">{m.name}</b><small className={n ? 'in' : ''}>{n ? n + ' ' + T('parts') : T('On request')}</small>
                <i aria-hidden="true"><svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="3.6" strokeLinecap="round" strokeLinejoin="round"><path d="M5 12.5l4.5 4.5L19 7.5" /></svg></i>
              </button>); })}
            </React.Fragment>) : <span className="dvx-0">{T('No model matches. Ask Samsoom and we will check.')}</span>}
          </span>
          <span className="dvx-e"><span><b>{have.length}</b> {T('My devices')}</span><button type="button" onClick={() => { setOpen(false); setQ(''); }}>{T('Done')}</button></span>
        </div>
        </div>, document.body) : null}
    </span>
  );
}
