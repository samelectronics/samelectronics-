'use client';
// CC p74-77 (WW3/WW4) · The departures desk: every country we ship to as a flag stamp, by region. Pick one and the
// boarding card shows the route from Dubai (airport codes, straight-line distance and heading, worked out from the
// coordinates), every way we ship there with typical times, and the customs notes for that region. One tap fills the quote.
import React, { useMemo, useState } from 'react';
import { T } from '@/components/site/ui';
import { WAYS } from './WorldBits';

type C = { name: string; region: string };
// country → ISO code, the main airport we fly into and that city's coordinates
const AT: Record<string, [string, string, string, number, number]> = {
  'Saudi Arabia': ['sa', 'RUH', 'Riyadh', 24.71, 46.68], Oman: ['om', 'MCT', 'Muscat', 23.59, 58.41], Iraq: ['iq', 'BGW', 'Baghdad', 33.31, 44.37], Iran: ['ir', 'IKA', 'Tehran', 35.69, 51.39],
  Syria: ['sy', 'DAM', 'Damascus', 33.51, 36.28], Lebanon: ['lb', 'BEY', 'Beirut', 33.89, 35.5], Yemen: ['ye', 'SAH', 'Sanaa', 15.37, 44.19], 'Türkiye': ['tr', 'IST', 'Istanbul', 41.01, 28.98],
  Egypt: ['eg', 'CAI', 'Cairo', 30.04, 31.24], Libya: ['ly', 'MJI', 'Tripoli', 32.89, 13.19], Sudan: ['sd', 'KRT', 'Khartoum', 15.5, 32.56], Eritrea: ['er', 'ASM', 'Asmara', 15.32, 38.93],
  Somalia: ['so', 'MGQ', 'Mogadishu', 2.05, 45.32], Ethiopia: ['et', 'ADD', 'Addis Ababa', 9.03, 38.74], Uganda: ['ug', 'EBB', 'Kampala', 0.35, 32.58], Nigeria: ['ng', 'LOS', 'Lagos', 6.52, 3.38],
  Morocco: ['ma', 'CMN', 'Casablanca', 33.57, -7.59], Algeria: ['dz', 'ALG', 'Algiers', 36.75, 3.06], Tunisia: ['tn', 'TUN', 'Tunis', 36.81, 10.18], UK: ['gb', 'LHR', 'London', 51.51, -0.13],
  Spain: ['es', 'MAD', 'Madrid', 40.42, -3.7], Romania: ['ro', 'OTP', 'Bucharest', 44.43, 26.1], Russia: ['ru', 'SVO', 'Moscow', 55.76, 37.62], Azerbaijan: ['az', 'GYD', 'Baku', 40.41, 49.87],
  Ukraine: ['ua', 'KBP', 'Kyiv', 50.45, 30.52], India: ['in', 'BOM', 'Mumbai', 19.08, 72.88], Pakistan: ['pk', 'KHI', 'Karachi', 24.86, 67.0], 'Burkina Faso': ['bf', 'OUA', 'Ouagadougou', 12.37, -1.52],
  Senegal: ['sn', 'DSS', 'Dakar', 14.72, -17.47], Ghana: ['gh', 'ACC', 'Accra', 5.6, -0.19], Comoros: ['km', 'HAH', 'Moroni', -11.7, 43.26],
};
const DXB: [number, number] = [25.2, 55.27];
const rad = (d: number) => (d * Math.PI) / 180;
const km = (la: number, lo: number) => { const [a, b] = DXB, dla = rad(la - a), dlo = rad(lo - b); const h = Math.sin(dla / 2) ** 2 + Math.cos(rad(a)) * Math.cos(rad(la)) * Math.sin(dlo / 2) ** 2; return Math.round(6371 * 2 * Math.asin(Math.sqrt(h))); };
const bearing = (la: number, lo: number) => { const [a, b] = DXB, y = Math.sin(rad(lo - b)) * Math.cos(rad(la)), x = Math.cos(rad(a)) * Math.sin(rad(la)) - Math.sin(rad(a)) * Math.cos(rad(la)) * Math.cos(rad(lo - b)); return (Math.atan2(y, x) * 180 / Math.PI + 360) % 360; };
const POINT = ['N', 'NE', 'E', 'SE', 'S', 'SW', 'W', 'NW'];
const REGN: Record<string, string> = { me: 'Middle East', af: 'Africa', eu: 'Europe', as: 'Asia' };
export const airport = (n: string) => AT[n]?.[1] || '';

