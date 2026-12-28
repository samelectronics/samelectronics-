'use client';
// R25 #4 (owner: "repair service in Find My Part says coming soon: make it like the Repair page"). The visitor has already
// picked brand, device and model in Find My Part; here they tick everything that needs fixing (several at once) or ask for
// an inspection when they don't know what is wrong, see the estimated price and time of each, then choose when: walk in
// any time we are open, or a time slot from the shop's real opening hours (Dubai time, the same hours as the header).
// Booking goes to the Control Room inbox (book online) and, if they want, WhatsApp; the job is kept in their account.
import React, { useMemo, useState } from 'react';
import { products, repairFee, aed, waLink, waCard, data } from '@/lib/catalog';
import { backend, useMe } from '@/lib/backend';
import { saveJob } from '@/components/account/BenchTools';
import ModelPhoto, { hasModelPhoto } from '@/components/shop/ModelPhoto';
import DeviceArt from '@/components/shop/DeviceArt';
import { notify } from '@/lib/notes';
import { unlock } from '@/lib/achievements';
import { site } from '@/content/facts';

// R33 G30 (owner: "why when you book a repair in Find My Part does it only offer WhatsApp follow-up? Make it smarter: get a
// notification with your booking bill and all the details"): the visitor picks every way they want updates; the booking
// lands in the bell with its bill, a booking slip shows every detail with a button per chosen channel, and it earns a token.
const UPD: [string, string][] = [['site', 'Notifications on this website'], ['wa', 'WhatsApp'], ['wc', 'WeChat'], ['mail', 'E-mail'], ['sms', 'SMS']];

