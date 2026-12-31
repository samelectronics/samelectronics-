'use client';
// Owner (19 Nov): "if something lags and the customer keeps scrolling, he must not jump three sections down".
// R40: the old burst clamp listened to every wheel turn on every page, which itself made scrolling wait for the page and
// threw touchpad movement away. The page now scrolls on its own; this only steps in for two short moments:
//  · the calm window right after a jump (window.__seCalmUntil): leftover momentum is ignored;
//  · while the rig's test is catching up (window.__seRigHold).
// It listens only while one of them is on, and never inside a box that scrolls by itself.
import { useEffect } from 'react';
import { innerCanScroll } from '@/lib/innerScroll';

type W = Window & { __seCalmUntil?: number; __seRigHold?: boolean };

export default function ScrollSafe() {
  useEffect(() => {
    const w = window as W; let calm = w.__seCalmUntil || 0, rig = !!w.__seRigHold, on = false, t = 0;
    const block = (e: Event) => {
      if (!e.cancelable || (e as WheelEvent).ctrlKey || innerCanScroll(e)) return;
      if (calm > performance.now() || (rig && e.type === 'wheel' && (e as WheelEvent).deltaY > 0)) e.preventDefault();
    };
    const sync = () => {
      window.clearTimeout(t); const left = calm - performance.now(), want = rig || left > 0; if (left > 0) t = window.setTimeout(sync, left + 20);
      if (want === on) return; on = want;
      (['wheel', 'touchmove'] as const).forEach((k) => (want ? window.addEventListener(k, block, { passive: false }) : window.removeEventListener(k, block)));
    };
    Object.defineProperty(w, '__seCalmUntil', { configurable: true, get: () => calm, set: (v: number) => { calm = v || 0; sync(); } });
    Object.defineProperty(w, '__seRigHold', { configurable: true, get: () => rig, set: (v: boolean) => { rig = !!v; sync(); } });
    sync();
    return () => { calm = 0; rig = false; sync(); delete w.__seCalmUntil; delete w.__seRigHold; };
  }, []);
  return null;
}
