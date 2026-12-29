// The small round badge on Samsoom's frame. Owner (29 Dec): "all icons must play, move": each one acts out what the pop-up says (CSS: .bi-* in
// badge-icons.css), and airplane mode is orange, as on a phone.
import React from 'react';
import { CookieArt } from '@/components/dc/SESamsoom';

type Ico = 'wifi' | 'wifi-off' | 'wifi-slow' | 'rotate' | 'plane';
const S = ({ k, w = 2, children }: { k: string; w?: number; children: React.ReactNode }) => (
  <svg className={'bi bi-' + k} width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={w} strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">{children}</svg>
);
const WIFI = (k: string) => (
  <S k={k}><circle className="d" cx="12" cy="19" r="1" fill="currentColor" /><path className="a1" d="M9 15.8a5 5 0 0 1 6 0" /><path className="a2" d="M5.5 12.3a10 10 0 0 1 13 0" /><path className="a3" d="M2 8.8a15 15 0 0 1 20 0" />{k === 'wifi-off' ? <path className="x" pathLength="1" d="M3 3l18 18" /> : null}</S>
);
// the standard screen-rotation sign (Material Icons 'screen_rotation', Apache 2.0): it rocks a quarter turn and back
const ROTATE = (
  <svg className="bi sn2-rot" width="22" height="22" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
    <path d="M16.48 2.52c3.27 1.55 5.61 4.72 5.97 8.48h1.5C23.44 4.84 18.29 0 12 0l-.66.03 3.81 3.81 1.33-1.32zm-6.25-.77c-.59-.59-1.54-.59-2.12 0L1.75 8.11c-.59.59-.59 1.54 0 2.12l12.02 12.02c.59.59 1.54.59 2.12 0l6.36-6.36c.59-.59.59-1.54 0-2.12L10.23 1.75zm4.6 19.44L2.81 9.17l6.36-6.36 12.02 12.02-6.36 6.36zm-7.31.29C4.25 19.94 1.91 16.76 1.55 13H.05C.56 19.16 5.71 24 12 24l.66-.03-3.81-3.81-1.33 1.32z" />
  </svg>
);
const PLANE = <svg className="bi bi-plane" width="22" height="22" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M21.5 15.6v-1.9l-7.9-5V3.4a1.6 1.6 0 0 0-3.2 0v5.3l-7.9 5v1.9l7.9-2.4v5.1l-2.1 1.6v1.5l3.7-1.1 3.7 1.1v-1.5l-2.1-1.6v-5.1l7.9 2.4z" /></svg>;
export const ICO = (k: Ico) => (k === 'rotate' ? ROTATE : k === 'plane' ? PLANE : WIFI(k));

export const BADGE: Record<string, React.ReactNode> = {
  shield: <S k="shield" w={2.1}><path d="M12 3l8 3v6c0 5-3.4 8-8 9-4.6-1-8-4-8-9V6z" /><path className="t" pathLength="1" d="M9 12l2.2 2.2L15.5 10" /></S>,
  camera: <S k="camera" w={2.1}><path d="M4 8h3l1.5-2h7L17 8h3v11H4z" /><circle className="l" cx="12" cy="13" r="3.4" /></S>,
  scale: <S k="scale" w={2.1}><path d="M12 4v16M5 20h14" /><g className="b"><path d="M5 7h14" /><path d="M5 7l-3 7a3.5 3.5 0 0 0 6 0zM19 7l-3 7a3.5 3.5 0 0 0 6 0z" /></g></S>,
  ok: <S k="ok" w={2.4}><path className="t" pathLength="1" d="M5 12.5l4.5 4.5L19 7.5" /></S>,
  info: <S k="info" w={2.2}><circle cx="12" cy="12" r="9" /><path className="j" d="M12 11v5M12 8h.01" /></S>,
  chat: <svg className="bi bi-chat" width="22" height="22" viewBox="0 0 24 24" aria-hidden="true"><path fill="currentColor" d="M12 3.4c5 0 9 3.2 9 7.4s-4 7.4-9 7.4c-.9 0-1.8-.1-2.6-.3L5 20.6l.9-3.9C4.1 15.3 3 13.2 3 10.8c0-4.2 4-7.4 9-7.4z" /><g fill="#26282B"><circle cx="8" cy="10.8" r="1.3" /><circle cx="12" cy="10.8" r="1.3" /><circle cx="16" cy="10.8" r="1.3" /></g></svg>,
};

// "the cookie getting eaten, bite by bite, then respawning full": every bite is a scalloped cluster in the badge's own colour, five bites
// finish it, a breath, and a whole one pops in
const BITES = [
  [[42, 5, 9], [33, 1, 8], [47, 15, 8], [37, 10, 5]],
  [[44, 25, 9], [47, 35, 9], [36, 20, 7], [38, 30, 6], [28, 9, 8]],
  [[40, 44, 10], [29, 46, 9], [34, 36, 8], [28, 26, 7], [24, 18, 7]],
  [[18, 45, 10], [20, 34, 8], [16, 22, 8], [18, 7, 9], [26, 36, 8]],
  [[6, 8, 13], [4, 24, 13], [8, 38, 13], [14, 30, 10], [14, 14, 9]],
];
export const CookieBites = ({ size = 27 }: { size?: number }) => (
  <span className="bi bi-cookie" style={{ width: size, height: size }}>
    <span className="w"><CookieArt size={size} whole /></span>
    <svg viewBox="0 0 48 48" width={size} height={size} aria-hidden="true">{BITES.map((b, i) => <g key={i} className={'b' + i} fill="#26282B">{b.map(([x, y, r], k) => <circle key={k} cx={x} cy={y} r={r} />)}</g>)}</svg>
    <i /><i /><i />
  </span>
);
