// Converted from design/project/SE FMP Menu.dc.html (12 Oct 2026); maintained by hand since.
'use client';
import React from 'react';
import { GradeTag } from '@/components/shop/Tags';
import { type Vals, createDC, cssToObj, cx, s, t } from '@/dc/runtime';
import Logic from './SEFMPMenu.logic.js';
import DeviceIcon from '@/components/home/DeviceIcon';
import DeviceArt from '@/components/shop/DeviceArt';
import ModelPhoto, { hasModelPhoto, KindPhoto, latestId } from '@/components/shop/ModelPhoto';
const DevIcon = ({ d }: { d: string }) => <DeviceIcon kind={d} size={18} />;
import SEBrandLogo from './SEBrandLogo';

function render(v: Vals) {
  return (
    <>
      <div data-tour="fmp" onMouseEnter={v.enter} onMouseLeave={v.leave} style={{ position: 'relative', display: 'flex' }}>
        {'\n  '}
        <button
          onClick={v.openAll}
          onFocus={v.enter}
          aria-haspopup="true"
          aria-expanded={v.open}
          style={{
            display: 'flex',
            alignItems: 'center',
            gap: '9px',
            height: '36px',
            padding: '0 16px',
            border: 'none',
            borderRadius: '10px',
            background: '#F7C032',
            color: '#26282B',
            fontWeight: '600',
            fontSize: '15px',
            fontFamily: 'Inter,sans-serif',
            cursor: 'pointer',
            whiteSpace: 'nowrap',
            boxShadow: '0 0 22px rgba(247,192,50,.35)',
            transition: 'transform .2s,box-shadow .2s',
          }}
          className={cx(undefined, 'scp-90837cfd')}
        >
          <svg width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.3">
            <circle cx="11" cy="11" r="7"></circle>
            <path d="m20 20-3.5-3.5"></path>
          </svg>
          <span className="se-fmp-t">Find My Part</span>
          <span className="se-fmp-q">Search any part, model or brand</span>
          <kbd className="se-fmp-k">Ctrl K</kbd>
          <svg
            width="12"
            height="12"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="2.6"
            style={cssToObj(`transform:rotate(${s(v.chevR)}deg);transition:transform .2s`)}
          >
            <path d="m6 9 6 6 6-6"></path>
          </svg>
        </button>
        {'\n  '}
        {v.open ? (
          <div className="fmq" role="menu" data-no-i18n="">
            <div className="fmq-brands">
              <span className="fmq-k">{v.brandsK}</span>
              {(v.brands || []).map((b: any) => (
                <button key={b.id} type="button" className={'fmq-b' + (b.on ? ' on' : '')} onMouseEnter={b.hover} onFocus={b.hover} onClick={b.pick}>
                  <span className="fmq-logo"><SEBrandLogo brand={b.id} color={b.on ? '#26282B' : '#3A3D42'} h="18" fit="92x18" /></span>
                  <small>{b.q}</small>
                  {b.np ? <em className="fmq-np" data-no-i18n="">{b.np}</em> : null}
                </button>
              ))}
            </div>
            <div className="fmq-models">
              <div className="fmq-h">
                <b>{v.cur?.name}</b>
                <small>{v.cur?.n}</small>
              </div>
              <label className="fmq-q">
                <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.3"><circle cx="11" cy="11" r="7" /><path d="m20 20-3.5-3.5" /></svg>
                <input value={v.q} onChange={v.setQ} onFocus={v.focusQ} onBlur={v.blurQ} onKeyDown={v.keyQ} placeholder={v.ph} aria-label={v.ph} />
              </label>
              {v.model ? (
                <div className="fmq-parts">
                  <div className="fmq-ph">
                    <button type="button" className="fmq-back" onClick={v.model.back}>
                      <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.6"><path d="m15 6-6 6 6 6" /></svg>
                      {v.model.backT}
                    </button>
                    <span><b data-no-i18n="">{v.model.name}</b><small data-no-i18n="">{v.model.code}</small></span>
                  </div>
                  {v.model.empty ? <p className="fmq-none">{v.model.empty}</p> : null}
                  {(v.model.parts || []).map((pt: any) => (
                    <div key={pt.id} className="fmq-pt">
                      <button type="button" className="fmq-ptn" onClick={pt.open}>
                        <b>{pt.name}</b>
                        <small className={pt.in ? 'in' : ''}>{pt.q}</small>
                      </button>
                      <span className="fmq-gr">
                        {pt.grades.map((g: any) => (
                          <button key={g.id} type="button" className={'fmq-g' + (g.out ? ' out' : '')} onClick={g.open}>
                            <GradeTag g={g.code} name={g.g} size="sm" />
                            <b>{g.price}</b>
                          </button>
                        ))}
                      </span>
                    </div>
                  ))}
                </div>
              ) : (
                <>
                  {(v.devs || []).length ? (
                    <div className="fmq-devs" role="group">
                      {(v.devs || []).map((d: any) => (
                        <button key={d.id} type="button" aria-pressed={d.on} className={d.on ? 'on' : ''} onClick={d.pick}>
                          <span className="fmq-tick" aria-hidden="true"><svg width="10" height="10" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="3.2" strokeLinecap="round" strokeLinejoin="round"><path d="M5 12.5l4.5 4.5L19 7.5" /></svg></span>
                          {/* owner R18 #13: the real device photo (this brand's own model when we have one), as in the full Find My Part */}
                          <span className={'fmq-dph' + (d.id === 'all' ? ' all' : '')}>{d.id === 'all' ? <><DevIcon d="phone" /><DevIcon d="tablet" /><DevIcon d="watch" /></> : (() => { const id = latestId(v.brand, d.id, (d.mids || []) as string[]); /* R22 #1: the brand's latest model */ return id ? <ModelPhoto id={id} h={d.id === 'watch' ? 22 : d.id === 'tablet' ? 26 : 28} /> : <DeviceArt kind={d.id} brand={v.brand} h={28} />; /* never another brand's photo */ })()}</span>
                          {d.name}
                          <em>{d.n}</em>
                        </button>
                      ))}
                    </div>
                  ) : null}
                  {v.none ? <p className="fmq-none">{v.none}</p> : null}
                  <div className="fmq-grid">
                    {(v.models || []).map((m: any) => (
                      <button key={m.id} type="button" className={'fmq-m' + (m.on ? ' on' : '')} onClick={m.pick}>
                        <span className={'fmq-tick' + (m.on ? ' on' : '')} role="checkbox" aria-checked={m.on} aria-label={m.name} tabIndex={0} onClick={m.tick} onKeyDown={(e) => { if (e.key === ' ' || e.key === 'Enter') m.tick(e); }}>{m.on ? <svg width="11" height="11" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="3.4"><path d="M5 12.5l4.5 4.5L19 7.5" /></svg> : null}</span>
                        <span className={'fmq-mi' + (hasModelPhoto(m.id) ? ' ph' : '')}>{hasModelPhoto(m.id) ? <ModelPhoto id={m.id} h={38} /> : <DeviceArt kind={m.dev} brand={m.id.split('-')[0]} h={34} /> /* R23 #10: a drawn outline, never an empty black tile */}</span>
                        <span>
                          <b data-no-i18n="">{m.name}</b>
                          {m.code ? <i data-no-i18n="">{m.code}</i> : null}
                          <small className={m.in ? 'in' : ''}>{m.q}</small>
                        </span>
                      </button>
                    ))}
                  </div>
                </>
              )}
              {v.sel ? (
                <div className="fmq-selbar">
                  <span><b>{v.sel.t}</b><small data-no-i18n="">{v.sel.brands}</small></span>
                  <button type="button" className="fmq-selx" onClick={v.sel.clear}>{v.sel.clearT}</button>
                  <button type="button" className="fmq-selgo" onClick={v.sel.send}>{v.sel.go}<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.4"><path d="M5 12h14M13 6l6 6-6 6" /></svg></button>
                </div>
              ) : null}
              <button type="button" className="fmq-all" onClick={v.cur?.all}>
                <span>{v.cur?.see}</span>
                <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.4">
                  <path d="M5 12h14M13 6l6 6-6 6" />
                </svg>
              </button>
            </div>
          </div>
        ) : null}
      </div>
    </>
  );
}

const SEFMPMenu = createDC('SE FMP Menu', Logic, render);
export default SEFMPMenu;
