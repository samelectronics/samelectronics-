'use client';
// One e-mail chooser for the whole site: Gmail, Outlook, Yahoo and the mail app on this device, wherever a message can go by e-mail.
import React from 'react';
import { T } from '@/components/site/ui';

// owner (doc 1): "should we include Gmail, Outlook and Yahoo, the top e-mails together, then use that across every button that shows e-mail".
// The same four choices wherever a message can go by e-mail: Gmail, Outlook, Yahoo, or the app on this device.
const enc = encodeURIComponent;
const MAILS: { k: string; name: string; href: (s: string, b: string, to?: string) => string; ic: React.ReactNode }[] = [
  { k: 'gmail', name: 'Gmail', href: (s, b, to) => 'https://mail.google.com/mail/?view=cm&fs=1' + (to ? '&to=' + enc(to) : '') + '&su=' + enc(s) + '&body=' + enc(b),
    ic: <svg viewBox="0 0 24 24" width="22" height="22" aria-hidden="true"><rect x="2" y="5" width="20" height="14" rx="2.4" fill="#fff" stroke="#E0E3E7" /><path d="M2.6 6.4L12 13.6l9.4-7.2" fill="none" stroke="#EA4335" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round" /><path d="M3 6v12M21 6v12" stroke="#4285F4" strokeWidth="2.4" strokeLinecap="round" /><path d="M3 18v-2M21 18v-2" stroke="#34A853" strokeWidth="2.4" strokeLinecap="round" /></svg> },
  { k: 'outlook', name: 'Outlook', href: (s, b, to) => 'https://outlook.live.com/mail/0/deeplink/compose?' + (to ? 'to=' + enc(to) + '&' : '') + 'subject=' + enc(s) + '&body=' + enc(b),
    ic: <svg viewBox="0 0 24 24" width="22" height="22" aria-hidden="true"><rect x="2" y="3.5" width="20" height="17" rx="3" fill="#0A64C8" /><ellipse cx="11" cy="12" rx="4.6" ry="5" fill="#fff" /><ellipse cx="11" cy="12" rx="2.3" ry="2.9" fill="#0A64C8" /><path d="M16.4 8.4l4.6 3.2-4.6 3.2z" fill="#50A5F0" /></svg> },
  { k: 'yahoo', name: 'Yahoo', href: (s, b, to) => 'https://compose.mail.yahoo.com/?' + (to ? 'to=' + enc(to) + '&' : '') + 'subject=' + enc(s) + '&body=' + enc(b),
    ic: <svg viewBox="0 0 24 24" width="22" height="22" aria-hidden="true"><rect x="2" y="3.5" width="20" height="17" rx="3" fill="#6001D2" /><text x="12" y="16.2" textAnchor="middle" fontFamily="Space Grotesk, sans-serif" fontWeight="800" fontSize="12" fill="#fff">y!</text></svg> },
  { k: 'app', name: '', href: (s, b, to) => 'mailto:' + (to || '') + '?subject=' + enc(s) + '&body=' + enc(b),
    ic: <svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" strokeWidth="1.9" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="M4 6h16v12H4zM4 7l8 6 8-6" /></svg> },
];
export function MailChoices({ subject, body, to, onDone }: { subject: string; body: string; to?: string; onDone?: () => void }) {
  return (
    <span className="shs-mail" role="group" aria-label={T('E-mail')}>
      <small>{T('E-mail')}</small>
      {MAILS.map((m) => <a key={m.k} className={'m-' + m.k} href={m.href(subject, body, to)} target={m.k === 'app' ? undefined : '_blank'} rel="noopener noreferrer" onClick={onDone}>{m.ic}<b>{m.name || T('Mail app')}</b></a>)}
    </span>
  );
}
