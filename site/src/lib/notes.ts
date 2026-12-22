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
  // speed: the icon links are rewritten only when the picture really changes, and the visible-tab blink steps every 0.5 s
  let cur = '';
  const set = (href: string) => { if (href === cur) return; cur = href; links.forEach((l) => { l.href = href; }); };
  // owner R20 #9: while the visitor is on another tab the icon must NOT go grey or lose its dot: it blinks and shines to
  // pull them back (bright ring glow + a light sweep across the logo, dot kept). sh = sweep position 0..1, or -1 for none.
  // R22 #4 (owner: "no emoji, a more attractive icon, never white, a smooth shine running across it, the dot blinking like
  // lightning"): the round logo is printed onto the yellow disc (multiply), so its white paper turns brand yellow; a graphite
  // rim holds it; a soft diagonal light runs across; the badge carries a lightning bolt that flashes white-hot.
  // sh = shine position 0..1 (-1 none) · lit = warm halo 0..1 · bolt = lightning flash 0..1
  const draw = (on: boolean, ph?: number, sh = -1, lit = 0, bolt = 0): string | void => { const c = document.createElement('canvas'); c.width = c.height = 64; const x = c.getContext('2d'); if (!x) return;
    if (lit > 0) { const g = x.createRadialGradient(30, 30, 22, 30, 30, 32); g.addColorStop(0, 'rgba(255,219,110,' + (0.85 * lit).toFixed(2) + ')'); g.addColorStop(1, 'rgba(255,219,110,0)'); x.fillStyle = g; x.beginPath(); x.arc(30, 30, 32, 0, 7); x.fill(); }
    // R23 #3 (owner: "why is the tab logo gold now, bring back the old one, inspired by the logo before the footer"): the real round
    // logo is drawn as it is (white face, LED ring, graphite devices), no yellow print; only the light sweep runs across it
    if (fvImg && fvImg.complete) { x.drawImage(fvImg, 1, 1, 58, 58);
      if (sh >= 0) { x.save(); x.beginPath(); x.arc(30, 30, 28, 0, 7); x.clip(); const sx = -24 + sh * 108, g = x.createLinearGradient(sx - 18, 0, sx + 18, 40); g.addColorStop(0, 'rgba(255,255,255,0)'); g.addColorStop(0.5, 'rgba(255,236,170,.55)'); g.addColorStop(1, 'rgba(255,255,255,0)'); x.fillStyle = g; x.fillRect(0, 0, 64, 64); x.restore(); } }
    // the badge: a graphite coin; with news (or while away) a yellow lightning bolt that pulses, flashing white-hot on 'bolt'
    x.beginPath(); x.arc(52, 52, 11.5, 0, 7); x.fillStyle = '#26282B'; x.fill();
    if (unread || lit > 0) { const k = bolt > 0 ? 1 : 0.5 + 0.5 * Math.sin(ph ?? performance.now() / 420);
      if (bolt > 0) { const gl = x.createRadialGradient(52, 52, 3, 52, 52, 13); gl.addColorStop(0, 'rgba(255,236,150,' + (0.9 * bolt).toFixed(2) + ')'); gl.addColorStop(1, 'rgba(247,192,50,0)'); x.fillStyle = gl; x.beginPath(); x.arc(52, 52, 13, 0, 7); x.fill(); }
      x.beginPath(); x.moveTo(54.5, 42.5); x.lineTo(46.5, 53.5); x.lineTo(51.5, 53.5); x.lineTo(49.5, 61.5); x.lineTo(57.5, 50); x.lineTo(52.5, 50); x.closePath();
      x.fillStyle = bolt > 0.5 ? '#FFFBE6' : 'rgba(247,192,50,' + (0.55 + 0.45 * k).toFixed(2) + ')'; x.fill();
      if (bolt > 0.5) { x.lineWidth = 1.2; x.strokeStyle = '#F7C032'; x.stroke(); } }
    else { x.beginPath(); x.arc(52, 52, 5.5, 0, 7); x.fillStyle = '#8C9096'; x.fill(); }
    try { const u = c.toDataURL('image/png'); if (ph === undefined) set(u); return u; } catch {} };
  const go = () => { const rest = draw(true) || '';
    /* speed: the glow cycle is drawn ONCE (8 frames) and the tab icon steps through them; it used to redraw and
       re-encode a PNG every 140 ms for as long as the page was open */
    const fr = unread ? Array.from({ length: 8 }, (_, i) => draw(true, (i / 8) * Math.PI * 2 - Math.PI / 2) || '') : [];
    /* away frames (background tabs tick about once a second): shine sweeps across, then a bright blink, then rest */
    // away (background tabs tick about once a second): the light glides across in small steps, then a lightning double flash
    const away = [0, 0.16, 0.32, 0.5, 0.68, 0.84, 1].map((q) => draw(true, Math.PI / 2, q, 0.6))
      .concat([draw(true, Math.PI / 2, -1, 1, 1), draw(true, -Math.PI / 2, -1, 0.1, 0), draw(true, Math.PI / 2, -1, 1, 1), draw(true, Math.PI / 2, -1, 0.4, 0.3)]).map((u) => u || rest);
    let i = 0, j = 0, was = false;
    fvIv = window.setInterval(() => { if (document.hidden) { was = true; j = (j + 1) % away.length; if (away[j]) set(away[j]); return; }
      if (was) { was = false; set(fr[0] || rest); } if (!fr.length) return; i = (i + 1) % fr.length; if (fr[i]) set(fr[i]); }, 500); };
  // owner R18 #37 ("sometimes the tab icon loses the logo, only a yellow circle"): never draw before the logo has really
  // loaded; the latest call wins once it has, and if the logo cannot load the site's own favicon is kept as it is
  fvWant = go;
  if (!fvImg) { fvImg = new Image(); fvImg.crossOrigin = 'anonymous'; fvImg.onload = () => fvWant && fvWant(); fvImg.onerror = () => { window.clearInterval(fvIv); if (fvBase) set(fvBase); }; fvImg.src = '/assets/se-logo-128.webp'; }
  else if (fvImg.complete && fvImg.naturalWidth > 0) go();
}
export const markRead = (id?: string) => write(read().map((x) => (!id || x.id === id ? { ...x, read: true } : x)));
export const clearNotes = () => write([]);
export const dropNote = (id: string) => write(read().filter((n) => n.id !== id));
export function seedNotes() {
  // the first visit gets one friendly note so the bell is not empty
  notify({ id: 'welcome', kind: 'info', t: 'Welcome to Sam Electronics', d: 'Star parts or set a stock alert, and updates will land here.', href: '/account#notifications' });
}
