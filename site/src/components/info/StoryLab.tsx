'use client';
// CC p81-83 (OS2) · Our Story, rebuilt without the Home sections it used to repeat (the Home timeline, branch maps and
// staff badges). Three new pieces, each with a slot for the owner's own photos:
//   VersionDeck  every version of the shop (confirmed history), one at a time, with a photo frame per version
//   TeamPasses   the people behind the counter: a portrait slot per role (only the founder's name is confirmed)
//   ShopFronts   the two shop fronts, Deira live with today's status, Madrid coming soon
import React, { useEffect, useState } from 'react';
import { T } from '@/components/site/ui';
import { shopStatus } from '@/lib/shopStatus';

type V = { v: string; years: string; title: string; d: string };
const PHOTO = 'The owner\u2019s photo goes here';

function Slot({ label, tall }: { label: string; tall?: boolean }) {
  return (
    <span className={'sl-slot' + (tall ? ' tall' : '')}>
      <svg viewBox="0 0 24 24" width="30" height="30" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="M4 7h3l2-3h6l2 3h3v12H4z" /><circle cx="12" cy="13" r="4" /></svg>
      <small>{label}</small>
    </span>
  );
}

export function VersionDeck({ history }: { history: V[] }) {
  const [i, setI] = useState(0), [run, setRun] = useState(true), n = history.length;
  useEffect(() => { if (!run || n < 2 || window.matchMedia('(prefers-reduced-motion: reduce)').matches) return; const t = window.setTimeout(() => setI((x) => (x + 1) % n), 6000); return () => window.clearTimeout(t); }, [i, run, n]);
  if (!n) return null;
  const h = history[i];
  return (
    <div className="sl-vd" onPointerEnter={() => setRun(false)} onPointerLeave={() => setRun(true)}>
      <div className="sl-vd-tabs" role="tablist">
        {history.map((x, k) => (
          <button key={x.v} type="button" role="tab" aria-selected={k === i} className={k === i ? 'on' : k < i ? 'past' : ''} onClick={() => setI(k)}>
            <b className="mono">{x.v}</b><small>{x.years}</small>{k === i && run ? <i className="sl-run" aria-hidden="true" /> : null}
          </button>
        ))}
      </div>
      <div className="sl-vd-body" key={h.v}>
        <Slot label={T(PHOTO)} tall />
        <div className="sl-vd-t">
          <span className="sl-vd-n mono">{h.v}</span>
          <small className="mono">{h.years}</small>
          <h3>{T(h.title)}</h3>
          <p>{T(h.d)}</p>
          <div className="sl-vd-nav"><button type="button" className="sp-chip" disabled={i === 0} onClick={() => setI(i - 1)}>← {T('Earlier')}</button><button type="button" className="sp-chip" disabled={i === n - 1} onClick={() => setI(i + 1)}>{T('Later')} →</button></div>
        </div>
      </div>
    </div>
  );
}

export function TeamPasses({ team }: { team: { role: string; name?: string; since?: number }[] }) {
  return (
    <div className="sl-tp">
      {team.map((m, k) => (
        <figure key={m.role} className={'sl-p' + (k === 0 ? ' lead' : '')} style={{ ['--i' as string]: k }}>
          <Slot label={T(PHOTO)} />
          <figcaption>
            <b>{m.name || T(m.role)}</b>
            <small>{m.name ? T(m.role) : T('Name and photo coming soon')}</small>
            {m.since ? <em className="mono">{T('Since {x}').replace('{x}', String(m.since))}</em> : null}
          </figcaption>
        </figure>
      ))}
    </div>
  );
}

export function ShopFronts({ hours, branches, onNotify, maps }: { hours?: Record<string, number[][]>; branches: { id: string; name: string; address: string; status: string; since?: number; plus?: string }[]; onNotify: () => void; maps: string }) {
  const [now, setNow] = useState<number | null>(null);
  useEffect(() => { setNow(Date.now()); const iv = window.setInterval(() => setNow(Date.now()), 30000); return () => window.clearInterval(iv); }, []);
  const st = now && hours ? shopStatus(hours, now) : null;
  return (
    <div className="sl-sf">
      {branches.map((b) => (
        <article key={b.id} className={'sl-shop ' + (b.status === 'live' ? 'live' : 'soon')}>
          <span className="sl-awn" aria-hidden="true" />
          <Slot label={T(PHOTO)} />
          <div className="sl-shop-i">
            <span className="sl-tag mono">{b.status === 'live' ? (st ? <><i style={{ background: st.dot }} />{T(st.short)}</> : T('Open today')) : T('Opening soon')}</span>
            <h3>{T(b.name)}</h3>
            <p>{T(b.address)}{b.plus ? <> · <span className="mono">{b.plus}</span></> : null}</p>
            {b.since ? <small>{T('At this address since {x}').replace('{x}', String(b.since))}</small> : <small>{T('Opening date to be announced')}</small>}
            <div className="sl-shop-a">{b.status === 'live' ? <><a className="sp-btn" href={maps} target="_blank" rel="noopener noreferrer">{T('Directions')} <i>↗</i></a><a className="sp-btn ghost" href="/contact">{T('Contact us')}</a></> : <button type="button" className="sp-btn" onClick={onNotify}>{T('Tell me when it opens')}</button>}</div>
          </div>
        </article>
      ))}
    </div>
  );
}
