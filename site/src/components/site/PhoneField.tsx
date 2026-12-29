'use client';
// MB4 (owner: "country code first, a drop-down with the flag, then the number ... know when someone is lying: each
// country code has a certain amount of numbers"): one phone field for every form. The country is picked from a list
// with flags; the number is checked against that country's real length, and the error says exactly what is wrong.
import React, { useEffect, useMemo, useRef, useState } from 'react';
import { T } from '@/components/site/ui';

// [iso, name, dial, min digits, max digits] of the national number (without the leading 0)
export const DIAL: [string, string, string, number, number][] = [
  ['ae', 'United Arab Emirates', '971', 8, 9], ['sa', 'Saudi Arabia', '966', 9, 9], ['om', 'Oman', '968', 8, 8], ['qa', 'Qatar', '974', 8, 8],
  ['kw', 'Kuwait', '965', 8, 8], ['bh', 'Bahrain', '973', 8, 8], ['jo', 'Jordan', '962', 8, 9], ['lb', 'Lebanon', '961', 7, 8],
  ['sy', 'Syria', '963', 9, 9], ['iq', 'Iraq', '964', 10, 10], ['ye', 'Yemen', '967', 9, 9], ['ir', 'Iran', '98', 10, 10],
  ['tr', 'Türkiye', '90', 10, 10], ['eg', 'Egypt', '20', 10, 10], ['ly', 'Libya', '218', 9, 9], ['tn', 'Tunisia', '216', 8, 8],
  ['dz', 'Algeria', '213', 9, 9], ['ma', 'Morocco', '212', 9, 9], ['sd', 'Sudan', '249', 9, 9], ['er', 'Eritrea', '291', 7, 7],
  ['et', 'Ethiopia', '251', 9, 9], ['so', 'Somalia', '252', 7, 9], ['ke', 'Kenya', '254', 9, 9], ['tz', 'Tanzania', '255', 9, 9],
  ['ug', 'Uganda', '256', 9, 9], ['km', 'Comoros', '269', 7, 7], ['ng', 'Nigeria', '234', 10, 10], ['gh', 'Ghana', '233', 9, 9],
  ['sn', 'Senegal', '221', 9, 9], ['bf', 'Burkina Faso', '226', 8, 8], ['pk', 'Pakistan', '92', 10, 10], ['in', 'India', '91', 10, 10],
  ['bd', 'Bangladesh', '880', 10, 10], ['lk', 'Sri Lanka', '94', 9, 9], ['np', 'Nepal', '977', 10, 10], ['af', 'Afghanistan', '93', 9, 9],
  ['ph', 'Philippines', '63', 10, 10], ['cn', 'China', '86', 11, 11], ['hk', 'Hong Kong', '852', 8, 8], ['my', 'Malaysia', '60', 9, 10],
  ['id', 'Indonesia', '62', 9, 12], ['th', 'Thailand', '66', 9, 9], ['az', 'Azerbaijan', '994', 9, 9], ['ru', 'Russia', '7', 10, 10],
  ['ua', 'Ukraine', '380', 9, 9], ['ro', 'Romania', '40', 9, 9], ['es', 'Spain', '34', 9, 9], ['gb', 'United Kingdom', '44', 10, 10],
  ['de', 'Germany', '49', 10, 11], ['fr', 'France', '33', 9, 9], ['it', 'Italy', '39', 9, 10], ['nl', 'Netherlands', '31', 9, 9],
  ['us', 'United States', '1', 10, 10], ['ca', 'Canada', '1', 10, 10], ['au', 'Australia', '61', 9, 9],
];
const byIso = (iso: string) => DIAL.find((d) => d[0] === iso) || DIAL[0];

