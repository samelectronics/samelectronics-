'use client';
// R7-G: the quick language menu (nav and footer). One button with the current language; it opens a short list of all
// five, each in its own script. Picking one goes through the language pop-up like before (window.seI18n.set).
// Styles in src/styles/dc-base.css (.se-lm).
import React, { useEffect, useRef, useState } from 'react';
import { LANGS, RANK, langLabel, type Lang } from '@/i18n/lang';
import { prefs, setPrefs, type Currency } from '@/lib/prefs';

const CODE: Record<Lang, string> = { en: 'EN', ar: 'ع', es: 'ES', fr: 'FR', fa: 'فا', ru: 'RU', hi: 'हि', ur: 'اُر', tl: 'TL', ml: 'മ', ca: 'CA', de: 'DE', it: 'IT', pt: 'PT', ro: 'RO', zh: '中', gl: 'GL', eu: 'EU', sw: 'SW', am: 'አ', ha: 'HA', yo: 'YO', om: 'OM', ig: 'IG' };

/* Mixed-script globe: six writing systems laid over a lit half-sphere (owner: "NOT JUST 2", UC39). Readable at nav size. */
function LangGlobe() {
  return (
    <svg className="se-lm-ic se-lm-globe" width="30" height="30" viewBox="0 0 32 32" aria-hidden="true">
      <defs>
        <radialGradient id="lgS" cx="34%" cy="28%" r="80%"><stop offset="0" stopColor="#FFE08A" /><stop offset=".55" stopColor="#F7C032" /><stop offset="1" stopColor="#B8860B" /></radialGradient>
        <clipPath id="lgC"><circle cx="16" cy="16" r="14" /></clipPath>
      </defs>
      <circle cx="16" cy="16" r="14" fill="url(#lgS)" />
      <g clipPath="url(#lgC)" fill="none" stroke="#26282B" strokeOpacity=".28" strokeWidth=".7">
        <ellipse cx="16" cy="16" rx="6.2" ry="14" /><ellipse cx="16" cy="16" rx="11.5" ry="14" />
        <path d="M2 16h28M3.6 9.5q12.4 3.2 24.8 0M3.6 22.5q12.4-3.2 24.8 0" />
      </g>
      <g clipPath="url(#lgC)" fill="#26282B" fontWeight="800" textAnchor="middle" fontFamily="'Space Grotesk','IBM Plex Sans Arabic','Noto Sans','Noto Sans SC','Noto Sans Devanagari','Noto Sans Ethiopic',sans-serif">
        <text x="7.6" y="14.5" fontSize="9" transform="translate(7.6 14.5) scale(0.8 1.0) translate(-7.6 -14.5)">A</text>
        <text x="24.6" y="13.5" fontSize="9" transform="translate(24.6 13.5) scale(0.79 0.99) translate(-24.6 -13.5)">ع</text>
        <text x="16" y="19.5" fontSize="9.5" transform="translate(16 19.5) scale(1.0 0.98) translate(-16 -19.5)">中</text>
        <text x="9" y="25.5" fontSize="7.2" transform="translate(9 25.5) scale(0.87 0.85) translate(-9 -25.5)">हि</text>
        <text x="23.6" y="25.2" fontSize="7.6" transform="translate(23.6 25.2) scale(0.84 0.86) translate(-23.6 -25.2)">Я</text>
        <text x="16" y="8" fontSize="6" opacity=".85" transform="translate(16 8) scale(1.0 0.9) translate(-16 -8)">አ</text>
        <text x="16" y="27.6" fontSize="5.2" opacity=".8" transform="translate(16 27.6) scale(1.0 0.77) translate(-16 -27.6)">Ж</text>
      </g>
      <circle cx="16" cy="16" r="14" fill="none" stroke="#26282B" strokeOpacity=".55" strokeWidth="1" />
      <ellipse cx="10" cy="5.5" rx="5" ry="2" fill="#fff" opacity=".2" transform="rotate(-32 10 5.5)" />
    </svg>
  );
}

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
        <LangGlobe />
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
