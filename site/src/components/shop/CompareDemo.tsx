'use client';
// R47 (owner: "the nothing-to-compare message is better as a Samsoom pop-up with a playing demonstration of the website"): Samsoom on top, and
// under him the shop itself plays: real product cards, the mouse taps the compare icon on two of them, the tray comes up, and the two parts line
// up side by side with their real grades, warranty and prices. It is the site's own data and words, so it is right in every language.
import React, { useState } from 'react';
import { createPortal } from 'react-dom';
import StageCard from '@/components/site/StageCard';
import LiveSam from '@/components/samsoom/LiveSam';
import { T } from '@/components/site/ui';
import { products, priceText } from '@/lib/catalog';
import { GradeTag } from './Tags';
import { CompareIcon } from './Icons';

export default function CompareDemo({ onClose }: { onClose: () => void }) {
  const [ps] = useState(() => { const all = products().filter((p) => p.category === 'SCR' && p.stock_qty > 0), m = all.find((p) => all.filter((x) => x.model_id === p.model_id && x.grade !== p.grade).length); const same = m ? all.filter((x) => x.model_id === m.model_id) : all; return Array.from(new Map(same.map((p) => [p.grade, p])).values()).slice(0, 2); });
  if (ps.length < 2) return null;
  const two = ps;
  return createPortal(
    <StageCard wide label={T('Nothing to compare yet')} closeLabel={T('Close')} onClose={onClose} sam={<LiveSam size={150} mood="think" />} title={T('Nothing to compare yet')}>
      <span className="cdm-p">{T('Tap the compare icon on two parts and I will line them up side by side.')}</span>
      <span className="cdm" aria-hidden="true">
        <span className="cdm-c">{ps.map((p, i) => <span key={p.id} className={'cdm-k k' + i}><img src={p.img} alt="" /><i className="cdm-i"><CompareIcon size={15} /></i><b data-no-i18n="">{p.title}</b><GradeTag g={p.grade} name={p.gradeName} size="sm" /><strong>{priceText(p.price)}</strong></span>)}</span>
        <span className="cdm-t">{two.map((p, i) => <img key={p.id} className={'t' + i} src={p.img} alt="" />)}<em>{T('Compare now')}</em></span>
        <span className="cdm-v">{two.map((p, i) => <span key={p.id} className={'v' + i}><img src={p.img} alt="" /><GradeTag g={p.grade} name={p.gradeName} size="sm" /><small>{T('Warranty')}</small><b>{T(p.warranty || '—')}</b><small>{T('Price')}</small><b>{priceText(p.price)}</b></span>)}</span>
        <svg className="cdm-m" width="26" height="26" viewBox="0 0 24 24"><path d="M5 3l14 8.2-6.2 1.5L9.6 18.6z" fill="#fff" stroke="#26282B" strokeWidth="1.6" strokeLinejoin="round" /></svg>
      </span>
      <button type="button" className="cdm-ok" onClick={onClose}>{T('Got it')}</button>
    </StageCard>, document.body);
}
