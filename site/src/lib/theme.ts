// R32 F4: pop-ups can follow the device's light or dark setting. R33 G9 (owner: "on default the system is light, not dark;
// auto should be a manual option to turn on, not the default"): with nothing stored the site is LIGHT. Auto (follow the
// device) and Dark are choices the visitor makes in Quick settings (stored as se-theme = 'auto' | 'dark'; light is the default).
export type ThemePick = 'auto' | 'light' | 'dark';
export const themePick = (): ThemePick => { try { const t = localStorage.getItem('se-theme'); return t === 'dark' || t === 'auto' ? t : 'light'; } catch { return 'light'; } };
const sysDark = () => typeof window !== 'undefined' && !!window.matchMedia && window.matchMedia('(prefers-color-scheme: dark)').matches;
export const applyTheme = () => { const p = themePick(); document.documentElement.dataset.theme = p === 'auto' ? (sysDark() ? 'dark' : 'light') : p; };
export const setTheme = (p: ThemePick) => { try { if (p === 'light') localStorage.removeItem('se-theme'); else localStorage.setItem('se-theme', p); } catch { /* private mode */ } applyTheme(); };
export const watchTheme = () => {
  applyTheme(); if (!window.matchMedia) return () => {};
  const m = window.matchMedia('(prefers-color-scheme: dark)'), f = () => applyTheme();
  m.addEventListener?.('change', f); return () => m.removeEventListener?.('change', f);
};
/** runs in <head> before the page paints, so the first pop-up already has the right colours */
export const THEME_BOOT = "try{var t=localStorage.getItem('se-theme');document.documentElement.dataset.theme=t==='dark'?'dark':t==='auto'?(matchMedia('(prefers-color-scheme: dark)').matches?'dark':'light'):'light'}catch(e){}";
