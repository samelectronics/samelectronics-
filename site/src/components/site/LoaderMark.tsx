// R40 (owner: "the loading screen is still cheap, you outlined it with black and added a spinning thing when we already have
// a glow loading circle"): the logo and ONE glowing circle that fills as the page loads. No outline, no comet, no sparks.
// The first visit and every page switch use this same mark.
import React from 'react';

export const MARK_R = 88, MARK_C = 2 * Math.PI * MARK_R;

export default function LoaderMark({ ring, glow, ready }: { ring: React.Ref<SVGCircleElement>; glow: React.Ref<SVGGElement>; ready: boolean }) {
  const c = { cx: 104, cy: 104, r: MARK_R, strokeLinecap: 'round' as const, strokeDasharray: MARK_C, strokeDashoffset: MARK_C };
  return (
    <div className={'lmk' + (ready ? ' in' : '')}>
      <span className="lmk-glow" aria-hidden="true" />
      <svg viewBox="0 0 208 208" aria-hidden="true" fill="none">
        <defs><linearGradient id="lmkG" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stopColor="#FFE08A" /><stop offset=".5" stopColor="#F7C032" /><stop offset="1" stopColor="#FFD45A" /></linearGradient></defs>
        <circle cx="104" cy="104" r={MARK_R} stroke="rgba(255,255,255,.07)" strokeWidth="2.5" />
        <g ref={glow} className="lmk-g" strokeDasharray={MARK_C} strokeDashoffset={MARK_C} strokeLinecap="round" stroke="#F7C032">
          <circle cx="104" cy="104" r={MARK_R} strokeWidth="16" opacity=".07" /><circle cx="104" cy="104" r={MARK_R} strokeWidth="10" opacity=".14" /><circle cx="104" cy="104" r={MARK_R} strokeWidth="6" opacity=".28" />
        </g>
        <circle ref={ring} {...c} stroke="url(#lmkG)" strokeWidth="2.5" />
      </svg>
      <img src="/assets/se-logo-320.webp" alt="Sam Electronics" width={160} height={160} />
    </div>
  );
}
