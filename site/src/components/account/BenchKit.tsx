'use client';
// R38 · My Bench building blocks (MB13-MB34): the hero band, grouped navigation with real counts, section heads,
// empty states without Samsoom, the status colours every order and repair uses, and the extra profile fields that live
// on this device until the database column is approved.
import React from 'react';
import { T } from '@/components/site/ui';
import type { Order, Thread } from '@/lib/backend';

export const Ico = ({ d, s = 18 }: { d: string; s?: number }) => <svg width={s} height={s} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinejoin="round" strokeLinecap="round" aria-hidden="true"><path d={d} /></svg>;
export const I = {
  home: 'M3 11l9-7 9 7v9a1 1 0 0 1-1 1h-5v-6H9v6H4a1 1 0 0 1-1-1z',
  box: 'M21 8l-9-5-9 5 9 5 9-5zM3 8v8l9 5 9-5V8M12 13v8',
  wrench: 'M14.7 6.3a4 4 0 0 0-5.4 5.4L3 18l3 3 6.3-6.3a4 4 0 0 0 5.4-5.4l-2.5 2.5-2.5-2.5z',
  chat: 'M21 12a8 8 0 0 1-11.6 7.1L4 20l1-4.6A8 8 0 1 1 21 12z',
  cart: 'M3 4h2l2.4 11.2a2 2 0 0 0 2 1.6h7.7a2 2 0 0 0 2-1.5L21 8H6.2M9 21h.01M18 21h.01',
  phone: 'M8 2h8a2 2 0 0 1 2 2v16a2 2 0 0 1-2 2H8a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2zM11 18h2',
  bolt: 'M13 2L4 14h7l-1 8 9-12h-7z',
  shield: 'M12 3l8 3v6c0 5-3.5 8-8 9-4.5-1-8-4-8-9V6z',
  build: 'M3 21V8l7-4 7 4v13M17 21V12h4v9M7 10h6M7 14h6M7 18h6',
  bot: 'M12 3v3M6 8h12a2 2 0 0 1 2 2v7a2 2 0 0 1-2 2H6a2 2 0 0 1-2-2v-7a2 2 0 0 1 2-2zM9 13h.01M15 13h.01M9 16.5h6',
  bell: 'M18 8a6 6 0 0 0-12 0c0 7-3 9-3 9h18s-3-2-3-9M13.7 21a2 2 0 0 1-3.4 0',
  user: 'M12 12a4 4 0 1 0 0-8 4 4 0 0 0 0 8zM4 21a8 8 0 0 1 16 0',
  out: 'M15 4h4a1 1 0 0 1 1 1v14a1 1 0 0 1-1 1h-4M10 17l-5-5 5-5M5 12h11',
  star: 'M12 2l2.9 6.1 6.6.8-4.9 4.6 1.3 6.6L12 16.8 6.1 20.1l1.3-6.6L2.5 8.9l6.6-.8z',
  search: 'M11 18a7 7 0 1 0 0-14 7 7 0 0 0 0 14zM20 20l-4-4',
  plus: 'M12 5v14M5 12h14',
  check: 'M5 12.5l4.5 4.5L19 7',
  pin: 'M12 21s-7-6-7-11a7 7 0 0 1 14 0c0 5-7 11-7 11zM12 12.5a2.5 2.5 0 1 0 0-5 2.5 2.5 0 0 0 0 5z',
  lock: 'M6 11h12v10H6zM8.5 11V7.5a3.5 3.5 0 0 1 7 0V11',
  play: 'M8 5v14l11-7z',
};

/** MB14: the most used first, grouped the way people think about it */
export const NAV: { g: string; items: [string, string, string][] }[] = [
  { g: '', items: [['overview', 'Overview', I.home]] },
  { g: 'Shopping', items: [['orders', 'Orders', I.box], ['saved', 'Cart & saved', I.cart], ['devices', 'My devices', I.phone]] },
  { g: 'Service', items: [['repairs', 'Repairs & warranty', I.wrench], ['messages', 'Messages', I.chat], ['notifications', 'Notifications', I.bell], ['chats', 'Samsoom chats', I.bot]] },
  { g: 'Rewards', items: [['points', 'Points & card', I.bolt], ['medals', 'Rank & badges', I.shield]] },
  { g: 'Business', items: [['companies', 'Companies', I.build]] },
  { g: 'Account', items: [['profile', 'Profile & settings', I.user]] },
];