type Rep = { id: string; g: string; name: string; cat: string | null; labour?: number; time?: string };
type M = { id: string; brand_id: string; name: string; device: 'phone' | 'tablet' | 'watch' };
const INSPECT = 'NS';
const pad = (n: number) => String(n).padStart(2, '0');
// minutes after midnight in Dubai, and the Dubai weekday, for a given moment
const dubai = (d: Date) => { const p = new Intl.DateTimeFormat('en-GB', { timeZone: 'Asia/Dubai', weekday: 'short', hour: '2-digit', minute: '2-digit', hour12: false, day: '2-digit', month: '2-digit', year: 'numeric' }).formatToParts(d); const g = (t: string) => p.find((x) => x.type === t)?.value || ''; return { wd: ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'].indexOf(g('weekday')), min: +g('hour') % 24 * 60 + +g('minute'), ymd: g('year') + '-' + g('month') + '-' + g('day') }; };
const mins = (t: string) => { const m = t.match(/(\d+)(?:\s*–\s*(\d+))?\s*(min|hr)/); if (!m) return 60; const v = +(m[2] || m[1]); return m[3] === 'hr' ? v * 60 : v; };

export function useRepairs() { return ((data() as unknown as { repairs?: Rep[] } | null)?.repairs || []); }

export default function FmpRepair({ model, stage, fx, setFx, T, onBook }: { model: M | null; stage: 'fix' | 'book'; fx: string[]; setFx: (v: string[]) => void; T: (x: string) => string; onBook?: () => void }) {
  const R = useRepairs();
  const [me] = useMe();
  const [when, setWhen] = useState<'walk' | string>('walk'), [day, setDay] = useState(0), [how, setHow] = useState<'shop' | 'courier'>('shop');
  const [name, setName] = useState(''), [phone, setPhone] = useState(''), [note, setNote] = useState(''), [job, setJob] = useState(''), [busy, setBusy] = useState(false);
  const [upd, setUpd] = useState<string[]>(['site', 'wa']), [mail, setMail] = useState(''), [slip, setSlip] = useState<[string, string][]>([]), [copied, setCopied] = useState(false);
  const nm = name || me?.name || '', ph = phone || me?.phone || '', em = mail || (me as { email?: string } | null)?.email || '';
  const okMail = !upd.includes('mail') || /^\S+@\S+\.\S+$/.test(em);
  const groups = useMemo(() => [...new Set(R.filter((r) => r.id !== INSPECT).map((r) => r.g))], [R]);
  const est = (r: Rep) => {
    if (!model || !r.cat) return null;
    const ps = products().filter((p) => p.model_id === model.id && p.category === r.cat && p.price > 0).sort((a, b) => a.price - b.price);
    return ps.length ? ps[0].price + repairFee(ps[0].price) : null;
  };
  const chosen = R.filter((r) => fx.includes(r.id));
  const inspect = fx.includes(INSPECT);
  const known = chosen.map(est).filter((x): x is number => x != null);
  const quoteLater = inspect || chosen.some((r) => est(r) == null);
  const total = known.reduce((a, b) => a + b, 0);
  const time = chosen.filter((r) => r.time).reduce((a, r) => a + mins(r.time || ''), 0);
  const hrs = (DATA_HOURS() as Record<string, [number, number][]>);
  // the next 6 days the shop is open, with every half-hour slot inside a shift that is still ahead of now (+45 min)
  const days = useMemo(() => {
    const out: { label: string; key: string; slots: number[] }[] = []; const now = Date.now();
    for (let i = 0; out.length < 6 && i < 14; i++) {
      const d = new Date(now + i * 864e5), z = dubai(d), sh = hrs[String(z.wd)] || []; if (!sh.length) continue;
      const nowMin = i === 0 ? dubai(new Date(now)).min + 45 : -1, slots: number[] = [];
      sh.forEach(([a, b]) => { for (let m = Math.ceil(a / 30) * 30; m + 30 <= b; m += 30) if (m > nowMin) slots.push(m); });
      if (!slots.length) continue;
      out.push({ key: z.ymd, slots, label: i === 0 ? T('Today') : i === 1 ? T('Tomorrow') : new Intl.DateTimeFormat(document.documentElement.lang || 'en', { timeZone: 'Asia/Dubai', weekday: 'short', day: 'numeric', month: 'short' }).format(d) });
    }
    return out;
  }, [hrs, T]); // eslint-disable-line react-hooks/exhaustive-deps
  const D0 = days[Math.min(day, Math.max(0, days.length - 1))];

  if (!model) return <div className="frx-empty"><b>{T('Pick your model first')}</b></div>;
  const toggle = (id: string) => setFx(id === INSPECT ? (inspect ? [] : [INSPECT]) : (fx.includes(id) ? fx.filter((x) => x !== id) : [...fx.filter((x) => x !== INSPECT), id]));
  const head = (
    <div className="frx-model">
      <span className="frx-ph">{hasModelPhoto(model.id) ? <ModelPhoto id={model.id} h={72} /> : <DeviceArt kind={model.device} brand={model.brand_id} h={72} />}</span>
      <span className="frx-mt"><small>{T('Your device')}</small><b data-no-i18n="">{model.name}</b></span>
      <span className="frx-sum">
        <small>{T('Estimated total')}</small>
        <b>{known.length ? aed(total, false) : quoteLater && chosen.length ? T('After the free check') : '—'}</b>
        {known.length && quoteLater ? <em>+ {T('the rest after the free check')}</em> : time ? <em>≈ {time >= 60 ? (time / 60).toFixed(time % 60 ? 1 : 0) + ' ' + T('hrs') : time + ' ' + T('min')}</em> : null}
      </span>
    </div>
  );

  if (stage === 'fix') return (
    <div className="frx">
      {head}
      <button type="button" className={'frx-insp' + (inspect ? ' on' : '')} aria-pressed={inspect} onClick={() => toggle(INSPECT)}>
        <span className="frx-ck" aria-hidden="true" />
        <span><b>{T("I don't know what's wrong")}</b><small>{T('Ask for an inspection: we check it in front of you and quote before any work. Free when you repair with us.')}</small></span>
      </button>
      <div className="frx-groups">
        {groups.map((g) => (
          <section key={g}>
            <h4>{T(g)}</h4>
            {R.filter((r) => r.g === g && r.id !== INSPECT).map((r) => { const on = fx.includes(r.id), e = est(r); return (
              <button key={r.id} type="button" className={'frx-fault' + (on ? ' on' : '')} aria-pressed={on} onClick={() => toggle(r.id)}>
                <span className="frx-ck" aria-hidden="true" />
                <span className="frx-fn">{T(r.name)}{r.time ? <small>{r.time.replace('min', T('min')).replace('hrs', T('hrs'))}</small> : null}</span>
                <em className={e != null ? 'in' : ''}>{e != null ? aed(e, false) : T('Quote after check')}</em>
              </button>
            ); })}
          </section>
        ))}
      </div>
    </div>
  );

  const book = async () => {
    if (!nm.trim() || ph.replace(/\D/g, '').length < 7 || !upd.length || !okMail || busy) return;
    setBusy(true);
    const jb = 'SE-R' + Date.now().toString(36).toUpperCase().slice(-6);
    const whenTxt = when === 'walk' ? 'Walk in any time we are open' : D0 ? D0.label + ' ' + pad(Math.floor(+when / 60)) + ':' + pad(+when % 60) + ' (Dubai)' : '';
    const what = inspect ? 'Inspection (not sure what is wrong)' : chosen.map((r) => r.name + (est(r) != null ? ' · ' + aed(est(r)!, false) + ' est.' : ' · quote after check')).join('\n');
    const updTxt = UPD.filter(([id]) => upd.includes(id)).map(([id, l]) => (id === 'mail' && em ? l + ' (' + em + ')' : l)).join(', ');
    const rows: [string, string][] = [['Job', jb], ['Model', model.name], ['Repair', what], ['When', whenTxt], ['How', how === 'shop' ? 'Brings it to the shop' : 'Courier pick-up (UAE)'], ['Estimate', known.length ? aed(total, false) + (quoteLater ? ' + rest after check' : '') : 'After the free check'], ['Updates by', updTxt], ['Note', note]];
    const text = waCard('Repair booking', rows, { name: nm, phone: ph });
    try { await backend.send({ name: nm, topic: 'Repair booking', text }); } catch { /* offline: WhatsApp below still works */ }
    saveJob({ job: jb, model: model.name, repair: inspect ? 'Inspection' : chosen.map((r) => r.name).join(', '), total: known.length ? aed(total) : 'After the free check', when: whenTxt, at: Date.now() });
    if (upd.includes('site')) notify({ id: 'job-' + jb, kind: 'repair', t: 'Repair booked · ' + jb, d: model.name + ' · ' + (inspect ? 'Inspection' : chosen.map((r) => r.name).join(', ')) + ' · ' + (known.length ? aed(total, false) + (quoteLater ? ' +' : '') : 'after the free check') + ' · ' + whenTxt, href: '/account#overview' });
    unlock('booked');
    setSlip(rows.filter(([, v]) => v)); setJob(jb); setBusy(false); onBook?.();
  };

  if (job) {
    const plain = ['Sam Electronics · Repair booking', ...slip.map(([k, v]) => k + ': ' + v)].join('\n');
    const copy = () => { try { navigator.clipboard.writeText(plain); setCopied(true); window.setTimeout(() => setCopied(false), 1800); } catch {} };
    const print = () => { const w = window.open('', '_blank', 'width=520,height=700'); if (!w) return; const esc = (x: string) => x.replace(/[&<>]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;' } as Record<string, string>)[c]);
      w.document.write('<!doctype html><title>' + esc(job) + '</title><style>body{font:14px Inter,Arial,sans-serif;color:#26282B;padding:28px}h1{font-size:18px;margin:0 0 4px}small{color:#6B6F75}table{width:100%;border-collapse:collapse;margin-top:18px}td{padding:8px 0;border-bottom:1px solid #ECEDEF;vertical-align:top;white-space:pre-line}td:first-child{width:34%;color:#6B6F75}</style><h1>Sam Electronics · Repair booking</h1><small>' + esc(site.contact.address || '') + '</small><table>' + slip.map(([k, v]) => '<tr><td>' + esc(k) + '</td><td>' + esc(v) + '</td></tr>').join('') + '</table>');
      w.document.close(); w.focus(); w.print(); };
    return (
      <div className="frx frx-done">
        <span className="frx-tick" aria-hidden="true" />
        <b>{T('Booked. Your job number')}</b>
        <strong className="mono">{job}</strong>
        <p>{T('Your booking slip is below and in your notifications. We confirm shortly on the channels you picked.')}</p>
        <dl className="frx-slip">{slip.filter(([k]) => k !== 'Job').map(([k, v]) => <div key={k}><dt>{T(k)}</dt><dd data-no-i18n="">{v}</dd></div>)}</dl>
        <div className="frx-sends">
          {upd.includes('wa') ? <a className="fp-btn" href={waLink(plain)} target="_blank" rel="noreferrer">{T('Send to WhatsApp')}</a> : null}
          {upd.includes('wc') ? <button type="button" className="fp-btn wcb" onClick={() => window.dispatchEvent(new CustomEvent('se:contact', { detail: { mode: 'wc' } }))}>{T('Send on WeChat')}</button> : null}
          {upd.includes('mail') ? <a className="fp-btn" href={'mailto:' + site.contact.email + '?cc=' + encodeURIComponent(em) + '&subject=' + encodeURIComponent('Repair booking ' + job) + '&body=' + encodeURIComponent(plain)}>{T('Send by e-mail')}</a> : null}
          {upd.includes('sms') ? <a className="fp-btn" href={'sms:' + site.contact.mobile.replace(/[^\d+]/g, '') + '?body=' + encodeURIComponent(plain)}>{T('Send by SMS')}</a> : null}
          <button type="button" className="fp-btn frx-soft" onClick={copy}>{copied ? T('Copied') : T('Copy details')}</button>
          <button type="button" className="fp-btn frx-soft" onClick={print}>{T('Print or save the slip')}</button>
        </div>
      </div>
    );
  }

  return (
    <div className="frx">
      {head}
      <div className="frx-book">
        <section>
          <h4>{T('When')}</h4>
          <div className="frx-when">
            <button type="button" className={'frx-opt' + (when === 'walk' ? ' on' : '')} onClick={() => setWhen('walk')}><b>{T('Walk in any time')}</b><small>{T('No booking needed: come whenever we are open.')}</small></button>
            <button type="button" className={'frx-opt' + (when !== 'walk' ? ' on' : '')} onClick={() => setWhen(D0 ? String(D0.slots[0]) : 'walk')} disabled={!days.length}><b>{T('Pick a time')}</b><small>{T('Skip the queue: your phone goes straight on the bench.')}</small></button>
          </div>
          {when !== 'walk' && D0 ? (<>
            <div className="frx-days" role="tablist">{days.map((d, i) => <button key={d.key} type="button" role="tab" aria-selected={i === day} className={i === day ? 'on' : ''} onClick={() => { setDay(i); setWhen(String(d.slots[0])); }}>{d.label}</button>)}</div>
            <div className="frx-slots">{D0.slots.map((m) => <button key={m} type="button" className={String(m) === when ? 'on' : ''} onClick={() => setWhen(String(m))}>{pad(Math.floor(m / 60))}:{pad(m % 60)}</button>)}</div>
            <small className="frx-tz">{T('Dubai time · opening hours')}</small>
          </>) : null}
        </section>
        <section>
          <h4>{T('How')}</h4>
          <div className="frx-when">
            <button type="button" className={'frx-opt' + (how === 'shop' ? ' on' : '')} onClick={() => setHow('shop')}><b>{T('I will bring it to the shop')}</b><small>{T('Most repairs while you wait.')}</small></button>
            <button type="button" className={'frx-opt' + (how === 'courier' ? ' on' : '')} onClick={() => setHow('courier')}><b>{T('Courier pick-up (UAE)')}</b><small>{T('We collect it and bring it back repaired.')}</small></button>
          </div>
        </section>
        <section className="frx-you">
          <h4>{T('Your details')}</h4>
          <label><span>{T('Your name')}</span><input value={nm} onChange={(e) => setName(e.target.value)} autoComplete="name" /></label>
          <label><span>{T('Phone')}</span><input value={ph} onChange={(e) => setPhone(e.target.value)} inputMode="tel" autoComplete="tel" /></label>
          <div className="w frx-upd"><span>{T('Send me updates by')}</span>
            <div>{UPD.map(([id, l]) => { const on = upd.includes(id); return <button key={id} type="button" className={'frx-chip' + (on ? ' on' : '')} aria-pressed={on} onClick={() => setUpd(on ? upd.filter((x) => x !== id) : [...upd, id])}>{on ? <svg width="11" height="11" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="3.2"><path d="M5 12.5l4.5 4.5L19 7.5" /></svg> : null}{T(l)}</button>; })}</div>
          </div>
          {upd.includes('mail') ? <label className="w"><span>{T('E-mail')}</span><input value={em} onChange={(e) => setMail(e.target.value)} inputMode="email" autoComplete="email" /></label> : null}
          <label className="w"><span>{T('What happened?')}</span><input value={note} onChange={(e) => setNote(e.target.value)} placeholder={T('Dropped it, no picture, battery drains fast…')} /></label>
          <button type="button" className="fp-btn frx-go" disabled={!nm.trim() || ph.replace(/\D/g, '').length < 7 || !upd.length || !okMail || busy} onClick={book}>{busy ? T('Booking…') : T('Book online')}</button>
        </section>
      </div>
    </div>
  );
}
const DATA_HOURS = () => ((data() as unknown as { hours?: Record<string, [number, number][]> } | null)?.hours || {});
