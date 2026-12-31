'use client';
// R16 · rule 7: the Home cards' "i" next to a Quality or Manufacturer name is the site's ONE info button
// (components/site/InfoTip); this wrapper only turns a quality or maker name into its title, note and rows.
import React from 'react';
import Info from '@/components/site/InfoTip';
import { QUALITY_INFO, MAKER_INFO } from '@/content/specInfo';

// `dark` is kept so existing call sites compile; the button now takes its colour from the surface it sits on
// eslint-disable-next-line @typescript-eslint/no-unused-vars
export default function InfoTip({ name, kind = 'quality', dark = true }: { name: string; kind?: 'quality' | 'maker'; dark?: boolean }) {
  const info = (kind === 'maker' ? MAKER_INFO : QUALITY_INFO)[name];
  if (!info) return null;
  return <Info title={name} text={info.what} rows={[['Quality', info.quality], ['Warranty', info.warranty]]} more={kind === 'maker' ? '/brands#makers' : '/brands#grades'} />;
}
