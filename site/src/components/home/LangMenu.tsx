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
        <svg className="se-lm-ic se-lm-ic5" width="26" height="26" viewBox="0 0 24 24" fill="none" aria-hidden="true">{/* R16 (owner: "unprofessional, cheap; I wanted premium, a letter of each language like calligraphy"): four scripts, Latin A, Arabic ع (Aref Ruqaa outline), Chinese 文 and Devanagari अ, in one rounded seal; the A carries the brand yellow */}<rect x="1.2" y="1.2" width="21.6" height="21.6" rx="6" stroke="currentColor" strokeWidth="1.1"/><path d="M12 3.5v17M3.5 12h17" stroke="currentColor" strokeOpacity=".28" strokeWidth=".7"/><path d="M4.12 11 6.02 3.8H8.38L10.28 11H8.88L8.49 9.42H5.91L5.52 11ZM6.23 8.16H8.17L7.29 4.65H7.11Z" fill="#F7C032"/><path d="M19.34 10.03 19.33 10.04Q19.36 10.01 19.36 9.96Q19.36 9.86 19.25 9.86Q19.21 9.86 19.14 9.89Q18.7 10 18.16 10.09Q17.62 10.19 17.08 10.19Q17.05 10.19 17.04 10.19Q17.02 10.19 16.99 10.19Q15.61 10.19 14.9 9.39Q14.86 9.34 14.83 9.28Q14.8 9.21 14.8 9.13Q14.8 9 14.87 8.85Q15.06 8.43 15.39 8.04Q15.72 7.66 16.06 7.36V7.37L16.3 7.15Q16.38 7.08 16.45 7.01Q16.52 6.94 16.59 6.89Q16.65 6.84 16.71 6.79Q16.77 6.74 16.84 6.68Q17.02 6.54 17.22 6.38Q17.43 6.22 17.51 6L17.86 5.12Q17.88 5.06 17.84 5.02Q17.81 4.99 17.76 4.99Q17.74 4.99 17.71 5.02Q17.54 5.19 17.34 5.32Q17.14 5.45 16.91 5.57V5.56Q16.81 5.61 16.72 5.64Q16.63 5.67 16.56 5.67Q16.41 5.67 16.3 5.57Q16.13 5.43 16.05 5.3Q15.96 5.18 15.91 4.96Q16.23 5 16.57 5.1Q16.65 5.12 16.69 5.04L17 4.05Q17.02 4 17 3.97Q16.98 3.94 16.94 3.93L16.79 3.9Q16.64 3.86 16.49 3.84Q16.35 3.81 16.17 3.8Q15.92 3.8 15.74 3.95Q15.57 4.1 15.46 4.32Q15.35 4.53 15.29 4.75Q15.24 4.98 15.24 5.23Q15.24 5.61 15.34 5.88Q15.43 6.15 15.61 6.36Q15.65 6.41 15.69 6.46Q15.72 6.51 15.76 6.56Q15.42 6.85 15.14 7.25Q14.86 7.65 14.64 8.1Q14.49 8.42 14.36 8.8Q14.24 9.17 14.24 9.59Q14.24 9.94 14.33 10.21Q14.42 10.49 14.57 10.69Q14.82 11.02 15.29 11.21Q15.76 11.4 16.28 11.4Q16.91 11.4 17.5 11.21Q18.09 11.01 18.57 10.7Q19.05 10.39 19.34 10.03Z" fill="currentColor"/><path d="M8.64 14.78 9.58 15.04Q9.13 16.43 8.38 17.43Q7.64 18.44 6.58 19.11Q5.53 19.79 4.13 20.2Q4.09 20.09 3.99 19.93Q3.89 19.77 3.78 19.61Q3.67 19.45 3.58 19.34Q4.93 19.01 5.92 18.42Q6.92 17.84 7.59 16.94Q8.26 16.05 8.64 14.78ZM5.7 14.84Q6.1 15.95 6.79 16.84Q7.48 17.74 8.49 18.37Q9.49 18.99 10.82 19.3Q10.72 19.39 10.61 19.55Q10.49 19.71 10.38 19.87Q10.28 20.03 10.21 20.15Q8.81 19.77 7.79 19.08Q6.77 18.39 6.05 17.39Q5.34 16.39 4.86 15.1ZM3.72 14.36H10.68V15.25H3.72ZM6.52 13.29 7.49 13Q7.65 13.27 7.8 13.59Q7.94 13.92 8.01 14.15L6.98 14.48Q6.93 14.25 6.79 13.91Q6.66 13.57 6.52 13.29Z" fill="currentColor"/><path d="M20.63 14.33V20.3H19V14.33H18.26V13.02H21.72V14.33ZM15.47 12.9Q16.21 12.9 16.68 13.14Q17.15 13.38 17.37 13.8Q17.58 14.21 17.58 14.74Q17.58 15.65 16.85 16.21Q16.11 16.76 14.68 16.86L14.46 15.65Q15.07 15.58 15.4 15.47Q15.73 15.36 15.87 15.2Q16 15.04 16 14.82Q16 14.53 15.81 14.38Q15.62 14.23 15.27 14.23Q14.91 14.23 14.56 14.33Q14.21 14.43 13.86 14.63L13.42 13.39Q13.85 13.16 14.37 13.03Q14.89 12.9 15.47 12.9ZM17.76 17.72Q17.76 18.67 17.16 19.2Q16.55 19.73 15.51 19.73Q14.73 19.73 14.1 19.42Q13.47 19.11 12.93 18.37Q12.39 17.64 11.88 16.37L13.15 15.75Q13.66 17.09 14.17 17.74Q14.67 18.38 15.31 18.38Q15.73 18.38 15.97 18.17Q16.21 17.96 16.21 17.56Q16.21 17.16 15.94 16.84Q15.66 16.52 15.18 16.24L15.93 15.92L16.73 15.9Q16.91 16.04 17.09 16.21Q17.27 16.39 17.39 16.58L17.49 16.79Q17.62 16.99 17.69 17.22Q17.76 17.45 17.76 17.72ZM17.83 16.17Q18.28 16.17 18.69 16.08Q19.11 15.99 19.5 15.78L19.57 17.14Q19.24 17.28 18.89 17.35Q18.54 17.42 18.17 17.42Q17.78 17.42 17.41 17.35Q17.03 17.28 16.72 17.19L16.54 16.2L16.68 16.04Q16.93 16.11 17.22 16.14Q17.5 16.17 17.83 16.17Z" fill="currentColor"/></svg>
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