/** MB21: one colour language for every request: requested yellow, confirmed green, declined red */
export type Req = { id: string; no: string; at: number; title: string; lines: { qty: number; title: string; grade?: string; amt?: number }[]; total?: number; state: 'req' | 'ok' | 'done' | 'no'; label: string; reason?: string; order?: Order; thread?: Thread };
export function orderState(o: Order): Pick<Req, 'state' | 'label' | 'reason'> {
  if (o.status === 'Cancelled') { const h = [...(o.history || [])].reverse().find((x) => /cancel|declin/i.test(x.status)); return { state: 'no', label: 'Declined', reason: (h as { note?: string } | undefined)?.note || o.note || '' }; }
  if (o.status === 'New' || o.status === 'Quoted') return { state: 'req', label: o.status === 'Quoted' ? 'Quoted: waiting for you' : 'Requested' };
  if (o.status === 'Collected / Shipped' || o.status === 'Closed') return { state: 'done', label: o.status === 'Closed' ? 'Completed' : 'Collected / Shipped' };
  return { state: 'ok', label: o.status === 'Ready' ? 'Ready' : 'Confirmed' };
}

export function Head({ k, t, d, right }: { k?: string; t: string; d?: string; right?: React.ReactNode }) {
  return <div className="b3-head"><div>{k ? <span className="b3-k">{T(k)}</span> : null}<h2>{T(t)}</h2>{d ? <p>{T(d)}</p> : null}</div>{right ? <div className="b3-head-r">{right}</div> : null}</div>;
}
/** MB28: no Samsoom squeezed into a corner: a clean icon, one line and the one action that fills it */
export function Blank({ icon, t, d, a, h, on }: { icon: string; t: string; d?: string; a?: string; h?: string; on?: () => void }) {
  return (
    <div className="b3-blank">
      <span className="b3-blank-i"><Ico d={icon} s={26} /></span>
      <b>{T(t)}</b>{d ? <p>{T(d)}</p> : null}
      {a ? (on ? <button type="button" className="sp-btn sm" onClick={on}>{T(a)}</button> : <a className="sp-btn sm" href={h}>{T(a)}</a>) : null}
    </div>
  );
}

/** MB33: the extra details, kept on this device until the database column is approved (docs/migrations/r38_profile_extra.sql) */
export type Extra = { whatsapp?: string; phone2?: string; channel?: string; dob?: string; job?: string; company?: string; address?: string; samsoomAccess?: boolean; offers?: boolean; orderMail?: boolean; codeVia?: 'email' | 'sms'; quiet?: boolean };
export const readExtra = (): Extra => { try { return JSON.parse(localStorage.getItem('se-profile-x') || '{}'); } catch { return {}; } };
export const saveExtra = (x: Extra) => { try { localStorage.setItem('se-profile-x', JSON.stringify(x)); window.dispatchEvent(new CustomEvent('se:profile-x')); } catch { /* */ } };
/** company logos and branch counts, same rule */
export const readCoX = (): Record<string, { logo?: string; branches?: 'one' | 'many'; about?: string; since?: string; staff?: string }> => { try { return JSON.parse(localStorage.getItem('se-co-x') || '{}'); } catch { return {}; } };
export const saveCoX = (id: string, v: { logo?: string; branches?: 'one' | 'many'; about?: string; since?: string; staff?: string }) => { const all = readCoX(); all[id] = { ...all[id], ...v }; try { localStorage.setItem('se-co-x', JSON.stringify(all)); } catch { /* */ } };

/** a picture file → a square JPEG data URL (avatars and company logos) */
export function squareImage(f: File, k = 256): Promise<string> {
  return new Promise((res, rej) => { const img = new Image(); img.onload = () => { const c = document.createElement('canvas'), m = Math.min(img.width, img.height); c.width = c.height = k; const x = c.getContext('2d')!; x.fillStyle = '#fff'; x.fillRect(0, 0, k, k); x.drawImage(img, (img.width - m) / 2, (img.height - m) / 2, m, m, 0, 0, k, k); URL.revokeObjectURL(img.src); res(c.toDataURL('image/jpeg', 0.86)); }; img.onerror = rej; img.src = URL.createObjectURL(f); });
}
export const ago = (t: number) => { const s = (Date.now() - t) / 1000; if (s < 60) return T('just now'); if (s < 3600) return Math.round(s / 60) + ' ' + T('min ago'); if (s < 86400) return Math.round(s / 3600) + ' ' + T('h ago'); return new Date(t).toLocaleDateString(undefined, { day: 'numeric', month: 'short' }); };
