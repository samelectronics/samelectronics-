'use client';
// Owner (17 Nov): "the VPN and screenshot notices don't match the other notifications, they look weird and not serious.
// The wifi ones too: they should all appear and look the same, in the same position." One system notice for every
// state: a white card under the header (where the medal notice appears), a small tile on the left (an icon, or Samsoom
// with a badge), a kicker, a title, one short line, the actions, × and a thin bar that runs down until it closes itself.
import React, { useEffect, useState } from 'react';
import EdgeTimer from './EdgeTimer';
import LiveSam from '@/components/samsoom/LiveSam';

export type Tone = 'info' | 'ok' | 'warn' | 'stop';
type Act = { label: string; href?: string; on?: () => void; primary?: boolean; link?: boolean };
export type SysNoteProps = { tone: Tone; kicker: string; title: string; text?: string; acts?: Act[]; onClose: () => void; ms?: number; icon?: 'wifi' | 'wifi-off' | 'wifi-slow' | 'rotate'; sam?: { mood: string; badge?: 'shield' | 'camera' | 'scale' }; role?: 'status' | 'alert'; snd?: 'warn' | 'oops' | 'success' | 'notify' | 'none' };

const WIFI = (k: 'wifi' | 'wifi-off' | 'wifi-slow') => (
  <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
    {k !== 'wifi-slow' ? <path d="M2 8.8a15 15 0 0 1 20 0" opacity={k === 'wifi-off' ? 0.35 : 1} /> : <path d="M2 8.8a15 15 0 0 1 20 0" opacity=".25" />}
    <path d="M5.5 12.3a10 10 0 0 1 13 0" opacity={k === 'wifi-off' ? 0.35 : k === 'wifi-slow' ? 0.25 : 1} />
    <path d="M9 15.8a5 5 0 0 1 6 0" opacity={k === 'wifi-off' ? 0.35 : 1} /><circle cx="12" cy="19" r="1" fill="currentColor" />
    {k === 'wifi-off' ? <path d="M3 3l18 18" /> : null}
  </svg>
);

// R32: the turn-sideways badge: the standard screen-rotation sign (a tilted phone between two curved arrows, Material
// Icons 'screen_rotation', Apache 2.0); it rocks a quarter turn and back (CSS .sn2-rot)
const ROTATE = (
  <svg className="sn2-rot" width="22" height="22" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
    <path d="M16.48 2.52c3.27 1.55 5.61 4.72 5.97 8.48h1.5C23.44 4.84 18.29 0 12 0l-.66.03 3.81 3.81 1.33-1.32zm-6.25-.77c-.59-.59-1.54-.59-2.12 0L1.75 8.11c-.59.59-.59 1.54 0 2.12l12.02 12.02c.59.59 1.54.59 2.12 0l6.36-6.36c.59-.59.59-1.54 0-2.12L10.23 1.75zm4.6 19.44L2.81 9.17l6.36-6.36 12.02 12.02-6.36 6.36zm-7.31.29C4.25 19.94 1.91 16.76 1.55 13H.05C.56 19.16 5.71 24 12 24l.66-.03-3.81-3.81-1.33 1.32z" />
  </svg>
);
const ICO = (k: NonNullable<SysNoteProps['icon']>) => (k === 'rotate' ? ROTATE : WIFI(k));

const BADGE: Record<string, React.ReactNode> = {
  shield: <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.1" strokeLinecap="round" strokeLinejoin="round"><path d="M12 3l8 3v6c0 5-3.4 8-8 9-4.6-1-8-4-8-9V6z" /><path d="M9 12l2.2 2.2L15.5 10" /></svg>,
  camera: <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.1" strokeLinecap="round" strokeLinejoin="round"><path d="M4 8h3l1.5-2h7L17 8h3v11H4z" /><circle cx="12" cy="13" r="3.4" /></svg>,
  scale: <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.1" strokeLinecap="round" strokeLinejoin="round"><path d="M12 4v16M5 20h14M5 7h14" /><path d="M5 7l-3 7a3.5 3.5 0 0 0 6 0zM19 7l-3 7a3.5 3.5 0 0 0 6 0z" /></svg>,
  ok: <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round"><path d="M5 12.5l4.5 4.5L19 7.5" /></svg>,
  info: <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round"><circle cx="12" cy="12" r="9" /><path d="M12 11v5M12 8h.01" /></svg>,
};

