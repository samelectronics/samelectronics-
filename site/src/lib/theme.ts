// R32 F4 (owner: "dark system settings makes all pop-ups dark, light makes them all light"): pop-ups follow the device's
// light or dark setting, live, unless the visitor picks Light or Dark in Quick settings (stored as se-theme).
export type ThemePick = 'auto' | 'light' | 'dark';
export const themePick = (): ThemePick => { try { const t = localStorage.getItem('se-theme'); return t === 'dark' || t === 'light' ? t : 'auto'; } catch { return 'auto'; } };
const sysDark = () => typeof window !== 'undefined' && !!window.matchMedia && window.matchMedia('(prefers-color-scheme: dark)').matches;
export const applyTheme = () => { const p = themePick(); document.documentElement.dataset.theme = p === 'auto' ? (sysDark() ? 'dark' : 'light') : p; };
export const setTheme = (p: ThemePick) => { try { if (p === 'auto') localStorage.removeItem('se-theme'); else localStorage.setItem('se-theme', p); } catch { /* private mode */ } applyTheme(); };
export const watchTheme = () => {
  applyTheme(); if (!window.matchMedia) return () => {};
  const m = window.matchMedia('(prefers-color-scheme: dark)'), f = () => applyTheme();
  m.addEventListener?.('change', f); return () => m.removeEventListener?.('change', f);
};
/** runs in <head> before the page paints, so the first pop-up already has the right colours */
export const THEME_BOOT = "try{var t=localStorage.getItem('se-theme');document.documentElement.dataset.theme=(t==='dark'||t==='light')?t:(matchMedia('(prefers-color-scheme: dark)').matches?'dark':'light')}catch(e){}";
