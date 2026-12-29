'use client';
// Owner (R9): Samsoom is never frozen. LiveSam keeps him alive anywhere he appears outside the launcher: he blinks and
// breathes at rest, plays a short emote every few seconds (never the same twice), and his eyes follow the pointer while he
// rests. `mood` sets what he shows between emotes (idle / think / type), `play` asks for one emote now (it changes when the
// value changes, e.g. on each tour step).
import React, { useEffect, useLayoutEffect, useRef, useState } from 'react';
import SESamsoom from '../dc/SESamsoom';
import { createScheduler } from './scheduler';
import { siteRaw } from '@/lib/catalog';

// R16 (owner: "what happened to all the emotes, he emotes the same limited ones every time"): every playful pose he has
const PLAYFUL = ['wave', 'happy', 'wink', 'kiss', 'celebrate', 'blush', 'dabke', 'found', 'tool', 'globe', 'parcel', 'tag', 'check'];

// R24 #11 (owner: "Samsoom must keep moving and change emotions in ALL pop-ups; in the wifi one he only waves with his eyes
// closed"): a pop-up's pose is now where a short story starts, not a frozen frame. Each pose that pop-ups use moves on through
// emotions that fit the message (worried → thinking → fixing → waving for no internet, stop → thinking → finger-wag → globe for
// the VPN…), one step every 2.4 s, round and round, while he keeps blinking and breathing. Tour poses (pt-…) stay scripted.
const STORY: Record<string, string[]> = {
  // R30 D9 (owner: "bad connection: sad or disappointed only, never smiling"): bad-news stories never reach a smiling or
  // item-holding emote (those all smile); they stay between disappointed and thinking
  // R33 G10 (owner: "always a pause, a neutral face, between two emotes; serious pop-ups rest on a neutral, realistic
  // face"): every story now breathes between emotes, and the serious ones (VPN, screenshots, bad connection) mostly rest
  // on 'calm' (open eyes, straight mouth) with one gesture now and then
  sad: ['low', 'calm', 'calm', 'think', 'calm', 'calm'], low: ['low', 'calm', 'calm', 'think', 'calm', 'calm'],
  think: ['think', 'idle', 'clock', 'idle', 'fix', 'idle'],
  stop: ['stop', 'calm', 'calm', 'think', 'calm', 'calm'],
  nono: ['nono', 'calm', 'calm', 'think', 'calm', 'calm'],
  happy: ['happy', 'idle', 'wink', 'idle', 'check', 'idle', 'wave', 'idle'],
  celebrate: ['celebrate', 'idle', 'dabke', 'idle', 'happy', 'idle', 'kiss', 'idle'],
  idle: ['idle', 'wave', 'idle', 'happy', 'idle', 'blink'],
  calm: ['calm'],
};
// `pose` (R9 tour): a scripted pose such as 'pt-smile' held for as long as it is set (no random emotes); `pointA` aims the arm.
const reduceNow = () => typeof window !== 'undefined' && !!window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;
export default function LiveSam({ size = 64, mood = 'idle', play, rest: rest0, className, pose, pointA, circle, fit }: { circle?: boolean; fit?: boolean; size?: number; mood?: string; play?: string; rest?: number; className?: string; pose?: string; pointA?: number }) {
  // the emotes and their pace are set in the Control Room (Site & Samsoom)
  const cfg = siteRaw<{ emotes?: string[]; rest?: number }>('samsoom', {}), rest = rest0 || cfg.rest || 2600;
  const [m, setM] = useState(play || mood), [look, setLook] = useState({ x: 0, y: 0 }), box = useRef<HTMLSpanElement>(null);
  const sch = useRef<ReturnType<typeof createScheduler> | null>(null), cur = useRef(m);
  // Home Hero PDF p.4: in every big round frame (welcome, "you called me", wifi, VPN, screenshots, tutorial…) Samsoom gets the SAME proportion
  // of his frame: large, centred, bulb and shadow always clear of the edge. The frame is measured before the first paint.
  const [fitSize, setFitSize] = useState<number | null>(null);
  useLayoutEffect(() => {
    if (!fit) return;
    const f = box.current?.parentElement; if (!f) return;
    const w = f.getBoundingClientRect().width, r = getComputedStyle(f).borderRadius;
    if (w >= 90 && (r.includes('50%') || parseFloat(r) >= w / 2 - 1)) setFitSize(Math.round(w * 1.04)); else setFitSize(null); // R43: moved from a big frame into a small one he kept the big size and hung out of the circle
  }, [fit, size]);
  // the story: which step of this pose's emotions is showing
  const story = pose && !reduceNow() ? STORY[pose] : undefined, [st, setSt] = useState(0);
  useEffect(() => { setSt(0); if (!story) return; const iv = window.setInterval(() => setSt((n) => (n + 1) % story.length), 2400); return () => window.clearInterval(iv); }, [pose]); // eslint-disable-line react-hooks/exhaustive-deps
  const shown = story ? story[st % story.length] : pose;
  cur.current = m;
  useEffect(() => {
    const reduce = window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;
    const rotation = cfg.emotes?.filter((emote) => emote !== 'think');
    const x = createScheduler({ onMood: setM, auto: !reduce && !pose, emotes: rotation?.length ? rotation : PLAYFUL, rest });
    sch.current = x;
    return () => { x.stop(); sch.current = null; };
  }, [rest, !!pose]);
  useEffect(() => { sch.current?.base(mood); }, [mood]);
  useEffect(() => { if (play) sch.current?.play(play); }, [play]);
  // the eyes follow the pointer while he rests (cheap: at most ~11 updates a second)
  useEffect(() => {
    let t = 0;
    const mv = (e: PointerEvent) => {
      const n = performance.now(); if (n - t < 90) return; t = n;
      if (cur.current !== 'idle' && cur.current !== 'think') return;
      const r = box.current?.getBoundingClientRect(); if (!r) return;
      const cl = (v: number) => Math.max(-1, Math.min(1, v));
      setLook({ x: Math.round(cl((e.clientX - (r.left + r.width / 2)) / 420) * 10) / 10, y: Math.round(cl((e.clientY - (r.top + r.height / 2)) / 420) * 10) / 10 });
    };
    window.addEventListener('pointermove', mv, { passive: true });
    return () => window.removeEventListener('pointermove', mv);
  }, []);
  return (
    // R11 (owner: "zoomed in, then suddenly zoomed out, not centred"): `fit` sizes him for a round frame from the very
    // first paint: his drawing is 1.25× taller than wide, so he is drawn at 62% and centred in a size × size box
    <span ref={box} className={(className || '') + (circle ? ' sam-ring' : '') + (fit ? ' sam-fit' : '')} style={circle ? { ['--sr' as string]: size + 'px' } : fit ? { display: 'inline-grid', placeItems: 'center', width: size + 'px', height: size + 'px' } : { display: 'inline-grid', placeItems: 'center' }}>
      <SESamsoom mood={shown || m} size={fit ? Math.max(14, Math.round((fitSize || size) * 0.66)) : circle ? Math.round(size * 0.86) : size} lookX={pose ? 0 : look.x} lookY={pose ? 0 : look.y} pointA={pointA} />
    </span>
  );
}
