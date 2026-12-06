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
export type SysNoteProps = { tone: Tone; kicker: string; title: string; text?: string; acts?: Act[]; onClose: () => void; ms?: number; icon?: 'wifi' | 'wifi-off' | 'wifi-slow'; sam?: { mood: string; badge?: string }; role?: 'status' | 'alert'; snd?: 'warn' | 'oops' | 'success' | 'notify' | 'none' };

const WIFI = (k: 'wifi' | 'wifi-off' | 'wifi-slow') => (
  <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
    <path className="n3" d="M2.4 8.8a14 14 0 0 1 19.2 0" /><path className="n2" d="M5.4 12.2a9.6 9.6 0 0 1 13.2 0" /><path className="n1" d="M8.6 15.6a5 5 0 0 1 6.8 0" />
    <circle cx="12" cy="19.2" r="1.3" fill="currentColor" stroke="none" />{k === 'wifi-off' ? <path className="nx" d="M4 4l16 16" /> : null}
  </svg>
);
// owner (6 Dec): every notification pop-up carries its state as a small round badge on the right of Samsoom's circular frame
// (never inside the frame, never as text), the icon playing on repeat
const GLYPH = (tone: Tone) => (
  <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.6" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
    {tone === 'ok' ? <path className="gk" d="M5 12.5l4.5 4.5L19 7.5" /> : tone === 'stop' ? <><path d="M12 3l8 3v6c0 4.6-3.2 7.8-8 9-4.8-1.2-8-4.4-8-9V6z" /><path d="M9.5 9.5l5 5M14.5 9.5l-5 5" /></> : tone === 'warn' ? <><path d="M12 6v7" /><circle cx="12" cy="17.6" r="0.9" fill="currentColor" /></> : <><path d="M12 11v6" /><circle cx="12" cy="7.2" r="0.9" fill="currentColor" /></>}
  </svg>
);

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
  const pose = sam?.mood || (icon === 'wifi-off' ? 'sad' : icon === 'wifi-slow' ? 'think' : tone === 'ok' ? 'happy' : 'idle');
  const card = (
    <div className={'sn2 sn2-' + tone + (out ? ' out' : '')} role={role} aria-live={role === 'alert' ? 'assertive' : 'polite'} aria-label={kicker}>
      <span className="sn2-sam" aria-hidden="true"><LiveSam fit size={112} pose={pose} /></span>
      <i className={'sn2-nb t-' + tone + (icon ? ' ' + icon : '')} aria-hidden="true">{icon ? WIFI(icon) : GLYPH(tone)}</i>
      {/* owner (doc 1): "the wifi / no-wifi icon cannot sit half inside Samsoom's round frame, cut like that": it is its own small tile
          beside the title now, never overlapping the frame */}
      <b className="sn2-h"><span>{title}</span></b>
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
