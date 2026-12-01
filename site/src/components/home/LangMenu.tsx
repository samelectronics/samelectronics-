'use client';
// R7-G: the quick language menu (nav and footer). One button with the current language; it opens a short list of all
// five, each in its own script. Picking one goes through the language pop-up like before (window.seI18n.set).
// Styles in src/styles/dc-base.css (.se-lm).
import React, { useEffect, useRef, useState } from 'react';
import { LANGS, RANK, langLabel, type Lang } from '@/i18n/lang';
import { prefs, setPrefs, type Currency } from '@/lib/prefs';

const CODE: Record<Lang, string> = { en: 'EN', ar: 'ع', es: 'ES', fr: 'FR', fa: 'فا', ru: 'RU', hi: 'हि', ur: 'اُر', tl: 'TL', ml: 'മ', ca: 'CA', de: 'DE', it: 'IT', pt: 'PT', ro: 'RO', zh: '中', gl: 'GL', eu: 'EU', sw: 'SW', am: 'አ', ha: 'HA', yo: 'YO', om: 'OM', ig: 'IG' };

export default function LangMenu({ up = false, dark = false }: { up?: boolean; dark?: boolean }) {
  const [cur, setCur] = useState<Lang>('en'), [open, setOpen] = useState(false), [tab, setTab] = useState<'lang' | 'set'>('lang'), [, bump] = useState(0), box = useRef<HTMLSpanElement>(null);
  useEffect(() => {
    const read = () => setCur(((window.seI18n && window.seI18n.lang()) || 'en') as Lang);
    read();
    const on = (e: Event) => setCur(((e as CustomEvent).detail || 'en') as Lang);
    const out = (e: PointerEvent) => { if (box.current && !box.current.contains(e.target as Node)) setOpen(false); };
    const esc = (e: KeyboardEvent) => { if (e.key === 'Escape') setOpen(false); };
    window.addEventListener('se:lang', on); document.addEventListener('pointerdown', out); document.addEventListener('keydown', esc);
    return () => { window.removeEventListener('se:lang', on); document.removeEventListener('pointerdown', out); document.removeEventListener('keydown', esc); };
  }, []);
  const tr = (x: string) => (typeof window !== 'undefined' && window.seI18n ? window.seI18n.t(x) : x);
  const P = typeof window !== 'undefined' ? prefs() : { sound: { on: false, vol: 0.3, pack: 'classic' as const }, currency: 'AED' as Currency };
  const ranked = RANK.map((id) => LANGS.find((x) => x.id === id)!).filter(Boolean);
  const pick = (l: Lang) => { setOpen(false); if (l !== cur && window.seI18n) window.seI18n.set(l); };
  return (
    <span ref={box} className={'se-lm' + (up ? ' up' : '') + (dark ? ' dark' : '') + (open ? ' open' : '')} data-no-i18n="">
      <button type="button" className="se-lm-btn" aria-haspopup="dialog" aria-expanded={open} aria-label="Language" onClick={() => { setOpen((o) => !o); setTab('lang'); }}>
        {/* R12 (owner): language has its own clean globe; settings got their own gear button next to it */}
        <svg className="se-lm-ic se-lm-ic8" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">{/* Nov (doc 4): not another globe: the Arabic ain (outlined from the site's own Arabic font) and a Latin A meeting inside the ring */}<circle cx="12" cy="12" r="9.6" /><g transform="translate(.7 0)"><path d="M7.53 17.5Q5.9 17.5 5 16.74Q4.1 15.98 4.1 14.59Q4.1 13.71 4.61 13.01Q5.12 12.3 6.24 11.76V11.71Q5.54 11.28 5.22 10.76Q4.91 10.24 4.91 9.58Q4.91 9.07 5.08 8.58Q5.26 8.1 5.6 7.72Q5.94 7.35 6.43 7.12Q6.92 6.9 7.53 6.9Q8.36 6.9 8.94 7.28Q9.52 7.66 9.88 8.28L8.68 9.34Q8.44 8.95 8.11 8.76Q7.79 8.58 7.31 8.58Q6.71 8.58 6.36 8.83Q6.02 9.09 6.02 9.59Q6.02 10.62 7.69 10.62Q8 10.62 8.36 10.59Q8.72 10.56 9.15 10.48L10.05 10.32L10.31 11.86L8.84 12.11Q7.02 12.41 6.18 12.94Q5.34 13.46 5.34 14.31V14.45Q5.34 15.15 5.92 15.49Q6.5 15.82 7.53 15.82Q8.34 15.82 9.13 15.54Q9.91 15.25 10.48 14.73L11.32 16.05Q10.62 16.73 9.62 17.11Q8.63 17.5 7.53 17.5Z" fill="currentColor" stroke="none" /><path d="M13.3 16.8l2.5-6.8 2.5 6.8M14.2 14.4h3.2" strokeWidth="1.7" /></g></svg>
        <b lang={cur}>{CODE[cur]}</b>
        <svg className="chev" width="10" height="10" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.6" aria-hidden="true"><path d="M6 9l6 6 6-6" /></svg>
      </button>
      <button type="button" className="se-lm-gear" aria-label="Settings" title="Settings" onClick={() => { setOpen((o) => !(o && tab === 'set')); setTab('set'); }}>
        <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><circle cx="12" cy="12" r="3.2" /><path d="M19.4 15a1.7 1.7 0 0 0 .3 1.8l.1.1a2 2 0 1 1-2.8 2.8l-.1-.1a1.7 1.7 0 0 0-1.8-.3 1.7 1.7 0 0 0-1 1.5V21a2 2 0 1 1-4 0v-.1a1.7 1.7 0 0 0-1.1-1.5 1.7 1.7 0 0 0-1.8.3l-.1.1a2 2 0 1 1-2.8-2.8l.1-.1a1.7 1.7 0 0 0 .3-1.8 1.7 1.7 0 0 0-1.5-1H3a2 2 0 1 1 0-4h.1a1.7 1.7 0 0 0 1.5-1.1 1.7 1.7 0 0 0-.3-1.8l-.1-.1a2 2 0 1 1 2.8-2.8l.1.1a1.7 1.7 0 0 0 1.8.3H9a1.7 1.7 0 0 0 1-1.5V3a2 2 0 1 1 4 0v.1a1.7 1.7 0 0 0 1 1.5 1.7 1.7 0 0 0 1.8-.3l.1-.1a2 2 0 1 1 2.8 2.8l-.1.1a1.7 1.7 0 0 0-.3 1.8V9a1.7 1.7 0 0 0 1.5 1H21a2 2 0 1 1 0 4h-.1a1.7 1.7 0 0 0-1.5 1z" /></svg>
      </button>
      {open ? (
        <span className="se-lm-list se-qs" role="dialog" aria-label="Quick settings">
          {/* R10 B7: one smart button, two tabs. No half-cut settings box under the list any more. */}
          <span className="se-qs-tabs" role="tablist">
            <button type="button" role="tab" aria-selected={tab === 'lang'} className={tab === 'lang' ? 'on' : ''} onClick={() => setTab('lang')}>{tr('Language')}</button>
            <button type="button" role="tab" aria-selected={tab === 'set'} className={tab === 'set' ? 'on' : ''} onClick={() => setTab('set')}>{tr('Settings')}</button>
          </span>
          {tab === 'lang' ? (
            <span className="se-qs-langs" role="listbox" aria-label="Language">
              {ranked.map((l) => (
                <button key={l.id} type="button" role="option" aria-selected={l.id === cur} className={l.id === cur ? 'on' : ''} lang={l.id} onClick={() => pick(l.id)}>
                  <b dir="auto">{l.name}</b>
                  <small lang={cur}>{langLabel(l.id, cur)}</small>
                </button>
              ))}
            </span>
          ) : (
            <span className="se-qs-set">
              <span className="se-qs-row"><span>{tr('Sounds')}</span><button type="button" className={'se-qs-sw' + (P.sound.on ? ' on' : '')} aria-pressed={P.sound.on} onClick={() => { setPrefs({ sound: { ...P.sound, on: !P.sound.on } }); bump((n) => n + 1); }}><i /></button></span>
              {/* owner (16 Nov): pop-ups are white; anyone who prefers them dark can switch here */}
              <span className="se-qs-row"><span>{tr('Pop-ups')}</span><span className="se-qs-seg">{(['light', 'dark'] as const).map((m) => <button key={m} type="button" className={(typeof document !== 'undefined' && (document.documentElement.dataset.theme || 'light') === m) ? 'on' : ''} onClick={() => { document.documentElement.dataset.theme = m; try { localStorage.setItem('se-theme', m); } catch { /* */ } bump((n) => n + 1); }}>{tr(m === 'light' ? 'Light' : 'Dark')}</button>)}</span></span>
              <span className="se-qs-row"><span>{tr('Currency')}</span><span className="se-qs-seg">{(['AED', 'USD', 'EUR'] as Currency[]).map((c) => <button key={c} type="button" className={P.currency === c ? 'on' : ''} onClick={() => { setPrefs({ currency: c }); bump((n) => n + 1); }}>{c}</button>)}</span></span>
              <button type="button" className="se-qs-link" onClick={() => { setOpen(false); window.dispatchEvent(new CustomEvent('se:settings')); }}>{tr('More settings')} <em>→</em></button>
            </span>
          )}
        </span>
      ) : null}
    </span>
  );
}
