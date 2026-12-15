'use client';
// Owner (final round): "home hero: fast, fun, modern, bold techy moving fonts in the background, like the Shop header and
// the teardown ad". Four rows of huge outlined words drift in opposite directions behind the headline; one word per row
// lights up in brand yellow as a current runs through it. Decorative only (aria-hidden), in the visitor's language,
// paused off-screen and for reduced motion. Sits under the slab and the devices, never over text.
import React from 'react';
import { t } from '@/dc/runtime';

const ROWS = [
  ['Quality', 'Warranty', 'Price'],
  ['Display', 'Power & charging', 'Housing', 'Cameras'],
  ['Repairs', 'Worldwide', 'Quality', 'Warranty'],
  ['Price', 'Audio & sensors', 'Flex & small parts', 'Accessories'],
];

export default function HeroKinetic() {
  return (
    <div className="hk" aria-hidden="true">
      {ROWS.map((r, i) => {
        const words = r.map((w) => t(w));
        const run = words.concat(words, words);
        return (
          <div key={i} className={'hk-row r' + i}>
            <div className="hk-track">{[0, 1].map((h) => <span key={h} className="hk-set">{run.map((w, j) => <b key={j} className={(j + i) % 5 === 0 ? 'lit' : ''}>{w}<i>·</i></b>)}</span>)}</div>
          </div>
        );
      })}
    </div>
  );
}
