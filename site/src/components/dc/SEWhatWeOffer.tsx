// Converted from design/project/SE What We Offer.dc.html (12 Oct 2026); maintained by hand since.
'use client';
import RepairFlip from '../home/RepairFlip';
import React from 'react';
import InfoTip from '@/components/home/InfoTip';
import { GradeTag, MakerTag } from '@/components/shop/Tags';
import PalletDrop from '@/components/home/PalletDrop';
import DotGlobe from '@/components/home/DotGlobe';
import { type Vals, createDC, cssToObj, cx, s, t } from '@/dc/runtime';
import Logic from './SEWhatWeOffer.logic.js';

function render(v: Vals) {
  return (
    <>
      <section
        id="families"
        ref={v.root}
        data-tone="light"
        data-screen-label="What we offer"
        style={{
          position: 'relative',
          isolation: 'isolate',
          zIndex: '0',
          background: 'linear-gradient(180deg, #F2F3F4 0, rgba(242,243,244,0) 260px), radial-gradient(120% 70% at 50% 0%, #FFFFFF 0%, #F2F3F4 38%, #DDE0E3 100%)',
          color: '#26282B',
          fontFamily: 'Inter,sans-serif',
        }}
      >
        {'\n  '}
        <div style={{ position: 'absolute', inset: '0', zIndex: '1', pointerEvents: 'none' }}>
          <div ref={v.host} style={{ position: 'absolute', left: '0', top: '0', width: '100%', height: '100vh', overflow: 'hidden' }}></div>
        </div>
        {'\n\n  '}
        <div data-w="A" style={{ position: 'relative', padding: '28px 0 0' }}>
          {'\n    '}
          {/* R9: no solid panel here: it hid the section's material on the top half only */}
          {'\n    '}
          {/* R6 §06 A: no blend from the teardown. The showroom has its own light: a very large faint circuit pattern (5%),
              soft spot pools from above, and the fine grain below */}
          <div className="wo-spots" aria-hidden="true">
            <i /><i /><i /><i />
          </div>
          {'\n    '}
          <div
            style={{
              position: 'absolute',
              inset: '0',
              display: 'none', /* owner (28 Oct, R8): no grain at all: the showroom is clean fog, no grey band */
              backgroundImage:
                "url(/assets/noise/n-b34fa71b89.webp)",
            }}
          ></div>
          {'\n    '}
          <div
            style={{
              position: 'absolute',
              left: '-10%',
              top: '80px',
              width: '60%',
              height: '70%',
              background: 'radial-gradient(closest-side,rgba(255,236,196,.55),rgba(255,236,196,0))',
              pointerEvents: 'none',
            }}
          ></div>
          {'\n    '}
          <svg
            viewBox="0 0 60 1000"
            preserveAspectRatio="none"
            style={{
              display: 'none', /* owner (28 Oct): circuits only like the hero (SectionLife corners), no gutter line */
              position: 'absolute',
              left: '0',
              top: '180px',
              width: '60px',
              height: '900px',
              overflow: 'visible',
              pointerEvents: 'none',
            }}
            fill="none"
          >
            {'\n      '}
            <path
              d="M22 0 V300 L38 340 V700 L22 740 V1000"
              stroke="rgba(38,40,43,.1)"
              strokeWidth="1.5"
              vectorEffect="non-scaling-stroke"
            ></path>
            {'\n      '}
            <path
              d="M22 0 V300 L38 340 V700 L22 740 V1000"
              stroke="#F7C032"
              strokeWidth="2.5"
              strokeLinecap="round"
              vectorEffect="non-scaling-stroke"
              strokeDasharray="120 1480"
              style={{ opacity: '.5', animation: 'wwoFlow 14s linear infinite' }}
            ></path>
            {'\n      '}
            <path
              d="M22 0 V300 L38 340 V700 L22 740 V1000"
              stroke="#FFD24A"
              strokeWidth="1.5"
              strokeLinecap="round"
              vectorEffect="non-scaling-stroke"
              strokeDasharray="40 1560"
              style={{ opacity: '.8', animation: 'wwoFlow 14s -0.4s linear infinite' }}
            ></path>
            {'\n    '}
          </svg>
          {'\n    '}
          <svg
            viewBox="0 0 60 1000"
            preserveAspectRatio="none"
            style={{
              display: 'none', /* owner (19 Nov): "a dead circuit on the right, connected to nothing": removed like the left one */
              position: 'absolute',
              right: '0',
              top: '180px',
              width: '60px',
              height: '900px',
              overflow: 'visible',
              pointerEvents: 'none',
            }}
            fill="none"
          >
            {'\n      '}
            <path
              d="M38 0 V200 L22 240 V560 L38 600 V1000"
              stroke="rgba(38,40,43,.1)"
              strokeWidth="1.5"
              vectorEffect="non-scaling-stroke"
            ></path>
            {'\n      '}
            <path
              d="M38 0 V200 L22 240 V560 L38 600 V1000"
              stroke="#F7C032"
              strokeWidth="2.5"
              strokeLinecap="round"
              vectorEffect="non-scaling-stroke"
              strokeDasharray="150 1450"
              style={{ opacity: '.5', animation: 'wwoFlow 19s -6s linear infinite' }}
            ></path>
            {'\n    '}
          </svg>
          {'\n    '}
          <span
            style={{
              display: 'none',
              position: 'absolute',
              left: '15px',
              top: '477px',
              width: '14px',
              height: '14px',
              boxSizing: 'border-box',
              borderRadius: '50%',
              border: '1.5px solid rgba(38,40,43,.3)',
              animation: 'wwoNode 4s ease-in-out infinite',
            }}
          ></span>
          {'\n    '}
          <span
            style={{
              display: 'none',
              position: 'absolute',
              right: '15px',
              top: '377px',
              width: '14px',
              height: '14px',
              boxSizing: 'border-box',
              borderRadius: '50%',
              border: '1.5px solid rgba(38,40,43,.3)',
              animation: 'wwoNode 5s 1s ease-in-out infinite',
            }}
          ></span>
          {'\n\n    '}
          <div
            style={{
              position: 'relative',
              width: '1272px',
              maxWidth: 'calc(100% - 48px)',
              margin: '0 auto',
              boxSizing: 'border-box',
              paddingTop: '44px', /* Urgent 3: no fixed 900px height (the cards spilled under the service boxes) */
              display: 'flex',
              flexDirection: 'column',
              gap: '28px',
            }}
          >
            {'\n      '}
            <div className="wo-head" style={{ display: 'flex', alignItems: 'flex-end', justifyContent: 'space-between', gap: '40px' }}>
              {'\n        '}
              <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
                {'\n          '}
                <span className="eb-w"
                  data-w="eb"
                  style={{
                    height: '14px',
                    fontFamily: "'JetBrains Mono',monospace",
                    fontSize: '12px',
                    fontWeight: '700',
                    letterSpacing: '.18em',
                    color: '#F7C032',
                    whiteSpace: 'nowrap',
                  }}
                >
                  WHAT WE OFFER
                </span>
                {'\n          '}
                <h2
                  style={{
                    margin: '0',
                    display: 'flex',
                    flexDirection: 'column',
                    fontFamily: "'Space Grotesk',sans-serif",
                    fontWeight: '700',
                    fontSize: '46px',
                    lineHeight: '1.04',
                    letterSpacing: '-.03em',
                  }}
                >
                  {'\n            '}
                  <span style={{ display: 'block', overflow: 'hidden', paddingBottom: '4px', marginBottom: '-4px' }}>
                    <span data-w="hl0" style={{ display: 'block' }}>
                      Every part. Every service.
                    </span>
                  </span>
                  {'\n            '}
                  <span style={{ display: 'block', overflow: 'hidden', paddingBottom: '4px', marginBottom: '-4px' }}>
                    <span data-w="hl1" style={{ display: 'block', color: '#F7C032' }}>
                      One shop in Deira.
                    </span>
                  </span>
                  {'\n          '}
                </h2>
                {'\n        '}
              </div>
              {'\n        '}
              <p
                data-w="intro"
                style={{ margin: '0 0 6px', maxWidth: '360px', fontSize: '16px', lineHeight: '1.5', color: '#3D3E3F', textWrap: 'pretty' }}
              >
                Six part families, accessories and tools in every grade, plus repairs, trade prices and shipping worldwide.
              </p>
              {'\n      '}
            </div>
            {'\n      '}
            <div style={{ position: 'relative' }}>
              {'\n        '}
              <div
                className="wo-grid"
                style={{
                  position: 'absolute',
                  inset: '0',
                  display: 'grid',
                  gridTemplateColumns: 'repeat(4,minmax(0,300px))',
                  gridTemplateRows: '436px 392px', /* H.4: room for three full tag rows; the second row has one, so it is shorter */
                  gap: '24px',
                  justifyContent: 'space-between',
                }}
              >
                {'\n          '}
                {(Array.isArray(v.fam) ? v.fam : []).map((__it: any, __i: number) => {
                  const v2 = { ...v, f: __it, $index: __i };
                  return ((v: Vals) => (
                    <React.Fragment key={__i}>
                      {'\n            '}
                      <div
                        data-w={`cb${s(v.f?.i)}`}
                        className="wo-card"
                        style={{ position: 'relative', borderRadius: '16px' }}
                      >
                        {/* R6 §06 B: a graphite card with a lit stage: a soft yellow rim light at the back, a glossy black floor */}
                        {/* Urgent 3: the part stands still in THE pose (carton behind, product in front), perfectly lit; no
                            turntable, no glowing ovals */}
                        <div className="wo-stage" />
                        <img loading="lazy" decoding="async" data-w={`fb${s(v.f?.i)}`} alt="" className="wo-pose" />
                      </div>
                      {'\n          '}
                    </React.Fragment>
                  ))(v2);
                })}
                {'\n        '}
              </div>
              {'\n        '}
              <div
                className="wo-grid"
                style={{
                  position: 'relative',
                  zIndex: '2',
                  display: 'grid',
                  gridTemplateColumns: 'repeat(4,minmax(0,300px))',
                  gridTemplateRows: '436px 392px', /* H.4: room for three full tag rows; the second row has one, so it is shorter */
                  gap: '24px',
                  justifyContent: 'space-between',
                }}
              >
                {'\n          '}
                {(Array.isArray(v.fam) ? v.fam : []).map((__it: any, __i: number) => {
                  const v2 = { ...v, f: __it, $index: __i };
                  return ((v: Vals) => (
                    <React.Fragment key={__i}>
                      {'\n            '}
                      <div
                        data-w={`cf${s(v.f?.i)}`}
                        className="wo-cf"
                        onClick={v.f?.go}
                        onMouseEnter={v.f?.enter}
                        onMouseLeave={v.f?.leave}
                      >
                        <div data-w={`slot${s(v.f?.i)}`} style={{ position: 'absolute', left: '40px', right: '40px', top: '4px', height: '162px' }}></div>
                        <div className="wo-body">
                          <span className="wo-name">{t(v.f?.name)}</span>
                          {v.f?.req ? (
                            <span className="wo-meta">{t(v.f?.req)}</span>
                          ) : (
                            <span className="wo-meta">
                              <span data-w={`n${s(v.f?.i)}`}>{t(v.f?.stock)}</span>
                              {' in stock · '}
                              {t(v.f?.models)}
                              {' models'}
                            </span>
                          )}
                          {v.f?.line ? <span className="wo-line">{String(v.f.line)}</span> : null}
                          <span data-w={`ch${s(v.f?.i)}`} className="wo-chips">
                            {(Array.isArray(v.f?.chips) ? v.f?.chips : []).map((c: any, j: number) => (
                              <span key={j} className="wo-tagw">
                                {/* H.4 / U: the Shop's own grade and maker tags (one tag look on Home and Shop) */}
                                {c.k === 'maker' ? <MakerTag m="" name={String(c.n)} size="sm" /> : <GradeTag g={String(c.n)} name={String(c.n)} size="sm" />}
                                <InfoTip name={c.n} kind={c.k} />
                              </span>
                            ))}
                          </span>
                          <span className="wo-foot">
                            <span className="wo-from">
                              {v.f?.req ? (
                                <b>{t(v.f?.subs)}</b>
                              ) : (
                                <>
                                  {'from '}
                                  <b>
                                    {'AED '}
                                    {t(v.f?.min)}
                                  </b>
                                </>
                              )}
                            </span>
                            <a href="#shop" className="wo-shop" onClick={v.f?.go}>
                              {t(v.f?.shop)}
                              <svg data-w={`ar${s(v.f?.i)}`} width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.4">
                                <path d="M5 12h14M13 6l6 6-6 6"></path>
                              </svg>
                            </a>
                          </span>
                        </div>
                      </div>
                      {'\n          '}
                    </React.Fragment>
                  ))(v2);
                })}
                {'\n        '}
              </div>
              {'\n      '}
            </div>
            {'\n    '}
          </div>
          {'\n  '}
        </div>
        {'\n\n  '}
        <div data-w="SV" className="wwo-boxes">
<div data-w="R" style={{ position: 'relative', height: '85vh', minHeight: '700px', color: '#FFFFFF', overflow: 'hidden' }}>
          {'\n    '}
          <div style={{ position: 'absolute', inset: '0', background: '#F2F3F4' }}></div>
          {'\n    '}
          <div
            data-w="Rwipe"
            style={{
              position: 'absolute',
              inset: '0',
              background: 'radial-gradient(55% 70% at 70% 52%,#3E4044 0%,#33353A 45%,#2A2C2F 100%)',
            }}
          >
            {'\n      '}
            <div
              style={{
                position: 'absolute',
                left: '44%',
                right: '0',
                bottom: '6%',
                height: '42%',
                background: 'radial-gradient(50% 45% at 50% 55%,rgba(88,90,96,.75),rgba(42,44,47,0) 100%)',
              }}
            ></div>
            {'\n      '}
            <div
              style={{
                position: 'absolute',
                left: '30%',
                right: '-10%',
                top: '-20%',
                height: '80%',
                background: 'radial-gradient(closest-side,rgba(255,250,236,.08),rgba(255,250,236,0))',
              }}
            ></div>
            {'\n      '}
            <canvas
              data-w="Rdust"
              width="760"
              height="620"
              style={{ position: 'absolute', right: '0', top: '0', width: '760px', height: '620px' }}
            ></canvas>
            {'\n      '}
            <svg className="wo-side" aria-hidden="true"
              viewBox="0 0 60 1000"
              preserveAspectRatio="none"
              style={{ position: 'absolute', left: '0', top: '0', width: '60px', height: '100%', overflow: 'visible' }}
              fill="none"
            >
              {'\n        '}
              <path d="M24 0 V420 L40 460 V1000" stroke="rgba(255,255,255,.09)" strokeWidth="1.5" vectorEffect="non-scaling-stroke"></path>
              {'\n        '}
              <path className="wo-flow"
                d="M24 0 V420 L40 460 V1000"
                stroke="#F7C032"
                strokeWidth="2.5"
                strokeLinecap="round"
                vectorEffect="non-scaling-stroke"
                strokeDasharray="130 1470"
                style={{ opacity: '.55', animation: 'wwoFlow 12s -3s linear infinite' }}
              ></path>
              {'\n      '}
            </svg>
            {'\n      '}
            <svg className="wo-side" aria-hidden="true"
              viewBox="0 0 60 1000"
              preserveAspectRatio="none"
              style={{ position: 'absolute', right: '0', top: '0', width: '60px', height: '100%', overflow: 'visible' }}
              fill="none"
            >
              {'\n        '}
              <path d="M36 0 V180 L20 220 V1000" stroke="rgba(255,255,255,.09)" strokeWidth="1.5" vectorEffect="non-scaling-stroke"></path>
              {'\n        '}
              <path className="wo-flow"
                d="M36 0 V180 L20 220 V1000"
                stroke="#F7C032"
                strokeWidth="2.5"
                strokeLinecap="round"
                vectorEffect="non-scaling-stroke"
                strokeDasharray="100 1500"
                style={{ opacity: '.55', animation: 'wwoFlow 16s linear infinite' }}
              ></path>
              {'\n      '}
            </svg>
            {'\n    '}
          </div>
          {'\n    '}
          <div
            className="wwo-g"
            style={{
              position: 'relative',
              zIndex: '2',
              width: '1272px',
              maxWidth: 'calc(100% - 48px)',
              height: '100%',
              margin: '0 auto',
              display: 'grid',
              gridTemplateColumns: 'minmax(0,520px) minmax(0,1fr)',
              gap: '48px',
              alignItems: 'center',
            }}
          >
            {'\n      '}
            <div style={{ display: 'flex', flexDirection: 'column', gap: '20px' }}>
              {'\n        '}
              <span style={{ display: 'block', overflow: 'hidden' }}>
                <span
                  data-w="Reb"
                  style={{
                    display: 'block',
                    fontFamily: "'JetBrains Mono',monospace",
                    fontSize: '13px',
                    fontWeight: '600',
                    letterSpacing: '.14em',
                    color: '#F7C032',
                  }}
                >
                  REPAIR LAB
                </span>
              </span>
              {'\n        '}
              <h3
                style={{
                  margin: '0',
                  display: 'flex',
                  flexDirection: 'column',
                  fontFamily: "'Space Grotesk',sans-serif",
                  fontWeight: '700',
                  fontSize: '64px',
                  lineHeight: '1.02',
                  letterSpacing: '-.04em',
                }}
              >
                {'\n          '}
                <span style={{ display: 'block', overflow: 'hidden', paddingBottom: '6px', marginBottom: '-6px' }}>
                  <span data-w="Rh0" style={{ display: 'block' }}>
                    Broken today.
                  </span>
                </span>
                {'\n          '}
                <span style={{ display: 'block', overflow: 'hidden', paddingBottom: '6px', marginBottom: '-6px' }}>
                  <span data-w="Rh1" style={{ display: 'block', color: '#F7C032' }}>
                    Fixed today.
                  </span>
                </span>
                {'\n        '}
              </h3>
              {'\n        '}
              <p
                data-w="Rp"
                style={{ margin: '0', maxWidth: '440px', fontSize: '17px', lineHeight: '1.5', color: '#D5D7DA', textWrap: 'pretty' }}
              >
                Screens, batteries, ports: fixed and tested in Deira.
              </p>
              {'\n        '}
              <div
                data-w="Rs"
                style={{
                  display: 'grid',
                  gridTemplateColumns: 'repeat(3,minmax(0,1fr))',
                  borderTop: '1px solid rgba(255,255,255,.14)',
                  paddingTop: '16px',
                }}
              >
                {'\n          '}
                {(Array.isArray(v.stR) ? v.stR : []).map((__it: any, __i: number) => {
                  const v2 = { ...v, s: __it, $index: __i };
                  return ((v: Vals) => (
                    <React.Fragment key={__i}>
                      <span
                        style={cssToObj(`display:flex;flex-direction:column;gap:6px;padding-left:${s(v.s?.pl)};border-left:${s(v.s?.bl)}`)}
                      >
                        <span
                          style={{ fontFamily: "'Space Grotesk',sans-serif", fontWeight: '700', fontSize: '30px', letterSpacing: '-.02em' }}
                        >
                          <span data-w={v.s?.id}>{t(v.s?.v)}</span>
                          {t(v.s?.u)}
                        </span>
                        <span
                          style={{ fontFamily: "'JetBrains Mono',monospace", fontSize: '11px', letterSpacing: '.08em', color: '#B9BCC0' }}
                        >
                          {t(v.s?.l)}
                        </span>
                      </span>
                    </React.Fragment>
                  ))(v2);
                })}
                {'\n        '}
              </div>
              {'\n        '}
              <div data-w="Rb" style={{ display: 'flex', gap: '12px', flexWrap: 'wrap' }}>
                {'\n          '}
                <a
                  href="#repair"
                  style={{
                    display: 'flex',
                    alignItems: 'center',
                    gap: '12px',
                    height: '52px',
                    boxSizing: 'border-box',
                    padding: '0 16px',
                    borderRadius: '10px',
                    background: '#F7C032',
                    color: '#26282B',
                    fontWeight: '600',
                    fontSize: '15px',
                    transition: 'transform .2s,box-shadow .2s',
                  }}
                  className={cx(undefined, 'wo-btn wo-btn1 scp-6a9c9ea7')}
                >
                  <span
                    style={{
                      display: 'grid',
                      placeItems: 'center',
                      width: '30px',
                      height: '30px',
                      borderRadius: '8px',
                      background: 'rgba(26,27,29,.12)',
                    }}
                  >
                    <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                      <path d="M14.7 6.3a1 1 0 0 0 0 1.4l1.6 1.6a1 1 0 0 0 1.4 0l3.77-3.77a6 6 0 0 1-7.94 7.94l-6.91 6.91a2.12 2.12 0 0 1-3-3l6.91-6.91a6 6 0 0 1 7.94-7.94l-3.76 3.76z"></path>
                    </svg>
                  </span>
                  Book a repair
                  <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.3">
                    <path d="M5 12h14M13 6l6 6-6 6"></path>
                  </svg>
                </a>
                {'\n          '}
                <a
                  href="#repair"
                  style={{
                    display: 'flex',
                    alignItems: 'center',
                    gap: '12px',
                    height: '52px',
                    boxSizing: 'border-box',
                    padding: '0 16px',
                    borderRadius: '10px',
                    border: '1.5px solid rgba(255,255,255,.35)',
                    color: '#FFFFFF',
                    fontWeight: '600',
                    fontSize: '15px',
                    whiteSpace: 'nowrap',
                    transition: 'transform .2s,border-color .2s',
                  }}
                  className={cx(undefined, 'wo-btn scp-8a8c095f')}
                >
                  See repair prices
                  <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.3">
                    <path d="M5 12h14M13 6l6 6-6 6"></path>
                  </svg>
                </a>
                {'\n        '}
              </div>
              {'\n      '}
            </div>
            {'\n      '}
            <div data-w="Rscene" style={{ position: 'relative', height: '560px' }}>
              {/* owner (27 Oct): the repair: the SAME cracked phone as the hero ad, a yellow repair light sweeps across, it boots */}
              <span className="wo-rep wo-rflip" aria-hidden="true">{/* owner (28 Oct): the real 3D repair film, not a still */}
                <RepairFlip w={960} zoom={1.12} fit="contain" />
              </span>
            </div>
            {'\n    '}
          </div>
          {'\n  '}
        </div>
        {'\n\n  '}
        <div data-w="W" style={{ position: 'relative', height: '85vh', minHeight: '700px', color: '#26282B', overflow: 'hidden' }}>
          {'\n    '}
          <div style={{ position: 'absolute', inset: '0', background: '#2A2C2F' }}></div>
          {'\n    '}
          <div
            data-w="Wwipe"
            style={{ position: 'absolute', inset: '0', background: '#F7C032' }}
          >
            {'\n      '}
            <div
              style={{
                position: 'absolute',
                inset: '0',
                opacity: '.035',
                backgroundImage:
                  "url(/assets/noise/n-b34fa71b89.webp)",
              }}
            ></div>
            {'\n      '}
            {/* Urgent 3: no grey floor band, no cream glow: one flat brand yellow */}
            {'\n      '}

            {'\n      '}
            <svg className="wo-side" aria-hidden="true"
              viewBox="0 0 60 1000"
              preserveAspectRatio="none"
              style={{ position: 'absolute', right: '0', top: '0', width: '60px', height: '100%', overflow: 'visible' }}
              fill="none"
            >
              {'\n        '}
              <path d="M30 0 V300 L44 340 V1000" stroke="rgba(38,40,43,.12)" strokeWidth="1.5" vectorEffect="non-scaling-stroke"></path>
              {'\n        '}
              <path className="wo-flow"
                d="M30 0 V300 L44 340 V1000"
                stroke="#FFFFFF"
                strokeWidth="2.5"
                strokeLinecap="round"
                vectorEffect="non-scaling-stroke"
                strokeDasharray="120 1480"
                style={{ opacity: '.7', animation: 'wwoFlow 13s -5s linear infinite' }}
              ></path>
              {'\n      '}
            </svg>
            {'\n    '}
          </div>
          {'\n    '}
          <div
            className="wwo-g"
            style={{
              position: 'relative',
              zIndex: '2',
              width: '1272px',
              maxWidth: 'calc(100% - 48px)',
              height: '100%',
              margin: '0 auto',
              display: 'grid',
              gridTemplateColumns: 'minmax(0,1fr) minmax(0,500px)',
              gap: '48px',
              alignItems: 'center',
            }}
          >
            {'\n      '}
            <div data-w="Wscene" style={{ position: 'relative', height: '560px' }}>
              {/* owner (27 Oct): the SAME real pallet as the hero ad, cartons dropping on it, clearing top first, on repeat */}
              <PalletDrop className="wo-pd" style={{ position: 'absolute', left: '50%', top: '50%', width: '600px', transform: 'translate(-50%, -48%)' }} />
            </div>
            {'\n      '}
            <div style={{ display: 'flex', flexDirection: 'column', gap: '20px' }}>
              {'\n        '}
              <span style={{ display: 'block', overflow: 'hidden' }}>
                <span
                  data-w="Web"
                  style={{
                    display: 'block',
                    fontFamily: "'JetBrains Mono',monospace",
                    fontSize: '13px',
                    fontWeight: '600',
                    letterSpacing: '.14em',
                    color: '#26282B',
                  }}
                >
                  WHOLESALE · TRADE
                </span>
              </span>
              {'\n        '}
              <h3
                style={{
                  margin: '0',
                  display: 'flex',
                  flexDirection: 'column',
                  fontFamily: "'Space Grotesk',sans-serif",
                  fontWeight: '700',
                  fontSize: '64px',
                  lineHeight: '1.02',
                  letterSpacing: '-.04em',
                  color: '#26282B',
                }}
              >
                {'\n          '}
                <span style={{ display: 'block', overflow: 'hidden', paddingBottom: '6px', marginBottom: '-6px' }}>
                  <span data-w="Wh0" style={{ display: 'block' }}>
                    Stock up.
                  </span>
                </span>
                {'\n          '}
                <span style={{ display: 'block', overflow: 'hidden', paddingBottom: '6px', marginBottom: '-6px' }}>
                  <span data-w="Wh1" style={{ display: 'block' }}>
                    Cost down.
                  </span>
                </span>
                {'\n        '}
              </h3>
              {'\n        '}
              <p
                data-w="Wp"
                style={{ margin: '0', maxWidth: '440px', fontSize: '17px', lineHeight: '1.5', color: '#26282B', textWrap: 'pretty' }}
              >
                Trade prices for shops, quoted the same day.
              </p>
              {'\n        '}
              <div
                data-w="Ws"
                style={{
                  display: 'grid',
                  gridTemplateColumns: 'repeat(3,minmax(0,1fr))',
                  borderTop: '1px solid rgba(38,40,43,.2)',
                  paddingTop: '16px',
                }}
              >
                {'\n          '}
                {(Array.isArray(v.stW) ? v.stW : []).map((__it: any, __i: number) => {
                  const v2 = { ...v, s: __it, $index: __i };
                  return ((v: Vals) => (
                    <React.Fragment key={__i}>
                      <span
                        style={cssToObj(`display:flex;flex-direction:column;gap:6px;padding-left:${s(v.s?.pl)};border-left:${s(v.s?.bl)}`)}
                      >
                        <span
                          style={{ fontFamily: "'Space Grotesk',sans-serif", fontWeight: '700', fontSize: '30px', letterSpacing: '-.02em' }}
                        >
                          <span data-w={v.s?.id}>{t(v.s?.v)}</span>
                          {t(v.s?.u)}
                        </span>
                        <span
                          style={{ fontFamily: "'JetBrains Mono',monospace", fontSize: '11px', letterSpacing: '.08em', color: '#3D3E3F' }}
                        >
                          {t(v.s?.l)}
                        </span>
                      </span>
                    </React.Fragment>
                  ))(v2);
                })}
                {'\n        '}
              </div>
              {'\n        '}
              <div data-w="Wb" style={{ display: 'flex', gap: '12px', flexWrap: 'wrap' }}>
                {'\n          '}
                <a
                  href="#wholesale"
                  style={{
                    display: 'flex',
                    alignItems: 'center',
                    gap: '12px',
                    height: '52px',
                    boxSizing: 'border-box',
                    padding: '0 16px',
                    borderRadius: '10px',
                    background: '#26282B',
                    color: '#FFFFFF',
                    fontWeight: '600',
                    fontSize: '15px',
                    whiteSpace: 'nowrap',
                    transition: 'transform .2s,box-shadow .2s',
                  }}
                  className={cx(undefined, 'wo-btn wo-btn1 scp-077cdbd8')}
                >
                  <span
                    style={{
                      display: 'grid',
                      placeItems: 'center',
                      width: '30px',
                      height: '30px',
                      borderRadius: '8px',
                      background: 'rgba(255,255,255,.12)',
                    }}
                  >
                    <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="#F7C032" strokeWidth="2">
                      <path d="M20.6 13.4 13.4 20.6a2 2 0 0 1-2.8 0L3 13V3h10l7.6 7.6a2 2 0 0 1 0 2.8z"></path>
                      <circle cx="7.5" cy="7.5" r="1.5"></circle>
                    </svg>
                  </span>
                  Apply for trade prices
                  <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.3">
                    <path d="M5 12h14M13 6l6 6-6 6"></path>
                  </svg>
                </a>
                {'\n          '}
                <a
                  href="#wholesale"
                  style={{
                    display: 'flex',
                    alignItems: 'center',
                    gap: '12px',
                    height: '52px',
                    boxSizing: 'border-box',
                    padding: '0 16px',
                    borderRadius: '10px',
                    border: '1.5px solid #26282B',
                    color: '#26282B',
                    fontWeight: '600',
                    fontSize: '15px',
                    whiteSpace: 'nowrap',
                    transition: 'transform .2s',
                  }}
                  className={cx(undefined, 'wo-btn scp-b08bac3b')}
                >
                  How trade works
                  <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.3">
                    <path d="M5 12h14M13 6l6 6-6 6"></path>
                  </svg>
                </a>
                {'\n        '}
              </div>
              {'\n      '}
            </div>
            {'\n    '}
          </div>
          {'\n  '}
        </div>
        {'\n\n  '}
        <div data-w="G" style={{ position: 'relative', height: '85vh', minHeight: '700px', color: '#26282B', overflow: 'hidden' }}>
          {'\n    '}
          <div
            style={{ position: 'absolute', inset: '0', background: 'radial-gradient(80% 90% at 40% 45%,#F7C032 55%,#E3AE24 100%)' }}
          ></div>
          {'\n    '}
          <div
            data-w="Gwipe"
            style={{ position: 'absolute', inset: '0', background: 'radial-gradient(60% 60% at 85% 10%,#FFFFFF 0%,#F4F5F7 100%)' }}
          >
            {'\n      '}
            <div
              style={{
                position: 'absolute',
                inset: '0',
                opacity: '.03',
                backgroundImage:
                  "url(/assets/noise/n-b34fa71b89.webp)",
              }}
            ></div>
            {'\n      '}
            <svg className="wo-side" aria-hidden="true"
              viewBox="0 0 60 1000"
              preserveAspectRatio="none"
              style={{ position: 'absolute', left: '0', top: '0', width: '60px', height: '100%', overflow: 'visible' }}
              fill="none"
            >
              {'\n        '}
              <path d="M22 0 V560 L38 600 V1000" stroke="rgba(38,40,43,.1)" strokeWidth="1.5" vectorEffect="non-scaling-stroke"></path>
              {'\n        '}
              <path className="wo-flow"
                d="M22 0 V560 L38 600 V1000"
                stroke="#F7C032"
                strokeWidth="2.5"
                strokeLinecap="round"
                vectorEffect="non-scaling-stroke"
                strokeDasharray="140 1460"
                style={{ opacity: '.6', animation: 'wwoFlow 15s -2s linear infinite' }}
              ></path>
              {'\n      '}
            </svg>
            {'\n    '}
          </div>
          {'\n    '}
          <div
            className="wwo-g"
            style={{
              position: 'relative',
              zIndex: '2',
              width: '1272px',
              maxWidth: 'calc(100% - 48px)',
              height: '100%',
              margin: '0 auto',
              display: 'grid',
              gridTemplateColumns: 'minmax(0,520px) minmax(0,1fr)',
              gap: '48px',
              alignItems: 'center',
            }}
          >
            {'\n      '}
            <div style={{ display: 'flex', flexDirection: 'column', gap: '20px' }}>
              {'\n        '}
              <span style={{ display: 'block', overflow: 'hidden' }}>
                <span
                  data-w="Geb"
                  style={{
                    display: 'block',
                    fontFamily: "'JetBrains Mono',monospace",
                    fontSize: '13px',
                    fontWeight: '600',
                    letterSpacing: '.14em',
                    color: '#3D3E3F',
                  }}
                >
                  WORLDWIDE
                </span>
              </span>
              {'\n        '}
              <h3
                style={{
                  margin: '0',
                  display: 'flex',
                  flexDirection: 'column',
                  fontFamily: "'Space Grotesk',sans-serif",
                  fontWeight: '700',
                  fontSize: '64px',
                  lineHeight: '1.02',
                  letterSpacing: '-.04em',
                  color: '#26282B',
                }}
              >
                {'\n          '}
                <span style={{ display: 'block', overflow: 'hidden', paddingBottom: '6px', marginBottom: '-6px' }}>
                  <span data-w="Gh0" style={{ display: 'block' }}>
                    From Deira
                  </span>
                </span>
                {'\n          '}
                <span style={{ display: 'block', overflow: 'hidden', paddingBottom: '6px', marginBottom: '-6px' }}>
                  <span data-w="Gh1" style={{ display: 'block' }}>
                    to the world.
                  </span>
                </span>
                {'\n        '}
              </h3>
              {'\n        '}
              <p
                data-w="Gp"
                style={{ margin: '0', maxWidth: '440px', fontSize: '17px', lineHeight: '1.5', color: '#3D3E3F', textWrap: 'pretty' }}
              >
                Packed in Deira, tracked all the way to your counter.
              </p>
              {'\n        '}
              <div
                data-w="Gs"
                style={{
                  display: 'grid',
                  gridTemplateColumns: 'repeat(3,minmax(0,1fr))',
                  borderTop: '1px solid rgba(38,40,43,.14)',
                  paddingTop: '16px',
                }}
              >
                {'\n          '}
                {(Array.isArray(v.stG) ? v.stG : []).map((__it: any, __i: number) => {
                  const v2 = { ...v, s: __it, $index: __i };
                  return ((v: Vals) => (
                    <React.Fragment key={__i}>
                      <span
                        style={cssToObj(`display:flex;flex-direction:column;gap:6px;padding-left:${s(v.s?.pl)};border-left:${s(v.s?.bl)}`)}
                      >
                        <span
                          style={{ fontFamily: "'Space Grotesk',sans-serif", fontWeight: '700', fontSize: '30px', letterSpacing: '-.02em' }}
                        >
                          <span data-w={v.s?.id}>{t(v.s?.v)}</span>
                          {t(v.s?.u)}
                        </span>
                        <span
                          style={{ fontFamily: "'JetBrains Mono',monospace", fontSize: '11px', letterSpacing: '.08em', color: '#5E6064' }}
                        >
                          {t(v.s?.l)}
                        </span>
                      </span>
                    </React.Fragment>
                  ))(v2);
                })}
                {'\n        '}
              </div>
              {'\n        '}
              <div data-w="Gb" style={{ display: 'flex', gap: '12px', flexWrap: 'wrap' }}>
                {'\n          '}
                <a
                  href={v.quoteHref} target="_blank" rel="noopener" /* 14 Oct §09: opens a WhatsApp shipping quote */
                  style={{
                    display: 'flex',
                    alignItems: 'center',
                    gap: '12px',
                    height: '52px',
                    boxSizing: 'border-box',
                    padding: '0 16px',
                    borderRadius: '10px',
                    background: '#F7C032',
                    color: '#26282B',
                    fontWeight: '600',
                    fontSize: '15px',
                    transition: 'transform .2s,box-shadow .2s',
                  }}
                  className={cx(undefined, 'wo-btn wo-btn1 scp-c103143e')}
                >
                  <span
                    style={{
                      display: 'grid',
                      placeItems: 'center',
                      width: '30px',
                      height: '30px',
                      borderRadius: '8px',
                      background: 'rgba(26,27,29,.12)',
                    }}
                  >
                    <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                      <path d="M21 8 12 3 3 8v8l9 5 9-5z"></path>
                      <path d="M3 8l9 5 9-5M12 13v8"></path>
                    </svg>
                  </span>
                  Get a shipping quote
                  <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.3">
                    <path d="M5 12h14M13 6l6 6-6 6"></path>
                  </svg>
                </a>
                {'\n          '}
                <a
                  href="#network"
                  style={{
                    display: 'flex',
                    alignItems: 'center',
                    gap: '12px',
                    height: '52px',
                    boxSizing: 'border-box',
                    padding: '0 16px',
                    borderRadius: '10px',
                    border: '1.5px solid #26282B',
                    color: '#26282B',
                    fontWeight: '600',
                    fontSize: '15px',
                    whiteSpace: 'nowrap',
                    transition: 'transform .2s',
                  }}
                  className={cx(undefined, 'wo-btn scp-b08bac3b')}
                >
                  Where we ship
                  <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.3">
                    <path d="M5 12h14M13 6l6 6-6 6"></path>
                  </svg>
                </a>
                {'\n        '}
              </div>
              {'\n      '}
            </div>
            {'\n      '}
            <div data-w="Gscene" style={{ position: 'relative', height: '600px', display: 'flex', flexDirection: 'column', alignItems: 'center' }}>
              {/* owner (27 Oct): the SAME live dot globe as the hero ad (routes from Deira, parcels travelling) */}
              <DotGlobe size={440} className="wo-globe" />
            </div>
            {'\n    '}
          </div>
          {'\n    '}
          {/* 14 Oct §09: the "sample values" footnote that collided with the buttons is removed */}
          {'\n  '}
        </div>
        </div>
      </section>
    </>
  );
}

const SEWhatWeOffer = createDC('SE What We Offer', Logic, render);
export default SEWhatWeOffer;
