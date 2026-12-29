'use client';
// P3 · Sign in / create an account / confirm the e-mail / forgot password. Real e-mail confirmation once Supabase is
// connected (a 6 to 8-digit code is e-mailed); in the demo the code is shown on screen so the flow can be tried end to end.
import React, { useState } from 'react';
import { backend, live } from '@/lib/backend';
import { T } from '@/components/site/ui';

type Mode = 'in' | 'up' | 'code' | 'forgot';
// R11: clear, human messages for every auth failure
const nice = (m: string) => {
  const x = (m || '').toLowerCase();
  if (x.includes('already registered') || x.includes('already been registered')) return T('This e-mail already has an account. Sign in, or use “Forgot your password?”.');
  if (x.includes('invalid login') || x.includes('invalid credentials')) return T('Wrong e-mail or password. Check both, or reset your password.');
  if (x.includes('not confirmed')) return T('Please confirm your e-mail first: we sent you a new code.');
  if (x.includes('expired') || x.includes('invalid') && x.includes('token')) return T('That code is wrong or has expired. Ask for a new one.');
  if (x.includes('rate') || x.includes('seconds') || x.includes('too many')) return T('Too many tries. Please wait a minute and try again.');
  if (x.includes('password') && (x.includes('short') || x.includes('least'))) return T('Your password needs at least 8 characters.');
  if (x.includes('email') && x.includes('invalid')) return T('That e-mail address does not look right.');
  return T(m);
};
const strength = (p: string) => [p.length >= 8, /[A-Z]/.test(p) && /[a-z]/.test(p), /\d/.test(p), /[^A-Za-z0-9]/.test(p), p.length >= 12].filter(Boolean).length;

const SOCIAL_NAME: Record<string, string> = { google: 'Google', azure: 'Microsoft', apple: 'Apple', facebook: 'Facebook' };
const SOCIAL_IC: Record<string, React.ReactNode> = {
  google: <svg width="20" height="20" viewBox="0 0 48 48" aria-hidden="true"><path fill="#FFC107" d="M43.6 20.1H42V20H24v8h11.3C33.7 32.7 29.2 36 24 36c-6.6 0-12-5.4-12-12s5.4-12 12-12c3.1 0 5.8 1.2 7.9 3.1l5.7-5.7C34 6.1 29.3 4 24 4 12.9 4 4 12.9 4 24s8.9 20 20 20 20-8.9 20-20c0-1.3-.1-2.6-.4-3.9z" /><path fill="#FF3D00" d="M6.3 14.7l6.6 4.8C14.7 15.1 19 12 24 12c3.1 0 5.8 1.2 7.9 3.1l5.7-5.7C34 6.1 29.3 4 24 4 16.3 4 9.7 8.3 6.3 14.7z" /><path fill="#4CAF50" d="M24 44c5.2 0 9.9-2 13.4-5.2l-6.2-5.2C29.2 35.1 26.7 36 24 36c-5.2 0-9.6-3.3-11.3-7.9l-6.5 5C9.5 39.6 16.2 44 24 44z" /><path fill="#1976D2" d="M43.6 20.1H42V20H24v8h11.3c-.8 2.2-2.2 4.2-4.1 5.6l6.2 5.2C37 39.2 44 34 44 24c0-1.3-.1-2.6-.4-3.9z" /></svg>,
  apple: <svg width="18" height="20" viewBox="0 0 384 512" aria-hidden="true"><path fill="currentColor" d="M318.7 268.7c-.2-36.7 16.4-64.4 50-84.8-18.8-26.9-47.2-41.7-84.7-44.6-35.5-2.8-74.3 20.7-88.5 20.7-15 0-49.4-19.7-76.4-19.7C63.3 141.2 4 184.8 4 273.5q0 39.3 14.4 81.2c12.8 36.7 59 126.7 107.2 125.2 25.2-.6 43-17.9 75.8-17.9 31.8 0 48.3 17.9 76.4 17.9 48.6-.7 90.4-82.5 102.6-119.3-65.2-30.7-61.7-90-61.7-91.9zm-56.6-164.2c27.3-32.4 24.8-61.9 24-72.5-24.1 1.4-52 16.4-67.9 34.9-17.5 19.8-27.8 44.3-25.6 71.9 26.1 2 49.9-11.4 69.5-34.3z" /></svg>,
  azure: <svg width="18" height="18" viewBox="0 0 23 23" aria-hidden="true"><path fill="#F25022" d="M1 1h10v10H1z" /><path fill="#7FBA00" d="M12 1h10v10H12z" /><path fill="#00A4EF" d="M1 12h10v10H1z" /><path fill="#FFB900" d="M12 12h10v10H12z" /></svg>,
  facebook: <svg width="20" height="20" viewBox="0 0 24 24" aria-hidden="true"><path fill="#1877F2" d="M24 12a12 12 0 1 0-13.9 11.9v-8.4H7.1V12h3V9.4c0-3 1.8-4.7 4.5-4.7 1.3 0 2.7.2 2.7.2v2.9h-1.5c-1.5 0-2 .9-2 1.9V12h3.4l-.5 3.5h-2.9v8.4A12 12 0 0 0 24 12z" /><path fill="#fff" d="M16.7 15.5l.5-3.5h-3.4V9.7c0-1 .5-1.9 2-1.9h1.5V4.9s-1.4-.2-2.7-.2c-2.7 0-4.5 1.6-4.5 4.7V12h-3v3.5h3v8.4a12 12 0 0 0 3.7 0v-8.4h2.9z" /></svg>,
};

