'use client';
// Admin (English only, not indexed): every product the shop rules keep off the shelf (SHOP_PLAN_R17 S-10b/c), with the
// reason, so the team can fix the grade or maker in Daftra / the Control Room. Fixed products return to the shop by themselves.
import { useEffect, useState } from 'react';
import { hiddenByRules } from '@/lib/catalog';

type Row = ReturnType<typeof hiddenByRules>[number];

const css = `
.hdl{min-height:100vh;background:#F2F3F4;color:#26282B;font:400 14.5px/1.5 Inter,system-ui,sans-serif;padding:110px 24px 80px}
.hdl-in{max-width:1120px;margin:0 auto}
.hdl h1{font:750 34px/1.1 'Space Grotesk',Inter,sans-serif;margin:0 0 8px}
.hdl p{max-width:720px;color:#4A4E54;margin:0 0 20px}
.hdl-sum{display:flex;flex-wrap:wrap;gap:8px;margin-bottom:16px}
.hdl-sum span{background:#fff;border-radius:99px;padding:6px 12px;box-shadow:inset 0 0 0 1.5px #DDE0E4;font-weight:600;font-size:13px}
.hdl-t{width:100%;border-collapse:collapse;background:#fff;border-radius:16px;overflow:hidden;box-shadow:0 18px 40px -28px rgba(0,0,0,.35)}
.hdl-t th,.hdl-t td{text-align:left;padding:10px 14px;border-top:1px solid #ECEDEF;vertical-align:top}
.hdl-t th{background:#26282B;color:#fff;font:700 11px 'JetBrains Mono',monospace;letter-spacing:.12em;border-top:0}
.hdl-t code{font:500 12px 'JetBrains Mono',monospace;color:#5A5E64}
.hdl-none{background:#fff;border-radius:16px;padding:24px;font-weight:600}
.hdl-wrap{overflow-x:auto;border-radius:16px}
`;

export default function HiddenList() {
  const [rows, setRows] = useState<Row[] | null>(null);
  useEffect(() => {
    const load = () => { const r = hiddenByRules(); if (r.length || (window as unknown as { SE_DATA?: unknown }).SE_DATA) setRows(r); };
    load(); window.addEventListener('se:catalog', load); const t = window.setInterval(load, 1500);
    return () => { window.removeEventListener('se:catalog', load); window.clearInterval(t); };
  }, []);
  const why = rows ? Array.from(rows.reduce((m, r) => m.set(r.why, (m.get(r.why) || 0) + 1), new Map<string, number>())) : [];
  return (
    <main className="hdl">
      <style>{css}</style>
      <div className="hdl-in">
        <h1>Hidden by shop rules</h1>
        <p>These products break a rule (Apple screens are only Original, GX or Incell · GX is for Apple only · Incell is a screen grade only), so the shop does not show them. Fix the grade or maker and they come back by themselves.</p>
        {rows === null ? <div className="hdl-none">Loading the catalogue…</div> : !rows.length ? <div className="hdl-none">Nothing is hidden. Every product follows the rules.</div> : (
          <>
            <div className="hdl-sum"><span>{rows.length} hidden</span>{why.map(([w, n]) => <span key={w}>{n} · {w}</span>)}</div>
            <div className="hdl-wrap"><table className="hdl-t">
              <thead><tr><th>PRODUCT</th><th>MODEL</th><th>GRADE</th><th>MAKER</th><th>WHY</th></tr></thead>
              <tbody>{rows.map((r) => <tr key={r.id}><td>{r.title}<br /><code>{r.id}</code></td><td>{r.model}</td><td>{r.grade}</td><td>{r.maker || '—'}</td><td>{r.why}</td></tr>)}</tbody>
            </table></div>
          </>
        )}
      </div>
    </main>
  );
}
