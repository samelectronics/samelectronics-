'use client';
// R36 I1 (owner: "when sending anything, save it in the account and send a notification"): a message that leaves the
// site through a WhatsApp link (bulk quote, Partner card, order request, "Ask on WhatsApp") is logged in the notification
// centre, so the visitor can see what they sent and where the answer will come. A form that already logged its message
// (backend.send) is not logged twice, and the same link opened again within ten minutes is logged once.
import { useEffect } from 'react';
import { notify } from '@/lib/notes';
import { wasSent } from '@/lib/backend';

export default function WaLog() {
  useEffect(() => {
    const on = (e: MouseEvent) => {
      const a = (e.target as Element | null)?.closest?.('a[href*="wa.me"], a[href*="api.whatsapp.com"]') as HTMLAnchorElement | null;
      if (!a) return;
      let text = ''; try { text = new URL(a.href).searchParams.get('text') || ''; } catch { /* plain link */ }
      if (text && wasSent(text)) return;
      const first = (text.split('\n').find((l) => l.trim()) || '').replace(/[*_]/g, '').trim().slice(0, 70);
      notify({ id: 'wa-' + Math.floor(Date.now() / 600000) + '-' + first.length, kind: 'info', t: 'WhatsApp chat opened', d: first || 'We reply on WhatsApp. Messages sent on this site are saved in My Bench › Messages.', href: '/account#messages' });
    };
    document.addEventListener('click', on, true);
    return () => document.removeEventListener('click', on, true);
  }, []);
  return null;
}
