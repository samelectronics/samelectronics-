'use client';
/**
 * G17: links to pages that don't exist yet open this small branded "Coming soon" card (graphite glass,
 * our fonts, an X to close) instead of a 404 or a blank page.
 *
 *   comingSoon({ text: 'The full iPhone 13 page is coming soon. Use Find My Part in the meantime.',
 *                cta: 'Open Find My Part', act: () => … })
 */
import React, { useEffect, useState } from 'react';
import StageCard from '@/components/site/StageCard';
import LiveSam from '@/components/samsoom/LiveSam';
import { BADGE } from '@/components/site/BadgeIcons';
import { T } from '@/components/site/ui';
import { play } from '@/lib/sound';

export type Soon = { title?: string; text?: string; cta?: string; act?: () => void };

export function comingSoon(d: Soon = {}) {
  window.dispatchEvent(new CustomEvent('se:soon', { detail: d }));
}

export default function ComingSoon() {
  const [d, setD] = useState<Soon | null>(null);
  useEffect(() => {
    const on = (e: Event) => { setD((e as CustomEvent<Soon>).detail || {}); play('open'); };
    window.addEventListener('se:soon', on);
    (window as unknown as { seSoon: typeof comingSoon }).seSoon = comingSoon;
    return () => {
      window.removeEventListener('se:soon', on);
      };
  }, []);
  if (!d) return null;
  const close = () => setD(null);
  // R42: it wears the same card as every other pop-up (Samsoom in his studio on top, an X, one solid yellow button)
  return (
    <StageCard label={T('Coming soon')} closeLabel={T('Close')} onClose={() => { close(); play('close'); }} sam={<LiveSam size={150} mood="idle" />} badge={BADGE.info} title={T(d.title || 'This page is on its way.')}>
      <span className="sgp-p">{T(d.text || 'This part of the site is still being built. Everything you need is on the home page in the meantime.')}</span>
      <span className="sn2-acts">
        {d.cta ? <button type="button" className="sn2-b y" onClick={() => { close(); d.act?.(); }}>{T(d.cta)}</button> : null}
        <button type="button" className={'sn2-b' + (d.cta ? '' : ' y')} onClick={close}>{T('Got it')}</button>
      </span>
    </StageCard>
  );
}
