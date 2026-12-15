// R9 · the visitor's notifications (the bell in the nav). Kept in this browser now; when the database is connected the same
// list also receives order, repair and stock messages from the Control Room (table 'notifications', see docs/SCHEMA.sql).
export type Note = { id: string; kind: 'order' | 'repair' | 'stock' | 'offer' | 'info'; t: string; d?: string; href?: string; at: number; read?: boolean };
const KEY = 'se-notes';
const read = (): Note[] => { try { return JSON.parse(localStorage.getItem(KEY) || '[]'); } catch { return []; } };
const write = (l: Note[]) => { try { localStorage.setItem(KEY, JSON.stringify(l.slice(0, 40))); } catch {} window.dispatchEvent(new CustomEvent('se:notes')); };
export const notes = (): Note[] => (typeof window === 'undefined' ? [] : read());
export function notify(n: Omit<Note, 'id' | 'at'> & { id?: string }) { const l = read(); if (n.id && l.some((x) => x.id === n.id)) return; write([{ ...n, id: n.id || 'n' + Date.now().toString(36), at: Date.now() }, ...l]); if (n.id !== 'welcome') import('./sound').then((m) => m.play('msg')).catch(() => {}); }

/** R11: the browser tab's icon shows a blinking yellow dot while there are unread notifications (seen from other tabs too). */
let fvBase: string | null = null, fvIv = 0, fvImg: HTMLImageElement | null = null, fvWant: (() => void) | null = null;
export function tabDot(unread: number) {
  if (typeof document === 'undefined') return;
  const links = Array.from(document.querySelectorAll<HTMLLinkElement>('link[rel~="icon"]'));
  if (!links.length) return; if (fvBase == null) fvBase = links[0].href;
  window.clearInterval(fvIv);
  const set = (href: string) => links.forEach((l) => { l.href = href; });
  const draw = (on: boolean, ph?: number): string | void => { const c = document.createElement('canvas'); c.width = c.height = 64; const x = c.getContext('2d'); if (!x) return; x.beginPath(); x.arc(30, 30, 29, 0, 7); x.fillStyle = '#F7C032'; x.fill(); /* R11e: the yellow round frame, like the logo on the site */ if (fvImg && fvImg.complete) { x.save(); x.beginPath(); x.arc(30, 30, 24.5, 0, 7); x.clip(); x.drawImage(fvImg, 4, 4, 52, 52); x.restore(); }
    /* R11b: a small red dot in the bottom-right corner, like an app badge; it never covers the logo */ x.beginPath(); x.arc(53, 53, 10, 0, 7); x.fillStyle = '#26282B'; x.fill();
    /* R12 (owner): new notifications = a yellow dot glowing softly in and out (never blinking); nothing new = grey */
    if (unread) { const k = 0.5 + 0.5 * Math.sin(ph ?? performance.now() / 420), gl = x.createRadialGradient(53, 53, 2, 53, 53, 11); gl.addColorStop(0, 'rgba(247,192,50,' + (0.55 + 0.45 * k).toFixed(2) + ')'); gl.addColorStop(1, 'rgba(247,192,50,0)'); x.fillStyle = gl; x.beginPath(); x.arc(53, 53, 11, 0, 7); x.fill(); x.beginPath(); x.arc(53, 53, 6.5, 0, 7); x.fillStyle = 'rgba(247,192,50,' + (0.6 + 0.4 * k).toFixed(2) + ')'; x.fill(); }
    else { x.beginPath(); x.arc(53, 53, 7, 0, 7); x.fillStyle = '#8C9096'; x.fill(); } /* R11d: grey = nothing new; blinking yellow = new notifications */ try { const u = c.toDataURL('image/png'); if (ph === undefined) set(u); return u; } catch {} };
  const go = () => { draw(true); if (!unread) return;
    /* speed: the glow cycle is drawn ONCE (8 frames) and the tab icon steps through them; it used to redraw and
       re-encode a PNG every 140 ms for as long as the page was open */
    const fr = Array.from({ length: 8 }, (_, i) => draw(true, (i / 8) * Math.PI * 2 - Math.PI / 2) || ''); let i = 0;
    fvIv = window.setInterval(() => { if (document.hidden) return; i = (i + 1) % fr.length; if (fr[i]) set(fr[i]); }, 350); };
  // owner R18 #37 ("sometimes the tab icon loses the logo, only a yellow circle"): never draw before the logo has really
  // loaded; the latest call wins once it has, and if the logo cannot load the site's own favicon is kept as it is
  fvWant = go;
  if (!fvImg) { fvImg = new Image(); fvImg.crossOrigin = 'anonymous'; fvImg.onload = () => fvWant && fvWant(); fvImg.onerror = () => { window.clearInterval(fvIv); if (fvBase) set(fvBase); }; fvImg.src = '/assets/se-logo-128.webp'; }
  else if (fvImg.complete && fvImg.naturalWidth > 0) go();
}
export const markRead = (id?: string) => write(read().map((x) => (!id || x.id === id ? { ...x, read: true } : x)));
export const clearNotes = () => write([]);
export function seedNotes() {
  // the first visit gets one friendly note so the bell is not empty
  notify({ id: 'welcome', kind: 'info', t: 'Welcome to Sam Electronics', d: 'Star parts or set a stock alert, and updates will land here.', href: '/account#notifications' });
}