export default function WorldDesk({ countries, onQuote }: { countries: C[]; onQuote: (country: string) => void }) {
  const list = useMemo(() => countries.filter((c) => c.name !== 'UAE' && AT[c.name]).map((c) => ({ ...c, at: AT[c.name], d: km(AT[c.name][3], AT[c.name][4]) })).sort((a, b) => a.d - b.d), [countries]);
  const [reg, setReg] = useState('all'), [pick, setPick] = useState('UK');
  const shown = list.filter((c) => reg === 'all' || c.region === reg);
  const P = list.find((c) => c.name === pick) || list[0];
  if (!P) return null;
  const [iso, code, city, la, lo] = P.at, b = bearing(la, lo), w = WAYS[P.region] || WAYS.me;
  return (
    <div className="wd" data-rise>
      <div className="wd-l">
        <div className="wd-tabs" role="tablist">{[['all', 'All'], ['me', 'Middle East'], ['af', 'Africa'], ['eu', 'Europe'], ['as', 'Asia']].map(([k, l]) => <button key={k} type="button" role="tab" aria-selected={reg === k} className={reg === k ? 'on' : ''} onClick={() => setReg(k)}>{T(l)}<small>{k === 'all' ? list.length : list.filter((c) => c.region === k).length}</small></button>)}</div>
        <div className="wd-grid">
          {shown.map((c, i) => (
            <button key={c.name} type="button" className={'wd-c' + (c.name === P.name ? ' on' : '')} style={{ ['--i' as string]: i }} onClick={() => { setPick(c.name); try { const k = 'se-globe', v: string[] = JSON.parse(localStorage.getItem(k) || '[]'); if (!v.includes(c.name)) { v.push(c.name); localStorage.setItem(k, JSON.stringify(v)); } if (v.length >= 3) import('@/lib/achievements').then((m) => m.unlock('globe')); } catch { /* */ } }} aria-pressed={c.name === P.name}>
              <img src={'/flags/' + c.at[0] + '.svg'} alt="" loading="lazy" />
              <span><b>{T(c.name)}</b><small className="mono">{c.at[1]} · {c.d.toLocaleString('en-US')} km</small></span>
            </button>
          ))}
        </div>
      </div>

      <div className="wd-pass" key={P.name}>
        <div className="wd-ph"><span className="mono">{T('BOARDING CARD')} · {T(REGN[P.region] || '')}</span><img src={'/flags/' + iso + '.svg'} alt="" /></div>
        <div className="wd-route">
          <span className="wd-end"><b className="mono">DXB</b><small>{T('Dubai')}</small></span>
          <svg className="wd-arc" viewBox="0 0 300 90" aria-hidden="true">
            <path d="M10 78 Q150 -18 290 78" className="wd-arc-bg" />
            <path d="M10 78 Q150 -18 290 78" className="wd-arc-fg" pathLength={1} />
            <g className="wd-plane"><path d="M-7 -2 L3 -2 L7 -7 L9 -7 L7 -2 L11 -2 L13 -4 L14 -4 L13 0 L14 4 L13 4 L11 2 L7 2 L9 7 L7 7 L3 2 L-7 2 Z" /><animateMotion dur="3.4s" repeatCount="indefinite" rotate="auto" path="M10 78 Q150 -18 290 78" /></g>
          </svg>
          <span className="wd-end r"><b className="mono">{code}</b><small>{city}</small></span>
        </div>
        <h3 className="wd-name">{T(P.name)}</h3>
        <div className="wd-facts">
          <span><small>{T('Distance from Dubai')}</small><b>{P.d.toLocaleString('en-US')} km</b></span>
          <span><small>{T('Heading')}</small><b><i className="wd-comp" style={{ ['--b' as string]: b + 'deg' }} aria-hidden="true" />{Math.round(b)}° {POINT[Math.round(b / 45) % 8]}</b></span>
          <span><small>{T('Ships from Deira')}</small><b>{T('Every week')}</b></span>
        </div>
        <div className="wd-ways">
          {w.m.map(([m, t, d]) => <div key={m} className="wd-w"><b>{T(m)}</b><small>{T(d)}</small><strong className="mono">{T(t)}</strong></div>)}
        </div>
        <ul className="wd-notes">{w.c.slice(0, 2).map((c) => <li key={c}>{T(c)}</li>)}</ul>
        <button type="button" className="sp-btn" onClick={() => onQuote(P.name)}>{T('Quote shipping to {x}').replace('{x}', T(P.name))} <i>→</i></button>
        <small className="wd-fine">{T('Straight-line distance between the two cities. Typical times for planning; every shipment is quoted with its own time and price.')}</small>
      </div>
    </div>
  );
}
