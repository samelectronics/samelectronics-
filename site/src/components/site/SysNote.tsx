'use client';
// Owner (17 Nov): "the VPN and screenshot notices don't match the other notifications, they look weird and not serious.
// The wifi ones too: they should all appear and look the same, in the same position." One system notice for every
// state: a white card under the header (where the medal notice appears), a small tile on the left (an icon, or Samsoom
// with a badge), a kicker, a title, one short line, the actions, × and a thin bar that runs down until it closes itself.
import React, { useEffect, useState } from 'react';
import EdgeTimer from './EdgeTimer';
import { BADGE, ICO } from './BadgeIcons';
import LiveSam from '@/components/samsoom/LiveSam';

export type Tone = 'info' | 'ok' | 'warn' | 'stop';
type Act = { label: string; href?: string; on?: () => void; primary?: boolean; link?: boolean };
export type SysNoteProps = { tone: Tone; kicker: string; title: string; text?: string; acts?: Act[]; onClose: () => void; ms?: number; icon?: 'wifi' | 'wifi-off' | 'wifi-slow' | 'rotate' | 'plane'; sam?: { mood: string; badge?: 'shield' | 'camera' | 'scale' }; role?: 'status' | 'alert'; snd?: 'warn' | 'oops' | 'success' | 'notify' | 'none' };

export default function SysNote({ tone, kicker, title, text, acts = [], onClose, ms = 12000, icon, sam, role = 'status', snd }: SysNoteProps) {
  const [out, setOut] = useState(false);
  // owner (18 Nov): serious alerts sound like a warning, connection problems like a soft error
  useEffect(() => { const k = snd || (tone === 'stop' ? 'warn' : icon === 'wifi-off' || icon === 'plane' || icon === 'wifi-slow' ? 'oops' : tone === 'ok' ? 'success' : 'msg'); if (k !== 'none') import('@/lib/sound').then((m) => { m.play(k); m.buzz([12, 40, 12]); }).catch(() => {}); }, []); // eslint-disable-line react-hooks/exhaustive-deps
  const close = () => { setOut(true); window.setTimeout(onClose, 220); };
  useEffect(() => { const k = (e: KeyboardEvent) => { if (e.key === 'Escape') close(); }; window.addEventListener('keydown', k); return () => window.removeEventListener('keydown', k); }, []);
  // owner (18 Nov, round 2): "look how simple and nice the Samsoom tutorial is". Every system notice is now that card:
  // Samsoom in his yellow circle sitting on top, one clear title, one line, the buttons. No kicker label, no tiny logo,
  // no hazard stripe. Serious notices (copyright, VPN) sit in the middle over a soft veil; connection notices sit
  // in the middle too, without blocking the page.
  const serious = tone === 'stop' || tone === 'warn';
  const pose = sam?.mood || (icon === 'wifi-off' || icon === 'plane' ? 'sad' : icon === 'wifi-slow' ? 'low' : tone === 'ok' ? 'happy' : tone === 'stop' ? 'low' : tone === 'warn' ? 'think' : 'idle'); // R30 D9: bad news never smiles
  const card = (
    <div className={'sn2 sn2-' + tone + (out ? ' out' : '')} role={role} aria-live={role === 'alert' ? 'assertive' : 'polite'} aria-label={kicker}>
      <span className="sn2-sam" aria-hidden="true"><LiveSam fit size={112} pose={pose} /></span>
      {/* item 51: every system notice carries a small circle badge at the bottom-right of Samsoom's frame (outside it, so never clipped) */}
      <i className={'sn2-sb t-' + tone + (icon === 'plane' ? ' plane' : '')} aria-hidden="true">{icon ? ICO(icon) : BADGE[sam?.badge || (tone === 'ok' ? 'ok' : 'info')]}</i>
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
