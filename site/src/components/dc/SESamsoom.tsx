// Converted from design/project/SE Samsoom.dc.html (12 Oct 2026); maintained by hand since.
'use client';
import React from 'react';
import { type Vals, createDC, cssToObj, s } from '@/dc/runtime';
import Logic from './SESamsoom.logic.js';
import SEPart from './SEPart';

function render(v: Vals) {
  return (
    <>
      <div style={cssToObj(`position:relative;width:${s(v.W)}px;height:${s(v.H)}px`)}>
        {'\n  '}
        <div style={cssToObj(`position:absolute;left:0;top:0;width:200px;height:250px;transform:scale(${s(v.k)});transform-origin:0 0`)}>
          {'\n    '}
          <span
            style={{
              position: 'absolute',
              left: '58px',
              top: '228px',
              width: '84px',
              height: '12px',
              borderRadius: '50%',
              background: 'radial-gradient(closest-side,rgba(0,0,0,.35),rgba(0,0,0,0))',
            }}
          ></span>
          {'\n    '}
          <div style={cssToObj(`position:absolute;inset:0;animation:${s(v.bodyAnim)}`)}>
            {'\n      '}
            <div
              style={cssToObj(
                `position:absolute;inset:0;transform:rotate(${s(v.tilt)}deg);transform-origin:50% 90%;transition:transform .6s cubic-bezier(.2,.8,.2,1)`,
              )}
            >
              {'\n        '}
              <span
                style={{
                  position: 'absolute',
                  left: '99px',
                  top: '15px',
                  width: '2px',
                  height: '17px',
                  borderRadius: '1px',
                  background: 'linear-gradient(90deg,#5E6064,#C9CCD0,#5E6064)',
                }}
              ></span>
              {'\n        '}
              {/* owner (18 Nov): "his light circle on top, the way it was, just better-looking": a glowing glass orb with a bright
                   core, a soft inner gradient, a crisp highlight, a thin metal collar on the antenna and a warm halo that breathes */}
              <span aria-hidden="true" style={cssToObj(`position:absolute;left:82px;top:-12px;width:36px;height:36px;border-radius:50%;background:radial-gradient(closest-side,rgba(255,214,102,.55),rgba(247,192,50,.2) 55%,rgba(247,192,50,0));animation:${s(v.antAnim)}`)} />
              <span aria-hidden="true" style={{ position: 'absolute', left: '92.5px', top: '-1px', width: '15px', height: '15px', borderRadius: '50%', background: 'radial-gradient(circle at 34% 30%,#FFFFFF 0%,#FFF4D1 18%,#FFD566 42%,#F7C032 68%,#C98F12 100%)', boxShadow: '0 0 12px 3px rgba(247,192,50,.75), inset 0 -2px 3px rgba(150,95,0,.45), inset 0 1px 1px rgba(255,255,255,.8)', zIndex: 2 }}>
                <span style={{ position: 'absolute', left: '3px', top: '2.5px', width: '5px', height: '3px', borderRadius: '50%', background: 'rgba(255,255,255,.9)', transform: 'rotate(-30deg)' }} />
              </span>
              <span aria-hidden="true" style={{ position: 'absolute', left: '96.5px', top: '13px', width: '7px', height: '3px', borderRadius: '1.5px', background: 'linear-gradient(90deg,#6E7278,#E3E5E8 50%,#55585D)', zIndex: 1 }} />
              {'\n        '}
              <div
                style={cssToObj(
                  `position:absolute;left:${s(v.armLx)}px;top:136px;width:20px;height:60px;transform-origin:16px 4px;--a:${s(v.armLa)}deg;transform:rotate(${s(v.armLa)}deg);animation:${s(v.armLanim)};transition:transform .6s cubic-bezier(.2,.8,.2,1);z-index:${s(v.armZ)}${v.chin ? ';visibility:hidden' : ''}`, /* owner R18 #38: with a hand at the chin, that IS the left hand (no third hand) */
                )}
              >
                {'\n          '}
                <svg
                  viewBox="0 0 20 60"
                  width="20"
                  height="60"
                  style={{ position: 'absolute', inset: '0', overflow: 'visible' }}
                  fill="none"
                  strokeLinecap="round"
                >
                  <path d="M16 4 C 4 18, 20 30, 8 48" stroke="#1A1C1F" strokeWidth="5.6" />
                  <path d="M16 4 C 4 18, 20 30, 8 48" stroke="#3A3D42" strokeWidth="4.1" />
                  <path d="M16 4 C 4 18, 20 30, 8 48" stroke="rgba(255,255,255,.26)" strokeWidth="1.1" transform="translate(-1.1 -0.6)" />
                </svg>
                {'\n          '}
                <svg
                  aria-hidden="true"
                  viewBox="0 0 24 26"
                  width="19"
                  height="20.6"
                  style={{ position: 'absolute', left: '-0.7px', top: '46.2px', overflow: 'visible', transform: 'rotate(33.7deg) scaleX(-1)', transformOrigin: '9.5px 0', /* owner (18 Nov): each hand is the mirror of the other, both thumbs pointing outward */ /* owner (15 Nov): the connector sits ON the cable end, along its direction */ filter: 'drop-shadow(0 1.5px 1.5px rgba(0,0,0,.35))' }}
                >
                  
                  <defs>
                    <linearGradient id="samHandF" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stopColor="#FFFFFF" /><stop offset=".55" stopColor="#F1F2F4" /><stop offset="1" stopColor="#C9CDD2" /></linearGradient>
                    <linearGradient id="samHandL" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stopColor="#F4F5F6" /><stop offset=".5" stopColor="#C3C7CC" /><stop offset="1" stopColor="#7E838A" /></linearGradient>
                  </defs>
                  <CuteHand point={false} />
                </svg>
                {'\n          '}
                {v.tool ? (
                  <>
                    <span
                      style={{
                        position: 'absolute',
                        left: '-2px',
                        top: '52px',
                        width: '4px',
                        height: '30px',
                        borderRadius: '1px',
                        background: 'linear-gradient(90deg,#8C9096,#F4F5F6,#8C9096)',
                        transform: 'rotate(30deg)',
                        transformOrigin: '50% 0',
                      }}
                    >
                      <span
                        style={{
                          position: 'absolute',
                          left: '-3px',
                          top: '-12px',
                          width: '10px',
                          height: '14px',
                          borderRadius: '3px',
                          background: '#F7C032',
                        }}
                      ></span>
                    </span>
                  </>
                ) : null}
                {'\n        '}
              </div>
              {'\n        '}
              <div
                style={cssToObj(
                  `position:absolute;left:${s(v.armRx)}px;top:136px;width:20px;height:60px;transform-origin:4px 4px;--a:${s(v.armRa)}deg;transform:rotate(${s(v.armRa)}deg);animation:${s(v.armRanim)};transition:transform .6s cubic-bezier(.2,.8,.2,1);z-index:${s(v.armZ)}`,
                )}
              >
                {'\n          '}
                <svg
                  viewBox="0 0 20 60"
                  width="20"
                  height="60"
                  style={{ position: 'absolute', inset: '0', overflow: 'visible' }}
                  fill="none"
                  strokeLinecap="round"
                >
                  <path d="M4 4 C 16 18, 0 30, 12 48" stroke="#1A1C1F" strokeWidth="5.6" />
                  <path d="M4 4 C 16 18, 0 30, 12 48" stroke="#3A3D42" strokeWidth="4.1" />
                  <path d="M4 4 C 16 18, 0 30, 12 48" stroke="rgba(255,255,255,.26)" strokeWidth="1.1" transform="translate(-1.1 -0.6)" />
                </svg>
                {'\n          '}
                <svg
                  aria-hidden="true"
                  viewBox="0 0 24 26"
                  width="19"
                  height="20.6"
                  style={{ position: 'absolute', left: '1.7px', top: '46.2px', overflow: 'visible', transform: 'rotate(-33.7deg)', transformOrigin: '9.5px 0', filter: 'drop-shadow(0 1.5px 1.5px rgba(0,0,0,.35))' }}
                >
                  
                  <defs>
                    <linearGradient id="samHandF" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stopColor="#FFFFFF" /><stop offset=".55" stopColor="#F1F2F4" /><stop offset="1" stopColor="#C9CDD2" /></linearGradient>
                    <linearGradient id="samHandR" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stopColor="#F4F5F6" /><stop offset=".5" stopColor="#C3C7CC" /><stop offset="1" stopColor="#7E838A" /></linearGradient>
                  </defs>
                  <g transform="translate(24 0) scale(-1 1)"><CuteHand point={!!v.point} /></g>
                </svg>
                {'\n          '}
                {v.hanky ? (
                  <>
                    <svg
                      width="30"
                      height="26"
                      viewBox="0 0 30 26"
                      style={{
                        position: 'absolute',
                        left: '8px',
                        top: '46px',
                        transformOrigin: '2px 2px',
                        animation: 'smHanky .45s cubic-bezier(.45,0,.55,1) infinite',
                        overflow: 'visible',
                      }}
                    >
                      <path
                        d="M2 2 C 10 0, 20 4, 28 2 C 26 10, 28 18, 24 24 C 16 20, 8 22, 2 18 C 4 12, 0 8, 2 2 Z"
                        fill="#F7C032"
                        stroke="#F7C032"
                        strokeWidth="1"
                      ></path>
                      <path
                        d="M6 6 C 12 6, 18 8, 22 7 M5 12 C 11 12, 17 14, 23 13"
                        stroke="#FFF1B8"
                        strokeWidth="1"
                        fill="none"
                        opacity=".8"
                      ></path>
                    </svg>
                  </>
                ) : null}
                {'\n          '}
                {v.thumb ? (
                  <>
                    <span
                      style={{
                        position: 'absolute',
                        left: '14px',
                        top: '38px',
                        width: '6px',
                        height: '12px',
                        borderRadius: '3px',
                        background: '#3D3E3F',
                        transform: 'rotate(-20deg)',
                      }}
                    ></span>
                  </>
                ) : null}
                {'\n          '}
                {v.mag ? (
                  <>
                    <span
                      style={{
                        position: 'absolute',
                        left: '-8px',
                        top: '30px',
                        width: '30px',
                        height: '30px',
                        transform: 'rotate(-30deg)',
                      }}
                    >
                      <span
                        style={{
                          position: 'absolute',
                          left: '0',
                          top: '0',
                          width: '22px',
                          height: '22px',
                          borderRadius: '50%',
                          boxShadow: 'inset 0 0 0 3px #C9CCD0,0 2px 4px rgba(0,0,0,.4)',
                          background: 'radial-gradient(circle at 35% 30%,rgba(255,255,255,.7),rgba(180,210,240,.25))',
                        }}
                      ></span>
                      <span
                        style={{
                          position: 'absolute',
                          left: '18px',
                          top: '18px',
                          width: '5px',
                          height: '14px',
                          borderRadius: '2px',
                          background: '#26282B',
                          transform: 'rotate(-45deg)',
                          transformOrigin: '50% 0',
                        }}
                      ></span>
                    </span>
                  </>
                ) : null}
                {'\n          '}
                {v.hasItem ? (
                  <span style={cssToObj(`position:absolute;left:12px;top:52px;width:0;height:0;transform:rotate(${s(v.itemRot)}deg)`)}>
                    <SamsoomItem v={v} />
                  </span>
                ) : null}
                {v.hasHold ? (
                  <>
                    <span style={cssToObj(`position:absolute;left:-14px;top:42px;transform:rotate(${s(v.holdRot)}deg)`)}>
                      <SEPart kind={v.hold} size={48} />
                    </span>
                  </>
                ) : null}
                {'\n        '}
              </div>
              {'\n        '}
              <div
                style={{
                  position: 'absolute',
                  left: '52px',
                  top: '30px',
                  width: '96px',
                  height: '184px',
                  borderRadius: '24px',
                  background: 'radial-gradient(120% 60% at 30% 0%,#6A6E75 0%,rgba(106,110,117,0) 55%),linear-gradient(160deg,#4A4D53 0%,#2E3034 40%,#222427 75%,#33363B 100%)', /* owner (15 Nov): a cute, soft, glossy graphite shell, not a serious phone */ /* owner (15 Nov): a real titanium band with light on both edges */
                  boxShadow: '0 22px 30px -6px rgba(0,0,0,.42),0 6px 10px rgba(0,0,0,.22),inset 0 2px 1px rgba(255,255,255,.32),inset 0 -4px 7px rgba(0,0,0,.55),inset 4px 0 6px rgba(255,255,255,.08),inset -5px 0 8px rgba(0,0,0,.45)', /* owner (18 Nov): slightly 3D: a darker right side for thickness, a rim of light, a real cast shadow */
                }}
              >
                {'\n          '}
                <span
                  style={{
                    position: 'absolute',
                    right: '-2px',
                    top: '52px',
                    width: '2.6px',
                    height: '26px',
                    borderRadius: '2px',
                    background: 'linear-gradient(90deg,#2A2C30 0%,#4E5258 40%,#1C1E21 100%)', boxShadow: '1.5px 1px 2px rgba(0,0,0,.55), inset 0 1px 0 rgba(255,255,255,.35), inset 0 -1px 0 rgba(0,0,0,.6)',
                  }}
                ></span>
                {'\n          '}
                <span
                  style={{
                    position: 'absolute',
                    left: '-2px',
                    top: '44px',
                    width: '2.6px',
                    height: '14px',
                    borderRadius: '2px',
                    background: 'linear-gradient(90deg,#1C1E21 0%,#4E5258 60%,#2A2C30 100%)', boxShadow: '-1.5px 1px 2px rgba(0,0,0,.55), inset 0 1px 0 rgba(255,255,255,.35), inset 0 -1px 0 rgba(0,0,0,.6)',
                  }}
                ></span>
                <span
                  style={{
                    position: 'absolute',
                    left: '-2px',
                    top: '64px',
                    width: '2.6px',
                    height: '22px',
                    borderRadius: '2px',
                    background: 'linear-gradient(90deg,#1C1E21 0%,#4E5258 60%,#2A2C30 100%)', boxShadow: '-1.5px 1px 2px rgba(0,0,0,.55), inset 0 1px 0 rgba(255,255,255,.35), inset 0 -1px 0 rgba(0,0,0,.6)',
                  }}
                ></span>
                {'\n          '}
                
                {/* owner (18 Nov): "his arms come out as cables, a little broken damage on the sides as if they're real":
                    a cracked opening in the frame on each side, a rubber grommet, chipped edges and a few copper strands */}
                <svg aria-hidden="true" width="22" height="30" viewBox="0 0 22 30" style={{ position: 'absolute', left: '-11px', top: '95px', overflow: 'visible', zIndex: 6, pointerEvents: 'none' }}>
                  <defs><radialGradient id={"samHoleG"} cx=".45" cy=".45" r=".6"><stop offset="0" stopColor="#000" /><stop offset=".7" stopColor="#0B0C0D" /><stop offset="1" stopColor="#2A2C30" /></radialGradient></defs>
                  <path d="M11.4 6.2c2.3.2 4.4 1.6 5 3.8.3 1 .9 1.6 1.6 2 .1 1.6-.6 3.1-1.8 4-.9.7-1.4 1.6-1.7 2.6-1.4.8-3.1.9-4.4.2z" fill="url(#samHoleG)" />
                  <path d="M16.4 9.2l2.6-1.8 1.4.2M17.6 13.4l3.4.6M15.8 17.8l2 2.4" fill="none" stroke="rgba(255,255,255,.34)" strokeWidth=".35" strokeLinecap="round" />
                  <path d="M11.4 6.2c2.3.2 4.4 1.6 5 3.8" fill="none" stroke="rgba(255,255,255,.28)" strokeWidth=".5" strokeLinecap="round" />
                </svg>
                <svg aria-hidden="true" width="22" height="30" viewBox="0 0 22 30" style={{ position: 'absolute', right: '-11px', top: '95px', overflow: 'visible', zIndex: 6, pointerEvents: 'none', transform: 'scaleX(-1)' }}>
                  <defs><radialGradient id={"samHoleG"} cx=".45" cy=".45" r=".6"><stop offset="0" stopColor="#000" /><stop offset=".7" stopColor="#0B0C0D" /><stop offset="1" stopColor="#2A2C30" /></radialGradient></defs>
                  <path d="M11.4 6.2c2.3.2 4.4 1.6 5 3.8.3 1 .9 1.6 1.6 2 .1 1.6-.6 3.1-1.8 4-.9.7-1.4 1.6-1.7 2.6-1.4.8-3.1.9-4.4.2z" fill="url(#samHoleG)" />
                  <path d="M16.4 9.2l2.6-1.8 1.4.2M17.6 13.4l3.4.6M15.8 17.8l2 2.4" fill="none" stroke="rgba(255,255,255,.34)" strokeWidth=".35" strokeLinecap="round" />
                  <path d="M11.4 6.2c2.3.2 4.4 1.6 5 3.8" fill="none" stroke="rgba(255,255,255,.28)" strokeWidth=".5" strokeLinecap="round" />
                </svg>
                <div style={{ position: 'absolute', inset: '3px', borderRadius: '23px', background: '#050506', overflow: 'hidden', boxShadow: 'inset 0 1px 2px rgba(0,0,0,.8)' }}>
                  {'\n            '}
                  <div
                    style={{
                      position: 'absolute',
                      inset: '2.5px',
                      borderRadius: '21.5px',
                      background: 'radial-gradient(110% 80% at 40% 25%,#FFF1B8 0%,#F7C032 35%,#F7C032 75%,#E0A61E 100%)',
                      overflow: 'hidden',
                    }}
                  >
                    {'\n              '}
                    <span
                      style={{
                        position: 'absolute',
                        left: '50%',
                        top: '6px',
                        width: '26px',
                        height: '8px',
                        marginLeft: '-13px',
                        borderRadius: '4px',
                        background: '#000000',
                        boxShadow: 'inset 0 0 0 .5px rgba(255,255,255,.12)',
                      }}
                    ></span>
                    {/* owner (15 Nov, "more realistic"): real cover glass over the display: a soft diagonal reflection and a crisp edge */}
                    <span aria-hidden="true" style={{ position: 'absolute', inset: 0, zIndex: 5, pointerEvents: 'none', borderRadius: 'inherit', background: 'linear-gradient(128deg,rgba(255,255,255,.34) 0%,rgba(255,255,255,.1) 22%,rgba(255,255,255,0) 23%,rgba(255,255,255,0) 64%,rgba(255,255,255,.07) 65%,rgba(255,255,255,0) 78%)', boxShadow: 'inset 0 0 0 1px rgba(255,255,255,.22),inset 0 0 0 2.5px rgba(0,0,0,.18),inset 0 -10px 18px rgba(160,100,0,.18)' }} />
                    {'\n              '}
                    <div
                      style={cssToObj(
                        `position:absolute;left:0;right:0;top:46px;height:44px;transform:translate(${s(v.eyeX)}px,${s(v.eyeY)}px);transition:transform .5s cubic-bezier(.2,.8,.2,1)`,
                      )}
                    >
                      {'\n                '}
                      <div style={cssToObj(`position:absolute;inset:0;animation:${s(v.lookAnim)}`)}>
                        {'\n                  '}
                        {v.eCaps ? (
                          <>
                            {'\n                    '}
                            <span
                              style={cssToObj(
                                `position:absolute;left:16px;top:${s(v.eTopL)}px;width:20px;height:${s(v.eHL)}px;border-radius:11px;background:radial-gradient(circle at 40% 30%,#4A4D52,#26282B 55%,#141516);box-shadow:0 2px 3px rgba(110,72,0,.35);transform-origin:50% 50%;animation:${s(v.blinkAnim)};transition:height .35s cubic-bezier(.2,.8,.2,1),top .35s`,
                              )}
                            >
                              <span
                                style={{
                                  position: 'absolute',
                                  left: '4px',
                                  top: '4px',
                                  width: '6px',
                                  height: '6px',
                                  borderRadius: '50%',
                                  background: '#FFFFFF',
                                  opacity: '.9',
                                }}
                              ></span>
                            </span>
                            {'\n                    '}
                            <span
                              style={cssToObj(
                                `position:absolute;right:16px;top:${s(v.eTopR)}px;width:20px;height:${s(v.eHR)}px;border-radius:11px;background:radial-gradient(circle at 40% 30%,#4A4D52,#26282B 55%,#141516);box-shadow:0 2px 3px rgba(110,72,0,.35);transform-origin:50% 50%;animation:${s(v.blinkAnim)};transition:height .35s cubic-bezier(.2,.8,.2,1),top .35s`,
                              )}
                            >
                              <span
                                style={{
                                  position: 'absolute',
                                  left: '4px',
                                  top: '4px',
                                  width: '6px',
                                  height: '6px',
                                  borderRadius: '50%',
                                  background: '#FFFFFF',
                                  opacity: '.9',
                                }}
                              ></span>
                            </span>
                            {'\n                  '}
                          </>
                        ) : null}
                        {'\n                  '}
                        {v.eArc ? (
                          <>
                            {'\n                    '}
                            <span
                              style={{
                                position: 'absolute',
                                left: '14px',
                                top: '12px',
                                width: '24px',
                                height: '14px',
                                boxSizing: 'border-box',
                                border: '3.9px solid #26282B',
                                borderBottom: 'none',
                                borderRadius: '14px 14px 0 0',
                              }}
                            ></span>
                            {'\n                    '}
                            <span
                              style={cssToObj(
                                `position:absolute;right:14px;top:12px;width:24px;height:14px;box-sizing:border-box;border:4.4px solid #26282B;border-bottom:none;border-radius:14px 14px 0 0;;opacity:${s(v.rArcO)}`,
                              )}
                            ></span>
                            {'\n                    '}
                            {v.winkR ? (
                              <>
                                <span
                                  style={{
                                    position: 'absolute',
                                    right: '16px',
                                    top: '4px',
                                    width: '20px',
                                    height: '28px',
                                    borderRadius: '11px',
                                    background: 'radial-gradient(circle at 40% 30%,#4A4D52,#26282B 55%,#141516)',
                                    boxShadow: '0 2px 3px rgba(110,72,0,.35)',
                                  }}
                                ></span>
                              </>
                            ) : null}
                            {'\n                  '}
                          </>
                        ) : null}
                        {'\n                  '}
                        {v.eRound ? (
                          <>
                            {'\n                    '}
                            <span
                              style={{
                                position: 'absolute',
                                left: '12px',
                                top: '4px',
                                width: '28px',
                                height: '28px',
                                borderRadius: '50%',
                                background: 'radial-gradient(circle at 40% 30%,#4A4D52,#26282B 55%,#141516)',
                                boxShadow: '0 2px 4px rgba(110,72,0,.35)',
                              }}
                            >
                              <span
                                style={{
                                  position: 'absolute',
                                  left: '6px',
                                  top: '5px',
                                  width: '8px',
                                  height: '8px',
                                  borderRadius: '50%',
                                  background: '#FFFFFF',
                                }}
                              ></span>
                            </span>
                            {'\n                    '}
                            <span
                              style={{
                                position: 'absolute',
                                right: '12px',
                                top: '4px',
                                width: '28px',
                                height: '28px',
                                borderRadius: '50%',
                                background: 'radial-gradient(circle at 40% 30%,#4A4D52,#26282B 55%,#141516)',
                                boxShadow: '0 2px 4px rgba(110,72,0,.35)',
                              }}
                            >
                              <span
                                style={{
                                  position: 'absolute',
                                  left: '6px',
                                  top: '5px',
                                  width: '8px',
                                  height: '8px',
                                  borderRadius: '50%',
                                  background: '#FFFFFF',
                                }}
                              ></span>
                            </span>
                            {'\n                  '}
                          </>
                        ) : null}
                        {'\n                  '}
                        {v.eLine ? (
                          <>
                            {'\n                    '}
                            <span
                              style={{
                                position: 'absolute',
                                left: '14px',
                                top: '18px',
                                width: '24px',
                                height: '12px',
                                boxSizing: 'border-box',
                                border: '3.1px solid #26282B',
                                borderTop: 'none',
                                borderRadius: '0 0 12px 12px',
                                opacity: '.85',
                              }}
                            ></span>
                            {'\n                    '}
                            <span
                              style={{
                                position: 'absolute',
                                right: '14px',
                                top: '18px',
                                width: '24px',
                                height: '12px',
                                boxSizing: 'border-box',
                                border: '3.1px solid #26282B',
                                borderTop: 'none',
                                borderRadius: '0 0 12px 12px',
                                opacity: '.85',
                              }}
                            ></span>
                            {'\n                  '}
                          </>
                        ) : null}
                        {'\n                '}
                      </div>
                      {'\n              '}
                    </div>
                    {'\n              '}
                    {/* owner (15 Nov): always a little blush, cute */}
                    <span aria-hidden="true" style={{ position: 'absolute', left: '11px', top: '93px', width: '16px', height: '8px', borderRadius: '50%', background: 'rgba(255,110,120,.42)', filter: 'blur(2px)', zIndex: 2 }} />
                    <span aria-hidden="true" style={{ position: 'absolute', right: '11px', top: '93px', width: '16px', height: '8px', borderRadius: '50%', background: 'rgba(255,110,120,.42)', filter: 'blur(2px)', zIndex: 2 }} />
                    {v.kissH ? (<><span aria-hidden="true" style={{ position: 'absolute', left: '6px', top: '88px', width: '24px', height: '12px', borderRadius: '50%', background: 'rgba(255,92,104,.6)', filter: 'blur(2.5px)', zIndex: 2, animation: 'smKissBlush 2.8s ease-in-out infinite' }} /><span aria-hidden="true" style={{ position: 'absolute', right: '6px', top: '88px', width: '24px', height: '12px', borderRadius: '50%', background: 'rgba(255,92,104,.6)', filter: 'blur(2.5px)', zIndex: 2, animation: 'smKissBlush 2.8s ease-in-out infinite' }} /></>) : null}
                    {v.blush ? (
                      <>
                        <span
                          style={{
                            position: 'absolute',
                            left: '10px',
                            top: '92px',
                            width: '14px',
                            height: '7px',
                            borderRadius: '50%',
                            background: 'rgba(255,120,110,.55)',
                            filter: 'blur(1px)',
                          }}
                        ></span>
                        <span
                          style={{
                            position: 'absolute',
                            right: '10px',
                            top: '92px',
                            width: '14px',
                            height: '7px',
                            borderRadius: '50%',
                            background: 'rgba(255,120,110,.55)',
                            filter: 'blur(1px)',
                          }}
                        ></span>
                      </>
                    ) : null}
                    {'\n              '}
                    <div data-sm-mouth=""
                      style={{
                        position: 'absolute',
                        left: '0',
                        right: '0',
                        top: '102px',
                        height: '20px',
                        display: 'flex',
                        justifyContent: 'center',
                      }}
                    >
                      {v.tongue ? (
                        // R18 (owner: "his tongue is awfully placed, it's not sticking out of his mouth at all"): an open
                        // grin with a dark inside, and the tongue coming out of it over the lower lip, to one side
                        <svg className="sm-mouthT" aria-hidden="true" width="30" height="26" viewBox="0 0 30 26" style={{ overflow: 'visible', marginTop: '-2px' }}>
                          <path d="M3 4Q15 8 27 4Q25.5 15.5 15 15.5Q4.5 15.5 3 4Z" fill="#4A2A24" stroke="#26282B" strokeWidth="2.6" strokeLinejoin="round" />
                          <g className="sm-tongueG">
                            <path d="M14 10C13.5 17 15 23 19.5 23S25.5 17 24.5 9.5Z" fill="#E9606F" />
                            <path d="M14 10C13.5 17 15 23 19.5 23S25.5 17 24.5 9.5" fill="none" stroke="#26282B" strokeWidth="2.4" strokeLinecap="round" />
                            <path d="M19.3 13.5v5" stroke="#B83A4C" strokeWidth="1.3" strokeLinecap="round" />
                            <path d="M16.2 14q.6-2 2-2.4" stroke="#FFFFFF" strokeWidth="1.2" strokeLinecap="round" opacity=".55" fill="none" />
                          </g>
                        </svg>
                      ) : null}
                      {'\n                '}
                      {v.mSmile && !v.tongue ? (
                        <>
                          <span
                            style={cssToObj(
                              `width:${s(v.mW)}px;height:${s(v.mHh)}px;box-sizing:border-box;border:3.1px solid #26282B;border-top:none;border-radius:0 0 16px 16px;;transition:width .35s,height .35s`,
                            )}
                          ></span>
                        </>
                      ) : null}
                      {'\n                '}
                      {v.mO ? (
                        <>
                          <span
                            style={
                              v.yawnO
                                ? { width: '16px', height: '20px', boxSizing: 'border-box', border: '2.65px solid #26282B', borderRadius: '50%', background: '#5A2E1E', animation: 'smYawn 3s ease-in-out 1 both' }
                                : v.kissH ? { width: '11px', height: '11px', boxSizing: 'border-box', border: '2.65px solid #26282B', borderRadius: '50%', background: '#E9707A', marginTop: '2px', animation: 'smPucker 2.8s ease-in-out infinite' } : { width: '10px', height: '12px', boxSizing: 'border-box', border: '2.65px solid #26282B', borderRadius: '50%' }
                            }
                          ></span>
                        </>
                      ) : null}
                      {'\n                '}
                      {v.flat ? <span style={{ width: '16px', height: '3.5px', borderRadius: '2px', background: '#26282B', marginTop: '6px' }} /> : null}
                      {v.whistle ? (
                        <svg aria-hidden="true" width="34" height="20" viewBox="0 0 34 20" style={{ marginTop: '-1px', overflow: 'visible' }}>
                          <defs><linearGradient id="samWh" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#F4F5F6" /><stop offset=".55" stopColor="#B9BDC2" /><stop offset="1" stopColor="#7C8086" /></linearGradient></defs>
                          <path d="M4 5h12v5H4z" fill="url(#samWh)" stroke="#55585D" strokeWidth=".8" />
                          <circle cx="21" cy="11" r="7" fill="url(#samWh)" stroke="#55585D" strokeWidth=".8" />
                          <circle cx="21" cy="11" r="2.4" fill="#55585D" />
                          <path d="M29 4l3-2M30 9h4M29 14l3 2" stroke="#26282B" strokeWidth="1.6" strokeLinecap="round" style={{ animation: 'smToot .5s ease-in-out infinite alternate' }} />
                        </svg>
                      ) : null}
                      {v.mWavy ? (
                        <>
                          <svg width="26" height="10" viewBox="0 0 26 10" fill="none">
                            <path d="M2 6 Q 7 1, 13 6 T 24 5" stroke="#26282B" strokeWidth="3" strokeLinecap="round"></path>
                          </svg>
                        </>
                      ) : null}
                      {'\n                '}
                      {v.mDots ? (
                        <>
                          <span style={{ display: 'flex', gap: '4px', paddingTop: '4px' }}>
                            <span
                              style={{
                                width: '5px',
                                height: '5px',
                                borderRadius: '50%',
                                background: '#26282B',
                                animation: 'smDots .9s infinite',
                              }}
                            ></span>
                            <span
                              style={{
                                width: '5px',
                                height: '5px',
                                borderRadius: '50%',
                                background: '#26282B',
                                animation: 'smDots .9s .15s infinite',
                              }}
                            ></span>
                            <span
                              style={{
                                width: '5px',
                                height: '5px',
                                borderRadius: '50%',
                                background: '#26282B',
                                animation: 'smDots .9s .3s infinite',
                              }}
                            ></span>
                          </span>
                        </>
                      ) : null}
                      {'\n              '}
                    </div>
                    {'\n              '}
                    <span
                      style={{
                        position: 'absolute',
                        left: '50%',
                        bottom: '8px',
                        width: '30px',
                        height: '3px',
                        marginLeft: '-15px',
                        borderRadius: '2px',
                        background: 'rgba(38,40,43,.3)',
                      }}
                    ></span>
                    {'\n              '}
                    <span
                      style={{
                        position: 'absolute',
                        top: '-10%',
                        bottom: '-10%',
                        left: '0',
                        width: '40%',
                        background: 'linear-gradient(90deg,rgba(255,255,255,0),rgba(255,255,255,.14),rgba(255,255,255,0))',
                        animation: 'smShine 6s ease-in-out infinite',
                      }}
                    ></span>
                    {'\n              '}
                    <span
                      style={{
                        position: 'absolute',
                        inset: '0',
                        background: 'linear-gradient(125deg,rgba(255,255,255,.18) 0%,rgba(255,255,255,.04) 28%,rgba(255,255,255,0) 29%)',
                      }}
                    ></span>
                    {'\n            '}
                  </div>
                  {'\n          '}
                </div>
                {'\n        '}
              </div>
              {'\n        '}
              {v.chin ? (
                <svg width="200" height="250" viewBox="0 0 200 250" style={{ position: 'absolute', left: 0, top: 0, overflow: 'visible', transformOrigin: '52px 140px', animation: v.chinAnim }} fill="none" strokeLinecap="round" aria-hidden="true">
                  <path d="M52 140 C 44 176, 78 178, 88 156" stroke="#2B2D31" strokeWidth="6.5" />
                  <path d="M52 140 C 44 176, 78 178, 88 156" stroke="rgba(255,255,255,.32)" strokeWidth="1.5" transform="translate(-1.1 -0.6)" />
                  <rect x="84" y="144" width="12" height="15" rx="3.5" fill="#F7C032" /><rect x="86" y="152" width="8" height="9" rx="2.5" fill="#D5D8DC" />
                  <defs><radialGradient id="smChinG" cx="35%" cy="30%" r="70%"><stop offset="0" stopColor="#6E7378" /><stop offset=".7" stopColor="#26282B" /></radialGradient></defs>
                </svg>
              ) : null}
              {v.zzz ? (
                <>
                  <span
                    style={{
                      position: 'absolute',
                      left: '150px',
                      top: '30px',
                      fontFamily: "'Space Grotesk',sans-serif",
                      fontWeight: '700',
                      fontSize: '18px',
                      color: '#8C9096',
                      animation: 'smZ 2.6s ease-out infinite',
                    }}
                  >
                    z
                  </span>
                  <span
                    style={{
                      position: 'absolute',
                      left: '156px',
                      top: '22px',
                      fontFamily: "'Space Grotesk',sans-serif",
                      fontWeight: '700',
                      fontSize: '12px',
                      color: '#8C9096',
                      animation: 'smZ 2.6s 1.3s ease-out infinite',
                    }}
                  >
                    z
                  </span>
                </>
              ) : null}
              {'\n        '}
              {v.kissH ? (
                <>
                  {[['smKissHR', 1]].map(([an, d]) => (
                    <svg key={an as string} aria-hidden="true" width="18" height="18" viewBox="0 0 24 24" style={{ position: 'absolute', left: '91px', top: '130px', opacity: 0, zIndex: 6, animation: `${an} 2.8s cubic-bezier(.3,.7,.3,1) 1 both`, filter: 'drop-shadow(0 2px 3px rgba(229,72,77,.35))' }}>
                      <path d="M12 21s-7-4.4-9.5-8.6C.7 9.3 2.4 5 6.3 5c2.2 0 3.6 1.3 4.2 2.4h3C14.1 6.3 15.5 5 17.7 5c3.9 0 5.6 4.3 3.8 7.4C19 16.6 12 21 12 21z" fill="#E5484D" />
                    </svg>
                  ))}
                </>
              ) : null}
              {v.heart ? (
                <>
                  <svg
                    width="22"
                    height="22"
                    viewBox="0 0 24 24"
                    style={{
                      position: 'absolute',
                      left: '146px',
                      top: '70px',
                      opacity: '0',
                      animation: 'smHeart 1.8s .5s ease-out infinite',
                    }}
                  >
                    <path
                      d="M12 21s-7-4.4-9.5-8.6C.7 9.3 2.4 5 6.3 5c2.2 0 3.6 1.3 4.2 2.4h3C14.1 6.3 15.5 5 17.7 5c3.9 0 5.6 4.3 3.8 7.4C19 16.6 12 21 12 21z"
                      fill="#E5484D"
                      stroke="#FFFFFF"
                      strokeWidth="1.6"
                    ></path>
                  </svg>
                  <svg
                    width="14"
                    height="14"
                    viewBox="0 0 24 24"
                    style={{
                      position: 'absolute',
                      left: '156px',
                      top: '92px',
                      opacity: '0',
                      animation: 'smHeart 1.8s 1.1s ease-out infinite',
                    }}
                  >
                    <path
                      d="M12 21s-7-4.4-9.5-8.6C.7 9.3 2.4 5 6.3 5c2.2 0 3.6 1.3 4.2 2.4h3C14.1 6.3 15.5 5 17.7 5c3.9 0 5.6 4.3 3.8 7.4C19 16.6 12 21 12 21z"
                      fill="#E5484D"
                      stroke="#FFFFFF"
                      strokeWidth="1.6"
                    ></path>
                  </svg>
                  <svg
                    width="12"
                    height="12"
                    viewBox="0 0 24 24"
                    style={{
                      position: 'absolute',
                      left: '142px',
                      top: '80px',
                      opacity: '0',
                      animation: 'smHeart 1.8s .8s ease-out infinite',
                    }}
                  >
                    <path
                      d="M12 21s-7-4.4-9.5-8.6C.7 9.3 2.4 5 6.3 5c2.2 0 3.6 1.3 4.2 2.4h3C14.1 6.3 15.5 5 17.7 5c3.9 0 5.6 4.3 3.8 7.4C19 16.6 12 21 12 21z"
                      fill="#E5484D"
                    ></path>
                  </svg>
                <svg
                    width="22"
                    height="22"
                    viewBox="0 0 24 24"
                    style={{
                      position: 'absolute',
                      left: '4px',
                      top: '70px',
                      opacity: '0',
                      animation: 'smHeartL 1.8s .5s ease-out infinite',
                    }}
                  >
                    <path
                      d="M12 21s-7-4.4-9.5-8.6C.7 9.3 2.4 5 6.3 5c2.2 0 3.6 1.3 4.2 2.4h3C14.1 6.3 15.5 5 17.7 5c3.9 0 5.6 4.3 3.8 7.4C19 16.6 12 21 12 21z"
                      fill="#E5484D"
                      stroke="#FFFFFF"
                      strokeWidth="1.6"
                    ></path>
                  </svg>
<svg
                    width="14"
                    height="14"
                    viewBox="0 0 24 24"
                    style={{
                      position: 'absolute',
                      left: '-6px',
                      top: '92px',
                      opacity: '0',
                      animation: 'smHeartL 1.8s 1.1s ease-out infinite',
                    }}
                  >
                    <path
                      d="M12 21s-7-4.4-9.5-8.6C.7 9.3 2.4 5 6.3 5c2.2 0 3.6 1.3 4.2 2.4h3C14.1 6.3 15.5 5 17.7 5c3.9 0 5.6 4.3 3.8 7.4C19 16.6 12 21 12 21z"
                      fill="#E5484D"
                      stroke="#FFFFFF"
                      strokeWidth="1.6"
                    ></path>
                  </svg>
<svg
                    width="12"
                    height="12"
                    viewBox="0 0 24 24"
                    style={{
                      position: 'absolute',
                      left: '8px',
                      top: '80px',
                      opacity: '0',
                      animation: 'smHeartL 1.8s .8s ease-out infinite',
                    }}
                  >
                    <path
                      d="M12 21s-7-4.4-9.5-8.6C.7 9.3 2.4 5 6.3 5c2.2 0 3.6 1.3 4.2 2.4h3C14.1 6.3 15.5 5 17.7 5c3.9 0 5.6 4.3 3.8 7.4C19 16.6 12 21 12 21z"
                      fill="#E5484D"
                    ></path>
                  </svg>
                </>
              ) : null}
              {'\n        '}
              {v.spark ? (
                <>
                  <svg
                    width="18"
                    height="18"
                    viewBox="0 0 24 24"
                    style={{ position: 'absolute', left: '146px', top: '36px', animation: 'smSpark 1.4s ease-in-out infinite' }}
                  >
                    <path d="M12 0 L14 10 L24 12 L14 14 L12 24 L10 14 L0 12 L10 10 Z" fill="#F7C032"></path>
                  </svg>
                  <svg
                    width="12"
                    height="12"
                    viewBox="0 0 24 24"
                    style={{ position: 'absolute', left: '38px', top: '60px', animation: 'smSpark 1.4s .7s ease-in-out infinite' }}
                  >
                    <path d="M12 0 L14 10 L24 12 L14 14 L12 24 L10 14 L0 12 L10 10 Z" fill="#F7C032"></path>
                  </svg>
                </>
              ) : null}
              {'\n        '}
              {v.confetti ? (
                <>
                  {(Array.isArray(v.conf) ? v.conf : []).map((__it: any, __i: number) => {
                    const v2 = { ...v, c: __it, $index: __i };
                    return ((v: Vals) => (
                      <React.Fragment key={__i}>
                        <span
                          style={cssToObj(
                            `position:absolute;left:98px;top:20px;width:6px;height:9px;border-radius:1px;background:${s(v.c?.c)};--cx:${s(v.c?.x)}px;--cy:${s(v.c?.y)}px;animation:smConf 1.4s ${s(v.c?.d)} ease-out infinite`,
                          )}
                        ></span>
                      </React.Fragment>
                    ))(v2);
                  })}
                </>
              ) : null}
              {'\n      '}
            </div>
            {'\n    '}
          </div>
          {'\n  '}
        </div>
      </div>
    </>
  );
}

