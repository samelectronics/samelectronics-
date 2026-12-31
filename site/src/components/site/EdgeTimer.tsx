'use client';
// Owner (R12): "a LED light on the bottom edge of the pop-up, a flat horizontal line, that softly gets sucked in and
// hidden into the pop-up when it reaches the sides, not cut off like a square, and NOT going around the whole thing".
// So: one straight glowing line along the bottom edge, inset from the rounded corners, whose two ends fade into the card
// (a soft mask), draining from one side to the other (mirrored in RTL). It pauses while the pointer or a finger is on the
// card and calls onEnd when it runs out. `r` is the card's corner radius, used only for the inset.
import React, { useEffect } from 'react';

export default function EdgeTimer({ ms, onEnd, r = 20 }: { ms: number; onEnd?: () => void; r?: number; tone?: 'y' | 'r' | 'g' }) {
  const inset = Math.min(Math.max(r * 0.55, 10), 28);
  // With reduced motion every animation finishes instantly (so nothing stays invisible), which would close a pop-up the moment it
  // opens. In that mode the pop-up closes on a real clock instead of on the animation's end.
  const reduce = typeof window !== 'undefined' && !!window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  useEffect(() => { if (!reduce || !onEnd) return; const t = window.setTimeout(onEnd, ms); return () => window.clearTimeout(t); // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);
  return (
    <span className="se-et2" data-pill={r >= 60 ? '' : undefined} aria-hidden="true" style={{ ['--et-ms' as string]: ms + 'ms', ['--et-in' as string]: inset + 'px', ['--et-r' as string]: r + 'px' }}>
      <i onAnimationEnd={() => { if (!reduce) onEnd?.(); }} />
    </span>
  );
}
