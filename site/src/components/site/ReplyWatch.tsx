'use client';
// R43 (owner: "the answers give a notification"): while someone is signed in, a new answer from the team lands in the bell with
// its sound, on whatever page they are. The check is light: on arrival, when the tab comes back, and every 45 s while it is open.
// Messages sent as a guest on this device are joined to the account at the first sign-in, so the answer finds its owner.
import { useEffect } from 'react';
import { backend, live, useMe } from '@/lib/backend';
import { notify } from '@/lib/notes';

const KEY = 'se-replies';
type Seen = Record<string, number>;
const read = (): Seen | null => { try { const v = localStorage.getItem(KEY); return v ? JSON.parse(v) : null; } catch { return {}; } };
export default function ReplyWatch() {
  const [me] = useMe(), id = me?.id;
  useEffect(() => {
    if (!id || location.pathname.startsWith('/staff')) return;
    let off = false, busy = false;
    const look = async () => {
      if (off || busy || document.hidden) return; busy = true;
      try {
        const first = !read(), seen: Seen = read() || {}, list = await backend.threads();
        for (const t of list) {
          if (t.user !== id || t.status !== 'waiting' || t.at <= (seen[t.id] || 0)) continue; // 'waiting' = the team wrote last
          seen[t.id] = t.at;
          // the very first look on a device only learns what is already there from more than a day ago, it does not ring for it
          if (first && Date.now() - t.at > 864e5) continue;
          if (!off) notify({ id: 'reply-' + t.id + '-' + t.at, kind: 'info', t: 'The team replied', d: t.last.replace(/[*_]/g, '').slice(0, 90), href: '/account#messages' });
        }
        localStorage.setItem(KEY, JSON.stringify(seen));
      } catch { /* offline: next look */ } finally { busy = false; }
    };
    const start = window.setTimeout(async () => { if (live) await backend.claimGuest().catch(() => 0); void look(); }, 2500), iv = window.setInterval(look, 45000);
    const vis = () => { if (!document.hidden) void look(); };
    document.addEventListener('visibilitychange', vis);
    return () => { off = true; window.clearTimeout(start); window.clearInterval(iv); document.removeEventListener('visibilitychange', vis); };
  }, [id]);
  return null;
}