/** G8 context emotes: the little things Samsoom pulls out (28px, drawn above his right hand). */
function SamsoomItem({ v }: { v: Vals }) {
  const box: React.CSSProperties = { position: 'absolute', left: '-24px', top: '-52px', width: '48px', height: '48px', overflow: 'visible', filter: 'drop-shadow(0 2px 3px rgba(0,0,0,.3))' };
  if (v.isClock)
    return (
      <svg viewBox="0 0 34 34" style={box}>
        <circle cx="17" cy="17" r="15" fill="#FFFFFF" stroke="#26282B" strokeWidth="3" />
        <circle cx="17" cy="17" r="11.5" fill="none" stroke="#F7C032" strokeWidth="1.5" strokeDasharray="1.5 4.5" />
        <path d="M17 17V9" stroke="#26282B" strokeWidth="2.6" strokeLinecap="round" />
        <path d="M17 17h-6" stroke="#26282B" strokeWidth="2.2" strokeLinecap="round" style={{ transformOrigin: '17px 17px', animation: v.itemAnim }} />
        <circle cx="17" cy="17" r="2" fill="#F7C032" />
      </svg>
    );
  if (v.isCheck)
    return (
      <svg viewBox="0 0 34 34" style={box}>
        <rect x="5" y="4" width="24" height="29" rx="3" fill="#FFFFFF" stroke="#26282B" strokeWidth="2.6" />
        <rect x="12" y="1.5" width="10" height="5" rx="1.5" fill="#F7C032" stroke="#26282B" strokeWidth="1.6" />
        {[12, 19, 26].map((y, i) => (
          <g key={y} style={{ opacity: 0, animation: `smCheck .4s ${0.35 + i * 0.45}s cubic-bezier(.2,.8,.2,1) both` }}>
            <path d={`M9 ${y}l2 2 3.5-4`} fill="none" stroke="#2BB673" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" />
            <path d={`M17 ${y}h8`} stroke="#8C9096" strokeWidth="2" strokeLinecap="round" />
          </g>
        ))}
      </svg>
    );
  if (v.isTool) {
    // R18 (owner: "the stuff he gets from his back must be improved"): real bench tools, not one toy screwdriver. Each
    // pull brings out a different one: precision driver, opening pick + spudger, suction cup, tweezers, a fresh battery.
    // It pops out from behind him with an overshoot and a small glint at the tip.
    const k = v.toolKind;
    const metal = (
      <linearGradient id="smMetal" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stopColor="#8E9297" /><stop offset=".45" stopColor="#F2F3F4" /><stop offset="1" stopColor="#7A7E84" /></linearGradient>
    );
    const body =
      k === 'cup' ? (
        <>
          <path d="M11 6a6 6 0 0 1 12 0v6H11z" fill="#3D3E3F" stroke="#26282B" strokeWidth="1.6" />
          <path d="M14 6a3 3 0 0 1 6 0v6h-6z" fill="#F7C032" />
          <rect x="15" y="11" width="4" height="9" fill="url(#smMetal)" stroke="#5E6064" strokeWidth=".7" />
          <path d="M6 31c0-7 5-11 11-11s11 4 11 11z" fill="#E4E8EC" stroke="#5E6064" strokeWidth="1.4" />
          <path d="M9 29c1-4 4-6.5 8-6.5" fill="none" stroke="#FFFFFF" strokeWidth="1.6" strokeLinecap="round" opacity=".9" />
        </>
      ) : k === 'pick' ? (
        <>
          <path d="M20 2l3 2-7 26-3-1z" fill="#3D3E3F" stroke="#26282B" strokeWidth="1.2" strokeLinejoin="round" />
          <path d="M21 4.5l-6.6 24" stroke="#6B6E73" strokeWidth=".8" />
          <path d="M6 14q5-6 12-2-1 9-7 14-6-5-5-12z" fill="#FFFFFF" stroke="#26282B" strokeWidth="1.6" strokeLinejoin="round" />
          <path d="M9 14.5q3-3 6-1.5" fill="none" stroke="#F7C032" strokeWidth="1.6" strokeLinecap="round" />
        </>
      ) : k === 'twz' ? (
        <>
          <path d="M14 32 15.6 3h1.2L17 32z" fill="url(#smMetal)" stroke="#5E6064" strokeWidth=".8" strokeLinejoin="round" />
          <path d="M20 32 18.4 3h-1.2L17 32z" fill="url(#smMetal)" stroke="#5E6064" strokeWidth=".8" strokeLinejoin="round" transform="rotate(7 17 32)" />
          <rect x="13.4" y="20" width="4.4" height="7" rx="1" fill="#F7C032" stroke="#26282B" strokeWidth="1" />
        </>
      ) : k === 'bat' ? (
        <>
          <rect x="7" y="4" width="20" height="28" rx="3" fill="#3D3E3F" stroke="#26282B" strokeWidth="1.8" />
          <rect x="9.5" y="7" width="15" height="13" rx="1.5" fill="#F7C032" />
          <path d="M18.5 9.5l-4 5h3.2l-1.6 4.2 4.4-5.4h-3.2z" fill="#26282B" />
          <rect x="12" y="1" width="10" height="4" rx="1" fill="url(#smMetal)" stroke="#5E6064" strokeWidth=".7" />
          <path d="M10 24h14M10 27.5h9" stroke="#8C9096" strokeWidth="1.2" strokeLinecap="round" />
        </>
      ) : (
        <>
          <rect x="12.5" y="15" width="9" height="17" rx="3.2" fill="#3D3E3F" stroke="#26282B" strokeWidth="1.6" />
          <path d="M14.8 18v11M17 18v11M19.2 18v11" stroke="#5F6166" strokeWidth=".9" />
          <rect x="12.5" y="28.5" width="9" height="3.5" rx="1.6" fill="#F7C032" stroke="#26282B" strokeWidth="1.2" />
          <rect x="12.9" y="13" width="8.2" height="3" rx="1" fill="#F7C032" stroke="#26282B" strokeWidth="1" />
          <rect x="15.9" y="2.5" width="2.2" height="11" rx=".6" fill="url(#smMetal)" stroke="#5E6064" strokeWidth=".6" />
          <path d="M15.9 2.5h2.2l-.6 1.6h-1z" fill="#26282B" />
        </>
      );
    return (
      <span className="sm-pull" key={k} style={{ position: 'absolute', left: 0, top: 0 }}>
        <svg viewBox="0 0 34 34" style={{ ...box, transformOrigin: '17px 30px', animation: v.itemAnim }}>
          <defs>{metal}</defs>
          {body}
          <g className="sm-glint"><path d="M17 -4v5M14.5 -1.5h5" stroke="#FFFFFF" strokeWidth="1.4" strokeLinecap="round" /></g>
        </svg>
      </span>
    );
  }
  if (v.isTag)
    return (
      <svg viewBox="0 0 34 34" style={{ ...box, transformOrigin: '17px 4px', animation: 'smSwing 1.5s ease-in-out infinite alternate' }}>
        <path d="M17 1v6" stroke="#26282B" strokeWidth="1.4" />
        <path d="M8 12l9-6 9 6v18a2 2 0 0 1-2 2H10a2 2 0 0 1-2-2z" fill="#F7C032" stroke="#26282B" strokeWidth="2.2" strokeLinejoin="round" />
        <circle cx="17" cy="11" r="2" fill="#FFFFFF" stroke="#26282B" strokeWidth="1.4" />
        <path d="M12 19h10M12 24h7" stroke="#26282B" strokeWidth="2" strokeLinecap="round" />
      </svg>
    );
  if (v.isParcel)
    return (
      <svg viewBox="0 0 34 34" style={box}>
        <path d="M17 3 31 10v15l-14 7L3 25V10z" fill="#D9A55C" stroke="#26282B" strokeWidth="2.2" strokeLinejoin="round" />
        <path d="M3 10l14 7 14-7M17 17v15" fill="none" stroke="#26282B" strokeWidth="1.8" strokeLinejoin="round" />
        <path d="M10 6.5l14 7v5" fill="none" stroke="#F7C032" strokeWidth="3" />
      </svg>
    );
  if (v.isGlobe)
    return (
      <svg viewBox="0 0 34 34" style={box}>
        <circle cx="17" cy="17" r="14" fill="#26282B" stroke="#F7C032" strokeWidth="2.2" />
        <ellipse cx="17" cy="17" rx="7" ry="14" fill="none" stroke="#F7C032" strokeWidth="1.4" style={{ transformOrigin: '17px 17px', animation: v.itemAnim }} />
        <ellipse cx="17" cy="17" rx="7" ry="14" fill="none" stroke="#F7C032" strokeWidth="1" opacity=".6" style={{ transformOrigin: '17px 17px', animation: v.itemAnim, animationDelay: '-.75s' }} />
        <path d="M3 17h28M5.5 10h23M5.5 24h23" stroke="#F7C032" strokeWidth="1" opacity=".7" />
      </svg>
    );
  return null;
}

