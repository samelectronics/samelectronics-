'use client';
// The same two buttons under everything a customer makes: save the branded PDF, or print it.
import React, { useState } from 'react';
import { T } from '@/components/site/ui';
import type { Paper } from '@/lib/paper';

export default function PaperActs({ paper, one, label }: { paper: () => Paper; /** only the download */ one?: boolean; label?: string }) {
  const [st, setSt] = useState<'' | 'busy' | 'ok' | 'err'>('');
  const run = async (how: 'downloadPaper' | 'printPaper') => { if (st === 'busy') return; setSt('busy'); try { const m = await import('@/lib/paper'); await m[how](paper()); setSt(how === 'downloadPaper' ? 'ok' : ''); } catch { setSt('err'); } window.setTimeout(() => setSt((x) => (x === 'busy' ? x : '')), 2600); };
  return (
    <span className="pa">
      <button type="button" className={'pa-b go' + (st ? ' ' + st : '')} disabled={st === 'busy'} onClick={() => run('downloadPaper')} aria-live="polite">
        <svg viewBox="0 0 24 24" aria-hidden="true">{st === 'ok' ? <path d="m5 12.5 4.5 4.5L19 7.5" /> : <><path className="ar" d="M12 4v11m-4.5-4.5L12 15l4.5-4.5" /><path d="M5 19.5h14" /></>}</svg>
        {T(st === 'busy' ? 'Preparing…' : st === 'ok' ? 'PDF saved' : st === 'err' ? 'Try again' : label || 'Download PDF')}
      </button>
      {one ? null : <button type="button" className="pa-b" onClick={() => run('printPaper')}><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M7 9V4h10v5M7 17H4.5v-6.5A1.5 1.5 0 0 1 6 9h12a1.5 1.5 0 0 1 1.5 1.5V17H17M7 14h10v6H7z" /></svg>{T('Print')}</button>}
    </span>
  );
}