export default function Auth({ onDone }: { onDone: () => void }) {
  const [mode, setMode] = useState<Mode>(() => (typeof location !== 'undefined' && new URLSearchParams(location.search).get('signup') ? 'up' : 'in')), [busy, setBusy] = useState(false), [err, setErr] = useState(() => (typeof location !== 'undefined' && /error_code=/.test(location.hash) ? T('That e-mail link has expired or was already used. Ask for a new one below.') : '')), [info, setInfo] = useState('');
  const [f, setF] = useState({ name: '', email: '', password: '', phone: '', kind: 'customer' as 'customer' | 'wholesale', agree: false, code: '' });
  const [demo, setDemo] = useState(''), [show, setShow] = useState(false), [wait, setWait] = useState(0), [bad, setBad] = useState<string[]>([]);
  React.useEffect(() => { if (wait <= 0) return; const t = setTimeout(() => setWait(wait - 1), 1000); return () => clearTimeout(t); }, [wait]);
  const set = (k: keyof typeof f) => (e: React.ChangeEvent<HTMLInputElement>) => { setF({ ...f, [k]: e.target.type === 'checkbox' ? e.target.checked : k === 'code' ? e.target.value.replace(/[^0-9]/g, '').slice(0, 8) : e.target.value }); if (bad.includes(k)) setBad(bad.filter((x) => x !== k)); };
  const inv = (k: string) => (bad.includes(k) ? { 'aria-invalid': true as const } : {});
  // R35: Google / Apple / Facebook, shown only when switched on in Supabase (the demo backend shows none)
  const [social, setSocial] = useState<string[]>([]);
  React.useEffect(() => { if (live && backend.socialProviders) backend.socialProviders().then(setSocial).catch(() => {}); }, []);
  const go = (m: Mode) => { setMode(m); setErr(''); setInfo(''); setBad([]); };
  const run = async (fn: () => Promise<void>) => { setBusy(true); setErr(''); try { await fn(); } finally { setBusy(false); } };
  const s = strength(f.password);

  const submit = (e: React.FormEvent) => { e.preventDefault();
    // R16 (owner: "it only said my name was missing when more than just that was"): every problem is listed at once,
    // and each field with a problem is marked, so the visitor fixes everything in one go
    const em = f.email.trim(), bad: string[] = [], msgs: string[] = [];
    const need = (c: boolean, k: string, m: string) => { if (c) { bad.push(k); msgs.push(T(m)); } };
    if (mode === 'up') need(!f.name.trim(), 'name', 'Please type your full name.');
    if (mode !== 'code') need(!/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(em), 'email', 'Please type a valid e-mail address.');
    if (mode === 'in' || mode === 'up') need(!f.password, 'password', 'Please type your password.');
    if (mode === 'up' && f.password) need(f.password.length < 8, 'password', 'Your password needs at least 8 characters.');
    // R12 (owner): every account has a WhatsApp number, so the team can reach the customer
    if (mode === 'up') need(f.phone.replace(/[^0-9]/g, '').length < 8, 'phone', 'Add your WhatsApp number with the country code, e.g. +971 50 123 4567.');
    if (mode === 'up') need(!f.agree, 'agree', 'Please accept the terms and privacy policy.');
    // R16: Supabase e-mails an 8-digit code on this project (6 in the demo), so any 6 to 8 digits are accepted
    if (mode === 'code') need(!/^\d{6,8}$/.test(f.code.replace(/\s/g, '')), 'code', 'Type the code from the e-mail.');
    setBad(bad);
    if (msgs.length) { setInfo(''); setErr(msgs.join('\n')); return; }
    run(async () => {
    if (mode === 'in') { const r = await backend.signIn(f.email, f.password); if (r.ok) onDone(); else if (/confirm/i.test(r.error)) {
      // R16 (owner: "it let me in with an account I never confirmed"): it never did; it moved to the code step, but the
      // reason was wiped on the way. Now the code step says why the visitor is there.
      const x = await backend.resend(f.email); if (x.ok && x.data.demoCode) setDemo(x.data.demoCode); go('code'); setWait(60);
      setInfo(T('This account is not confirmed yet. We sent a new code to') + ' ' + f.email.trim() + '.');
    } else setErr(nice(r.error)); }
    else if (mode === 'up') {
      const r = await backend.signUp({ email: f.email, password: f.password, name: f.name, phone: f.phone, kind: f.kind });
      if (!r.ok) { if (/already/i.test(r.error)) go('in'); return setErr(nice(r.error)); }
      setDemo(r.data.demoCode || ''); go('code'); setWait(60); setInfo(T('We sent a code to') + ' ' + f.email.trim() + '.');
    } else if (mode === 'code') { const r = await backend.verify(f.email, f.code.replace(/\s/g, '')); if (r.ok) onDone(); else setErr(nice(r.error)); }
    else { const r = await backend.resetPassword(f.email); if (r.ok) { setInfo(T('If an account exists for that e-mail, a reset link is on its way.')); if (r.data.demoCode) setDemo(r.data.demoCode); } else setErr(T(r.error)); }
  }); };

  return (
    // R10 S2: one glass card on the teardown's stage, slow yellow lights, no Samsoom
    <div className="au au-door cr-door">
      <span className="cr-door-l a" aria-hidden="true" /><span className="cr-door-l b" aria-hidden="true" /><span className="cr-door-l c" aria-hidden="true" />
      {/* owner (17 Nov): a professional two-panel door: what your bench gives you (graphite) and the form (white) */}
      <div className="au-shell">
      <aside className="au-side" aria-hidden="true">
        <span className="au-side-k">{T('MY BENCH')}</span>
        <b className="au-side-h">{mode === 'up' ? T('Your own bench at Sam Electronics.') : T('Welcome back to your bench.')}</b>
        <ul className="au-side-l">
          <li><i />{T('Track every order and repair, step by step')}</li>
          <li><i />{T('Your devices, saved parts and lists')}</li>
          <li><i />{T('Trade prices once your account is approved')}</li>
          <li><i />{T('Points, cards and medals as you go')}</li>
        </ul>
        <span className="au-side-f">{T('QUALITY · WARRANTY · PRICE')}</span>
      </aside>
      <div className="cr-door-card au-card">
      <span className="cr-brand"><img src="/assets/se-logo-128.webp" alt="" /><span><b>SAM ELECTRONICS</b><small>{mode === 'up' ? T('CREATE YOUR ACCOUNT') : T('MY BENCH · SIGN IN')}</small></span></span>
      {!live ? <span className="cr-note">{T('Demo mode: accounts are kept in this browser until the database is connected.')}</span> : null}
      <form className="au-form" onSubmit={submit} noValidate>
        {mode === 'in' || mode === 'up' ? (
          <div className="au-tabs" role="tablist">
            <button type="button" role="tab" aria-selected={mode === 'in'} className={mode === 'in' ? 'on' : ''} onClick={() => go('in')}>{T('Sign in')}</button>
            <button type="button" role="tab" aria-selected={mode === 'up'} className={mode === 'up' ? 'on' : ''} onClick={() => go('up')}>{T('Create account')}</button>
            <i style={{ transform: mode === 'up' ? 'translateX(100%)' : 'none' }} />
          </div>
        ) : <h2 className="sp-h3">{mode === 'code' ? T('Confirm your e-mail') : T('Reset your password')}</h2>}

        {mode === 'up' ? (
          <>
            <label className="sp-field">{T('Full name')}<input required value={f.name} onChange={set('name')} autoComplete="name" {...inv('name')} /></label>
            <div className="au-kind">
              {([['customer', 'For myself', 'Parts and repairs for my own phones'], ['wholesale', 'For my business', 'Repair shop, trader or exporter: apply for trade prices']] as const).map(([k, t, d]) => (
                <label key={k} className={'cart-opt' + (f.kind === k ? ' on' : '')}><input type="radio" checked={f.kind === k} onChange={() => setF({ ...f, kind: k })} /><i /><span><b>{T(t)}</b><small>{T(d)}</small></span></label>
              ))}
            </div>
          </>
        ) : null}
        {mode !== 'code' ? <label className="sp-field">{T('E-mail')}<input required type="email" value={f.email} onChange={set('email')} autoComplete="email" {...inv('email')} /></label> : null}
        {mode === 'in' || mode === 'up' ? (
          <label className="sp-field">{T('Password')}
            <span className="au-pw"><input required type={show ? 'text' : 'password'} value={f.password} onChange={set('password')} autoComplete={mode === 'up' ? 'new-password' : 'current-password'} minLength={mode === 'up' ? 8 : undefined} {...inv('password')} /><button type="button" onClick={() => setShow(!show)}>{show ? T('Hide') : T('Show')}</button></span>
            {mode === 'up' ? <span className="au-str" data-s={s}><i /><i /><i /><i /><i /><small>{[T('Too short'), T('Weak'), T('Fair'), T('Good'), T('Strong'), T('Very strong')][s]}</small></span> : null}
          </label>
        ) : null}
        {mode === 'up' ? <label className="sp-field">{T('WhatsApp number')}<input value={f.phone} onChange={set('phone')} autoComplete="tel" inputMode="tel" placeholder="+971 5x xxx xxxx" {...inv('phone')} /></label> : null}
        {mode === 'up' ? <label className={'au-agree' + (bad.includes('agree') ? ' bad' : '')}><input type="checkbox" checked={f.agree} onChange={set('agree')} /><span>{T('I accept the')} <a href="/legal#terms" target="_blank">{T('terms')}</a> {T('and the')} <a href="/legal#privacy" target="_blank">{T('privacy policy')}</a>.</span></label> : null}
        {mode === 'code' ? (
          <>
            <p className="sp-p">{T('Enter the code we e-mailed to')} <b>{f.email}</b>.</p>
            <input className="au-code" required inputMode="numeric" pattern="[0-9]{6,8}" maxLength={8} value={f.code} onChange={set('code')} placeholder="••••••" autoComplete="one-time-code" {...inv('code')} />
            <button type="button" className="shop-clear" disabled={wait > 0 || busy} onClick={() => run(async () => { const r = await backend.resend(f.email); if (r.ok) { setInfo(T('A new code is on its way.')); setWait(60); if (r.data.demoCode) setDemo(r.data.demoCode); } else { setErr(nice(r.error)); const m = /(\d+)\s*seconds?/.exec(r.error); setWait(m ? +m[1] : 60); } })}>{wait > 0 ? T('Send a new code in') + ' ' + wait + 's' : T('Send a new code')}</button>
            <small className="au-hint">{T('No e-mail? Check spam. You can also press the link in the e-mail instead of typing the code.')}</small>
          </>
        ) : null}
        {demo ? <div className="sp-note">{T('Demo: your code is')} <b style={{ fontFamily: 'JetBrains Mono, monospace', letterSpacing: '.2em' }}>{demo}</b> · {T('real e-mails start when the database is connected.')}</div> : null}
        {info ? <div className="sp-note" style={{ background: 'rgba(43,182,115,.12)', color: '#157A4A' }}>{info}</div> : null}
        {err ? <div className="sp-note au-err" role="alert" style={{ background: 'rgba(229,72,77,.1)', color: '#9B1C20', whiteSpace: 'pre-line' }}>{err}</div> : null}
        <button type="submit" className="sp-btn au-go" disabled={busy}>{busy ? <span className="au-spin" /> : null}{mode === 'in' ? T('Sign in') : mode === 'up' ? T('Create account') : mode === 'code' ? T('Confirm') : T('Send reset link')}</button>
        {(mode === 'in' || mode === 'up') && social.length ? (
          <div className="au-social">
            <span className="au-or"><i />{T('or')}<i /></span>
            {social.map((p) => <button key={p} type="button" className={'au-sb au-sb-' + p} disabled={busy} onClick={() => run(async () => { const r = await backend.socialSignIn!(p); if (!r.ok) setErr(nice(r.error)); })}>{SOCIAL_IC[p]}<span>{T('Continue with') + ' ' + SOCIAL_NAME[p]}</span></button>)}
          </div>
        ) : null}
        <span className="au-links">
          {mode === 'in' ? <button type="button" onClick={() => go('forgot')}>{T('Forgot your password?')}</button> : null}
          {mode === 'code' || mode === 'forgot' ? <button type="button" onClick={() => go('in')}>← {T('Back to sign in')}</button> : null}
          <a href="/staff">{T('Staff? Control Room log-in')}</a>
        </span>
      </form>
      <div className="cr-door-help"><span>{T('Need help?')}</span><button type="button" className="cr-person" onClick={() => window.dispatchEvent(new CustomEvent('se:person'))}><svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" aria-hidden="true"><circle cx="12" cy="8" r="4" /><path d="M4 21c1-4 4-6 8-6s7 2 8 6" /></svg>{T('Talk to a person')}</button></div>
      </div>
      </div>
    </div>
  );
}