/** "+971 50 123 4567" → { iso, national digits } (longest dial code first; a leading 0 is dropped) */
export function splitPhone(v: string, fallback = 'ae'): { iso: string; num: string } {
  const s = (v || '').trim(), dg = s.replace(/[^0-9]/g, '');
  if (s.startsWith('+') || s.startsWith('00')) {
    const d = s.startsWith('00') ? dg.slice(2) : dg;
    const m = [...DIAL].sort((a, b) => b[2].length - a[2].length).find((x) => d.startsWith(x[2]));
    if (m) return { iso: m[0], num: d.slice(m[2].length) };
  }
  return { iso: fallback, num: dg.replace(/^0+/, '') };
}
/** '' when fine, otherwise the exact reason (already translated) */
export function phoneError(v: string, required = true): string {
  const { iso, num } = splitPhone(v); const c = byIso(iso);
  if (!num) return required ? T('Please type your WhatsApp number.') : '';
  if (/[^0-9+\s()-]/.test(v.replace(/^\+/, ''))) return T('A phone number has digits only.');
  if (num.length < c[3] || num.length > c[4]) return T('Numbers in {x} have {n} digits after +{d}.').replace('{x}', T(c[1])).replace('{n}', c[3] === c[4] ? String(c[3]) : c[3] + '–' + c[4]).replace('{d}', c[2]);
  if (iso === 'ae' && !/^(5[0-9]|[2-79])/.test(num)) return T('UAE mobile numbers start with 5, e.g. +971 50 123 4567.');
  return '';
}

export default function PhoneField({ label, value, onChange, bad, required = true, hint }: { label: string; value: string; onChange: (v: string) => void; bad?: boolean; required?: boolean; hint?: string }) {
  const init = useMemo(() => splitPhone(value), []); // eslint-disable-line react-hooks/exhaustive-deps
  const [iso, setIso] = useState(init.iso), [num, setNum] = useState(init.num), [open, setOpen] = useState(false), [q, setQ] = useState('');
  const box = useRef<HTMLDivElement>(null), c = byIso(iso);
  useEffect(() => { if (!open) return; const f = (e: MouseEvent) => { if (box.current && !box.current.contains(e.target as Node)) setOpen(false); }; document.addEventListener('mousedown', f); return () => document.removeEventListener('mousedown', f); }, [open]);
  const emit = (i: string, n: string) => onChange(n ? '+' + byIso(i)[2] + ' ' + n.replace(/\D/g, '') : '');
  const list = DIAL.filter((d) => !q || T(d[1]).toLowerCase().includes(q.toLowerCase()) || d[1].toLowerCase().includes(q.toLowerCase()) || d[2].startsWith(q.replace(/^\+/, '')));
  const err = value ? phoneError(value, required) : '';
  return (
    <div className={'pf' + (bad ? ' bad' : '')} ref={box}>
      <span className="pf-l">{label}{required ? <em aria-hidden="true"> *</em> : null}</span>
      <div className="pf-row">
        <button type="button" className="pf-cc" aria-haspopup="listbox" aria-expanded={open} onClick={() => setOpen(!open)}>
          <img src={'/flags/' + iso + '.svg'} alt="" /><b dir="ltr">+{c[2]}</b><svg width="10" height="10" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="3" aria-hidden="true"><path d="M6 9l6 6 6-6" /></svg>
        </button>
        <input inputMode="tel" autoComplete="tel-national" dir="ltr" value={num} aria-invalid={bad || !!err || undefined}
          placeholder={iso === 'ae' ? '50 123 4567' : '0'.repeat(c[3]).replace(/(\d{3})(?=\d)/g, '$1 ')}
          onChange={(e) => { const raw = e.target.value; if (/^\s*(\+|00)/.test(raw)) { const sp = splitPhone(raw, iso); setIso(sp.iso); setNum(sp.num); emit(sp.iso, sp.num); return; } const n = raw.replace(/[^0-9 ]/g, ''); setNum(n); emit(iso, n.replace(/\D/g, '').replace(/^0+/, '')); }} />
      </div>
      {open ? (
        <div className="pf-pop" role="listbox">
          <input className="pf-q" autoFocus value={q} onChange={(e) => setQ(e.target.value)} placeholder={T('Search a country or code')} />
          <div className="pf-ls">{list.map((d) => <button key={d[0] + d[2]} type="button" role="option" aria-selected={d[0] === iso} className={d[0] === iso ? 'on' : ''} onClick={() => { setIso(d[0]); setOpen(false); setQ(''); emit(d[0], num.replace(/^0+/, '')); }}><img src={'/flags/' + d[0] + '.svg'} alt="" loading="lazy" /><span>{T(d[1])}</span><b dir="ltr">+{d[2]}</b></button>)}</div>
        </div>
      ) : null}
      {err && (bad || num.length >= c[3]) ? <small className="pf-err">{err}</small> : hint ? <small className="pf-h">{T(hint)}</small> : null}
    </div>
  );
}
