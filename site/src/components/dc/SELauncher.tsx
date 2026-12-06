// Converted from design/project/SE Launcher.dc.html (12 Oct 2026); maintained by hand since.
'use client';
import React from 'react';
import { type Vals, createDC, cssToObj, cx, s, t } from '@/dc/runtime';
import Logic from './SELauncher.logic.js';
import SESamsoom from './SESamsoom';
import LauncherNudge from './LauncherNudge';

function render(v: Vals) {
  return (
    <>
      <div ref={v.rootRef} style={{ position: 'fixed', insetInlineEnd: '24px', bottom: '24px', zIndex: '70' }} /* R6 Part C6: bottom-left in Arabic */>
        {'\n  '}
        <LauncherNudge />
        <span className="ln-hold" aria-hidden="true" />
        <button
          data-tour="samsoom"
          onClick={v.click}
          onMouseEnter={v.poke}
          aria-label="Ask Samsoom"
          style={cssToObj(
            `position:relative;display:block;height:56px;width:${s(v.w)}px;padding:0;border:none;border-radius:28px;background:linear-gradient(180deg,#3D3E3F,#26282B);box-shadow:inset 0 1px 0 rgba(255,255,255,.18),0 0 0 1.5px #F7C032,0 12px 30px rgba(26,27,29,.35);cursor:pointer;transition:width .3s cubic-bezier(.2,.8,.2,1),transform .25s cubic-bezier(.2,.8,.2,1)`,
          )}
          className={cx(undefined, 'scp-b08bac3b')}
        >
          {'\n    '}
          <span
            style={{
              position: 'absolute',
              left: '3px',
              top: '3px',
              width: '50px',
              height: '50px',
              borderRadius: '50%',
              background: 'radial-gradient(circle at 40% 30%,#F7C032,#F7C032 65%,#E0A61E)',
              overflow: 'hidden',
            }}
          >
            {'\n      '}
            <span data-sam-talk="" style={{ position: 'absolute', left: '6px', top: '2px', width: '38px', height: '48px' }}>
              <SESamsoom mood={v.mood} still={v.still} lookX={v.lx} lookY={v.ly} size={38} />
            </span>
            {'\n    '}
          </span>
          {'\n    '}
          <span
            style={cssToObj(
              `position:absolute;left:60px;right:18px;top:0;height:56px;display:flex;align-items:center;justify-content:${s(v.jc)};overflow:hidden;opacity:${s(v.txtO)};transition:opacity .25s;-webkit-mask-image:${s(v.mask)};mask-image:${s(v.mask)}`,
            )}
          >
            {'\n      '}
            <span
              key={v.mi}
              ref={v.txtRef}
              style={cssToObj(
                `display:inline-block;flex:none;font-family:'Space Grotesk',sans-serif;font-weight:600;font-size:15px;color:#FFFFFF;white-space:nowrap;padding:0 ${s(v.padR)}px 0 ${s(v.padL)}px;--tx:${s(v.tx)}px;animation:${s(v.tick)}`,
              )}
            >
              {t(v.msg)}
            </span>
            {'\n    '}
          </span>
          {'\n  '}
        </button>
        {'\n  '}
        <span className="se-led se-launcher-led" aria-hidden="true" />
        <span className="se-nb" aria-hidden="true">
          <svg viewBox="0 0 24 24" width="14" height="14" fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round">
            <path className="n1" d="M8.6 15.6a5 5 0 0 1 6.8 0" /><path className="n2" d="M5.4 12.2a9.6 9.6 0 0 1 13.2 0" /><path className="n3" d="M2.4 8.8a14 14 0 0 1 19.2 0" />
            <circle className="n0" cx="12" cy="19.2" r="1.3" fill="currentColor" stroke="none" /><path className="nx" d="M4 4l16 16" />
          </svg>
        </span>
      </div>
    </>
  );
}

const SELauncher = createDC('SE Launcher', Logic, render);
export default SELauncher;
