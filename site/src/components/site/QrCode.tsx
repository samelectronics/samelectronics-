'use client';
// Owner (R18 #5): "the QR code is cheap, very cheap looking; the WhatsApp one isn't even the same as the WeChat one".
// One code for every pop-up: soft round dots, the three corner eyes drawn as rounded frames with a rounded centre,
// high error correction so the channel's logo sits cleanly in the middle of EVERY code, always graphite on white,
// and always the same size. The text it carries is kept short by the callers, so the pattern stays open and calm.
import React, { useMemo } from 'react';
import qrcode from 'qrcode-generator';

export default function QrCode({ text, logo, className = '' }: { text: string; logo?: React.ReactNode; className?: string }) {
  const svg = useMemo(() => {
    const q = qrcode(0, 'H'); q.addData(text); q.make();
    const n = q.getModuleCount(), C = '#26282B';
    const eye = (r: number, c: number) => (r < 7 && c < 7) || (r < 7 && c >= n - 7) || (r >= n - 7 && c < 7);
    const mid = Math.floor(n / 2), hole = Math.ceil(n * 0.13); // the logo's clear zone
    let dots = '';
    for (let r = 0; r < n; r++) for (let c = 0; c < n; c++) {
      if (!q.isDark(r, c) || eye(r, c)) continue;
      if (Math.abs(r - mid) <= hole && Math.abs(c - mid) <= hole) continue;
      dots += `<circle cx="${c + 0.5}" cy="${r + 0.5}" r="0.43"/>`;
    }
    const eyes = [[0, 0], [0, n - 7], [n - 7, 0]].map(([r, c]) =>
      `<rect x="${c + 0.5}" y="${r + 0.5}" width="6" height="6" rx="1.9" fill="none" stroke="${C}" stroke-width="1"/><rect x="${c + 2}" y="${r + 2}" width="3" height="3" rx="1"/>`).join('');
    return `<svg viewBox="-1 -1 ${n + 2} ${n + 2}" xmlns="http://www.w3.org/2000/svg" shape-rendering="geometricPrecision"><rect x="-1" y="-1" width="${n + 2}" height="${n + 2}" rx="2.2" fill="#fff"/><g fill="${C}">${dots}${eyes}</g></svg>`;
  }, [text]);
  return (
    <span className={'se-qr ' + className} aria-hidden="true">
      <span className="se-qr-svg" dangerouslySetInnerHTML={{ __html: svg }} />
      {logo ? <span className="se-qr-logo">{logo}</span> : null}
    </span>
  );
}