export default function SysNote({ tone, kicker, title, text, acts = [], onClose, ms = 12000, icon, sam, role = 'status', snd }: SysNoteProps) {
  const [out, setOut] = useState(false);
  // owner (18 Nov): serious alerts sound like a warning, connection problems like a soft error
  useEffect(() => { const k = snd || (tone === 'stop' ? 'warn' : icon === 'wifi-off' || icon === 'wifi-slow' ? 'oops' : tone === 'ok' ? 'success' : 'msg'); if (k !== 'none') import('@/lib/sound').then((m) => { m.play(k); m.buzz([12, 40, 12]); }).catch(() => {}); }, []); // eslint-disable-line react-hooks/exhaustive-deps
  const close = () => { setOut(true); window.setTimeout(onClose, 220); };
  useEffect(() => { const k = (e: KeyboardEvent) => { if (e.key === 'Escape') close(); }; window.addEventListener('keydown', k); return () => window.removeEventListener('keydown', k); }, []);
  // owner (18 Nov, round 2): "look how simple and nice the Samsoom tutorial is". Every system notice is now that card:
  // Samsoom in his yellow circle sitting on top, one clear title, one line, the buttons. No kicker label, no tiny logo,
  // no hazard stripe. Serious notices (copyright, VPN) sit in the middle over a soft veil; connection notices float
  // at the bottom without blocking the page.
  const serious = tone === 'stop' || tone === 'warn';
  const pose = sam?.mood || (icon === 'wifi-off' ? 'sad' : icon === 'wifi-slow' ? 'low' : tone === 'ok' ? 'happy' : tone === 'stop' ? 'low' : tone === 'warn' ? 'think' : 'idle'); // R30 D9: bad news never smiles
  const card = (
    <div className={'sn2 sn2-' + tone + (out ? ' out' : '')} role={role} aria-live={role === 'alert' ? 'assertive' : 'polite'} aria-label={kicker}>
      <span className="sn2-sam" aria-hidden="true"><LiveSam fit size={112} pose={pose} /></span>
      {/* item 51: every system notice carries a small circle badge at the bottom-right of Samsoom's frame (outside it, so never clipped) */}
      <i className={'sn2-sb t-' + tone} aria-hidden="true">{icon ? ICO(icon) : BADGE[sam?.badge || (tone === 'ok' ? 'ok' : 'info')]}</i>
      {/* owner (doc 1): "the wifi / no-wifi icon cannot sit half inside Samsoom's round frame, cut like that": it is its own small tile
          beside the title now, never overlapping the frame */}
      <b className="sn2-h">{icon && icon !== 'rotate' ? <i className={'sn2-wi ' + icon + ' t-' + tone} aria-hidden="true">{ICO(icon)}</i> : null}<span>{title}</span></b>
      {/* owner (19 Nov): a "read more" act is an inline text link after the line, like "Cookies" in the cookie note */}
      {text ? <p className="sn2-p">{text}{acts.filter((a) => a.link).map((a) => <React.Fragment key={a.label}> <a className="sn2-ln" href={a.href} onClick={() => a.on?.()}>{a.label}</a></React.Fragment>)}</p> : null}
      {acts.some((a) => !a.link) ? (
        <span className="sn2-acts">
          {acts.filter((a) => !a.link).map((a) => (a.href ? <a key={a.label} className={'sn2-b' + (a.primary ? ' y' : '')} href={a.href} onClick={() => a.on?.()}>{a.label}</a> : <button key={a.label} type="button" className={'sn2-b' + (a.primary ? ' y' : '')} onClick={() => { a.on?.(); close(); }}>{a.label}</button>))}
        </span>
      ) : null}
      <button type="button" className="sn2-x" aria-label="Close" onClick={close}><svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round"><path d="M6 6l12 12M18 6L6 18" /></svg></button>
      {ms ? <EdgeTimer ms={ms} r={26} tone={tone === 'stop' ? 'r' : undefined} onEnd={close} /> : null}
    </div>
  );
  return serious ? <div className={'sn2-veil' + (out ? ' out' : '')} onClick={(e) => { if (e.target === e.currentTarget) close(); }}>{card}</div> : <div className="sn2-dock">{card}</div>;
}