const SESamsoom = createDC('SE Samsoom', Logic, render);
export default SESamsoom;

/** Owner (18 Nov, round 2): "I don't like the gloves, I want cute little hands, a right and a left one". A round little
 *  hand in Samsoom's own yellow with his dark outline: a soft palm, three chubby fingers and a thumb on the outer side
 *  (the right hand is the mirror). `point`: the index finger stretches out and the others curl in, for "no no" and
 *  pointing at things. Drawn fingers-down in a 24x26 box; the wrist meets the arm cable at the top. */
function CuteHand({ point }: { point: boolean }) {
  const st = { stroke: '#26282B', strokeWidth: 1.15 / .86 * .88, strokeLinejoin: 'round' as const };
  const f = (x: number, y2: number) => <rect x={x - 1.85} y={9.5} width={3.7} height={y2 - 9.5} rx={1.85} fill="url(#samCute)" {...st} />;
  return (
    <g>
      <defs>
        <linearGradient id="samCute" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stopColor="#FFE38E" /><stop offset=".5" stopColor="#F7C032" /><stop offset="1" stopColor="#DFA01A" /></linearGradient>
      </defs>
      <path d="M12 -4.5V3.6" stroke="#1A1C1F" strokeWidth="6.6" strokeLinecap="round" /><path d="M12 -4.5V3.6" stroke="#3A3D42" strokeWidth="4.1" strokeLinecap="round" />
      {/* X-2 (UC3 red): cuter tiny baby hands: the whole hand ~14% smaller, a rounder palm and short chubby fingers */}
      <g transform="translate(12 6) scale(.86) translate(-12 -6)">
      {point ? <>{f(8.4, 14)}{f(12.2, 21)}{f(15.8, 13.8)}</> : <>{f(8.3, 15.8)}{f(12, 16.6)}{f(15.7, 15.8)}</>}
      <rect x="15.6" y="5.2" width="3.7" height="7.4" rx="1.85" transform="rotate(-38 17.45 8.9)" fill="url(#samCute)" {...st} />
      <ellipse cx="12" cy="9.4" rx="6.2" ry="5.9" fill="url(#samCute)" {...st} />
      <path d="M8.2 6.6c1.2-1.3 3-1.9 4.8-1.7" stroke="rgba(255,255,255,.75)" strokeWidth="1.1" strokeLinecap="round" fill="none" />
      {point ? <path d="M7.4 12.4c1.2.8 2.4.8 3.2.2M13.9 12.3c.8.6 2 .7 3.1-.1" stroke="rgba(38,40,43,.45)" strokeWidth=".7" strokeLinecap="round" fill="none" /> : null}
      </g>
    </g>
  );
}
