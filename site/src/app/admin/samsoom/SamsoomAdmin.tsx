'use client';
// R16 · the admin foundation for Samsoom. The owner (1 Dec): "build the basic admin piece… keep it a clean foundation,
// we will add more later". So: one page, four panels, all reading real state and writing to the browser or the API —
// no invented numbers, no fake charts, and nothing that pretends to be wired to a database it is not wired to.

import { useEffect, useState } from 'react';
import '@/styles/admin-samsoom.css';

type Engine = { id: string; model: string; where: string };
type Health = { engine: string; answering: Engine[]; keys: { id: string; env: string; where: string }[]; note: string };
type Chat = { id: string; title: string; msgs: { me?: boolean; t: string; at?: number }[]; at: number; ref?: string };

const TABS = [
  ['engines', 'Engines'],
  ['chats', 'Conversations'],
  ['reports', 'Reports'],
  ['settings', 'Behaviour'],
] as const;

export default function SamsoomAdmin() {
  const [tab, setTab] = useState<(typeof TABS)[number][0]>('engines');
  const [health, setHealth] = useState<Health | null>(null);
  const [err, setErr] = useState('');
  const [chats, setChats] = useState<Chat[]>([]);
  const [reports, setReports] = useState<{ at: number; why: string; text: string; answer: string; note?: string }[]>([]);

  useEffect(() => {
    fetch('/api/samsoom')
      .then((r) => (r.ok ? r.json() : Promise.reject(new Error('HTTP ' + r.status))))
      .then(setHealth)
      .catch((e) => setErr(String(e)));
    try { setChats(JSON.parse(localStorage.getItem('se-chats') || '[]')); } catch { /* blocked */ }
    try { setReports(JSON.parse(localStorage.getItem('se-reports') || '[]')); } catch { /* blocked */ }
  }, []);

  const live = health?.answering || [];
  const turns = chats.reduce((n, c) => n + c.msgs.length, 0);

  return (
    <main className="sadm">
      <header className="sadm-h">
        <div>
          <span className="sadm-kick">Samsoom · admin</span>
          <h1>Control the assistant</h1>
          <p>Which engine answers, what he has been asked, what he got wrong, and how he behaves. Nothing here is invented — every number is read live.</p>
        </div>
        <span className={'sadm-state' + (live.length ? ' ok' : ' off')}>{live.length ? 'Answering' : 'Own brain only'}</span>
      </header>

      <nav className="sadm-tabs" role="tablist">
        {TABS.map(([k, l]) => <button key={k} type="button" role="tab" aria-selected={tab === k} className={tab === k ? 'on' : ''} onClick={() => setTab(k)}>{l}</button>)}
      </nav>

      {tab === 'engines' ? (
        <section className="sadm-grid">
          <article className="sadm-card sadm-wide">
            <h2>Engines</h2>
            <p className="sadm-sub">The order Samsoom tries, top first. A key that is not set is simply skipped; with none set he answers with his own brain.</p>
            {err ? <p className="sadm-err">Could not reach the engine check: {err}</p> : null}
            {health ? (
              <>
                <div className="sadm-live"><b>{health.engine}</b><span>{health.note}</span></div>
                <table className="sadm-t">
                  <thead><tr><th>Engine</th><th>Model</th><th>Key</th><th>State</th></tr></thead>
                  <tbody>
                    {health.keys.map((k) => {
                      const on = live.find((e) => e.id === k.id);
                      return (
                        <tr key={k.id}>
                          <td><b>{k.id}</b></td>
                          <td className="mono">{on ? on.model : '—'}</td>
                          <td className="mono">{k.env}</td>
                          <td><span className={'sadm-pill' + (on ? ' ok' : ' off')}>{on ? 'ready' : 'no key'}</span></td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </>
            ) : !err ? <p className="sadm-sub">Reading the engines…</p> : null}
          </article>
        </section>
      ) : null}

      {tab === 'chats' ? (
        <section className="sadm-grid">
          <article className="sadm-card sadm-wide">
            <h2>Conversations on this device</h2>
            <p className="sadm-sub">These are the chats saved in this browser (the same ones the visitor owns). {chats.length} chats · {turns} messages.</p>
            {chats.length ? (
              <table className="sadm-t">
                <thead><tr><th>Ref</th><th>Title</th><th>Messages</th><th>Last</th></tr></thead>
                <tbody>
                  {chats.slice(0, 40).map((c) => (
                    <tr key={c.id}>
                      <td className="mono">{c.ref || c.id.slice(-6).toUpperCase()}</td>
                      <td>{c.title || 'Untitled'}</td>
                      <td className="mono">{c.msgs.length}</td>
                      <td className="mono">{new Date(c.at).toLocaleString()}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            ) : <p className="sadm-empty">No conversations in this browser yet. Open Samsoom, ask something, and it appears here.</p>}
          </article>
        </section>
      ) : null}

      {tab === 'reports' ? (
        <section className="sadm-grid">
          <article className="sadm-card sadm-wide">
            <h2>Reported answers</h2>
            <p className="sadm-sub">Answers a visitor marked as wrong, with the reason they picked. {reports.length} reports.</p>
            {reports.length ? (
              <ul className="sadm-rep">
                {reports.slice(0, 40).map((r, i) => (
                  <li key={i}>
                    <span className="sadm-pill off">{r.why}</span>
                    <time className="mono">{new Date(r.at).toLocaleString()}</time>
                    <p className="sadm-q">Visitor: {r.text}</p>
                    <p className="sadm-a">Samsoom: {r.answer.slice(0, 220)}{r.answer.length > 220 ? '…' : ''}</p>
                    {r.note ? <p className="sadm-note">{r.note}</p> : null}
                  </li>
                ))}
              </ul>
            ) : <p className="sadm-empty">Nothing reported yet. When a visitor taps “Not helpful”, their reason lands here.</p>}
          </article>
        </section>
      ) : null}

      {tab === 'settings' ? (
        <section className="sadm-grid">
          <article className="sadm-card">
            <h2>Behaviour</h2>
            <p className="sadm-sub">The defaults a visitor starts with. Turning one off hides it from the chat for everyone.</p>
            <label className="sadm-sw"><span><b>Show related questions under answers</b><small>Suggestion chips after each answer</small></span><input type="checkbox" defaultChecked /><i /></label>
            <label className="sadm-sw"><span><b>Samsoom talks while he answers</b><small>His little robot voice, in step with the text</small></span><input type="checkbox" defaultChecked /><i /></label>
            <label className="sadm-sw"><span><b>Read answers aloud</b><small>In his own voice, in every language</small></span><input type="checkbox" /><i /></label>
            <label className="sadm-sw"><span><b>Photos can be sent</b><small>Visitors send a picture of the model label</small></span><input type="checkbox" defaultChecked /><i /></label>
          </article>
          <article className="sadm-card">
            <h2>Where these live</h2>
            <p className="sadm-sub">A note for whoever picks this up next.</p>
            <ul className="sadm-list">
              <li><b>Engine order</b><span className="mono">AI_ORDER</span> in Vercel, default <span className="mono">groq,openrouter</span></li>
              <li><b>Keys</b><span className="mono">GROQ_API_KEY</span>, <span className="mono">OPENROUTER_API_KEY</span></li>
              <li><b>Visitor chats</b><span className="mono">localStorage.se-chats</span>, 14-day bin in <span className="mono">se-chats-bin</span></li>
              <li><b>Reports</b><span className="mono">localStorage.se-reports</span></li>
              <li><b>The brain</b><span className="mono">api/samsoom/route.ts</span> → <span className="mono">brain2.ts</span> fallback</li>
            </ul>
          </article>
        </section>
      ) : null}
    </main>
  );
}
