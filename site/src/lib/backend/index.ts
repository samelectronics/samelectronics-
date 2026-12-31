'use client';
// P1 · `backend` = Supabase when its keys are set, otherwise the demo kept in this browser. Pages import only this.
import { useEffect, useState } from 'react';
import { local } from './local';
import { stamp as stampText, setCustomer } from '../ids';
import type { Backend, Staff, User } from './types';
export * from './types';

/** R9 · design preview: ?preview=1 runs this browser tab on the sample demo data (nothing is read from or written to the
 *  real database; Daftra stays locked on the server). ?preview=0 or "Exit preview" ends it. For checking design only. */
// R10 S6: the design preview is gone once the real database is connected (it only exists on a site without Supabase)
export const preview = typeof window !== 'undefined' && !(process.env.NEXT_PUBLIC_SUPABASE_URL && process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY) && (() => { try { const q = new URLSearchParams(location.search).get('preview'); if (q === '1') sessionStorage.setItem('se-preview', '1'); if (q === '0') sessionStorage.removeItem('se-preview'); return sessionStorage.getItem('se-preview') === '1'; } catch { return false; } })();
export const live = !!(process.env.NEXT_PUBLIC_SUPABASE_URL && process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY) && !preview;
// R10 perf: the Supabase client (≈250 kB) is its own chunk, fetched on the first database call instead of with every page
let sbP: Promise<Backend> | null = null;
const sb = () => (sbP = sbP || import('./supabase').then((m) => m.supabase));
const lazy = new Proxy({ mode: 'supabase' } as Backend, { get: (t, k) => (k === 'mode' ? 'supabase' : k === 'then' ? undefined : (...a: unknown[]) => sb().then((b) => (b as unknown as Record<string, (...x: unknown[]) => unknown>)[k as string](...a))) });
const base: Backend = live ? lazy : local;
// Owner: every action reaches staff with its full history. Remember what was just sent so the contact sheet doesn't
// post the same WhatsApp text twice (a form sends its card, then opens WhatsApp with that same card).
const sentRecently = new Map<string, number>();
export const wasSent = (text: string) => { const t = sentRecently.get(text.trim()); return !!t && Date.now() - t < 10 * 60e3; };
export const backend: Backend = new Proxy(base, { get: (t, k) => k === 'send' ? (i: Parameters<Backend['send']>[0]) => { /* nothing blank ever leaves the site, whichever form it comes from */ if (!i.text?.trim()) return Promise.resolve({ ok: false as const, error: 'Write your message first.' }); sentRecently.set(i.text.trim(), Date.now()); const text = i.from === 'staff' ? i.text : stampText(i.text); sentRecently.set(text.trim(), Date.now()); return t.send({ ...i, text }).then((r) => { try { if (r.ok) sentNote(i, r.data?.thread); } catch { /* never block a send */ } return r; }); } : (t as unknown as Record<string | symbol, unknown>)[k] });
/* R36 I1 (owner: "when booking or sending anything, save it to the account and send a 'your message was sent' notification;
   not signed in → ask them to sign in to follow it; signed in → tell them where to follow it and when they get answers"):
   the first message of every new conversation (bookings, quotes, complaints, reports, contact forms) lands in the
   notification centre and confirms itself with a toast that says where the replies will come. Chat lines inside an open
   thread, staff replies, Samsoom and system warnings stay quiet. */
function sentNote(i: Parameters<Backend['send']>[0], thread?: string) {
  if (typeof window === 'undefined' || i.thread || i.from === 'staff' || i.from === 'samsoom' || /^System/i.test(i.topic || '')) return;
  const tr = (x: string) => (window as unknown as { seI18n?: { t: (s: string) => string } }).seI18n?.t(x) || x;
  const topic = (i.topic || 'Message').split(' · ')[0], sent = topic === 'Message' ? 'Message sent' : tr('Message sent') + ' · ' + tr(topic);
  base.me().then((u) => {
    // R43: a guest's message is remembered on this device, so signing in brings it (and its answer) into the account
    if (!u && thread) try { const l = JSON.parse(localStorage.getItem('se-guest-threads') || '[]') as string[]; localStorage.setItem('se-guest-threads', JSON.stringify([...l.filter((x) => x !== thread), thread].slice(-20))); } catch { /* private mode */ }
    import('../notes').then(({ notify }) => notify({ id: 'sent-' + (thread || Date.now().toString(36)), kind: /repair/i.test(topic) ? 'repair' : 'info', t: sent,
      d: u ? 'Saved in My Bench › Messages. We reply there and on WhatsApp or e-mail, usually within the hour while we are open.' : 'Sign in to follow it in My Bench and get the reply here.',
      href: u ? '/account#messages' : '/account' }));
    window.dispatchEvent(new CustomEvent('se:toast', { detail: { text: sent, sub: u ? 'Follow it in My Bench › Messages' : 'Sign in to follow it and get the reply here', act: u ? { label: 'Open', href: '/account#messages' } : { label: 'Sign in', href: '/account' } } }));
  }).catch(() => {});
}
export const staffToken = async (): Promise<string | null> => (live ? (await import('./supabase')).accessToken() : null);

/** the signed-in customer (null = guest, undefined = still checking); refreshes when anyone signs in or out */
export function useMe(): [User | null | undefined, () => void] {
  const [me, setMe] = useState<User | null | undefined>(undefined), [n, setN] = useState(0);
  useEffect(() => {
    let live_ = true; backend.me().then((u) => { setCustomer(u?.id); if (live_) setMe(u); });
    const on = () => backend.me().then((u) => { setCustomer(u?.id); if (live_) setMe(u); }); window.addEventListener('se:db', on); window.addEventListener('se:auth', on);
    return () => { live_ = false; window.removeEventListener('se:db', on); window.removeEventListener('se:auth', on); };
  }, [n]);
  return [me, () => { setN((x) => x + 1); window.dispatchEvent(new CustomEvent('se:auth')); }];
}
export function useStaff(): [Staff | null | undefined, () => void] {
  const [me, setMe] = useState<Staff | null | undefined>(undefined), [n, setN] = useState(0);
  useEffect(() => { let a = true; backend.staffMe().then((s) => a && setMe(s)); return () => { a = false; }; }, [n]);
  return [me, () => setN((x) => x + 1)];
}
