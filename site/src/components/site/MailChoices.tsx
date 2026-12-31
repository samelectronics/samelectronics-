'use client';

import { useEffect, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import { T } from '@/components/site/ui';
import BrandLogo from '@/components/site/BrandLogo';

type Draft = { subject: string; body: string; to?: string };
// the message is written with WhatsApp markup (*bold*): an e-mail shows it as plain text, so the asterisks go
const plain = (b: string) => b.replace(/\*([^*\n]+)\*/g, '$1').replace(/\*{2,}/g, '').replace(/[ \t]+\n/g, '\n');
type Mail = { id: string; name: string; logo: string; endpoint: string; subjectParam?: string };

const MAILS: Mail[] = [
  { id: 'gmail', name: 'Gmail', logo: 'gmail', endpoint: 'https://mail.google.com/mail/?view=cm&fs=1', subjectParam: 'su' },
  { id: 'outlook', name: 'Outlook', logo: 'outlook', endpoint: 'https://outlook.live.com/mail/0/deeplink/compose' },
  { id: 'yahoo', name: 'Yahoo Mail', logo: 'yahoo', endpoint: 'https://compose.mail.yahoo.com/' },
];
const OTHER_MAILS: Mail[] = [
  { id: 'outlook-work', name: 'Outlook for work or school', logo: 'outlook', endpoint: 'https://outlook.office.com/mail/deeplink/compose' },
  { id: 'app', name: 'Mail app', logo: 'mail-app', endpoint: 'mailto:' },
];

function draftLink(mail: Mail, draft: Draft) {
  const subject = encodeURIComponent(draft.subject);
  const body = encodeURIComponent(draft.body);
  const recipient = encodeURIComponent(draft.to || '');
  if (mail.id === 'app') return `mailto:${recipient.replace('%40', '@')}?subject=${subject}&body=${body}`;
  const separator = mail.endpoint.includes('?') ? '&' : '?';
  return mail.endpoint + separator + (recipient ? 'to=' + recipient + '&' : '') + (mail.subjectParam || 'subject') + '=' + subject + '&body=' + body;
}

const providerLogo = (name: string) => <img className="mc-provider-logo" src={'/assets/mail/' + name + '.webp'} alt="" />;
const arrow = <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" aria-hidden="true"><path d="M9 6l6 6-6 6" /></svg>;

export function MailChoices({ subject, body, to, onDone, triggerClassName, label }: Draft & { onDone?: () => void; triggerClassName?: string; label?: string }) {
  const [draft, setDraft] = useState<Draft | null>(null);
  const [other, setOther] = useState(false);
  const [pick, setPick] = useState<Mail | null>(null);
  const [copied, setCopied] = useState(false);
  const trigger = useRef<HTMLButtonElement>(null);
  const heading = useRef<HTMLHeadingElement>(null);

  function close() {
    setDraft(null);
    setOther(false);
    setPick(null);
    setCopied(false);
    trigger.current?.focus();
  }

  useEffect(() => {
    if (!draft) return;
    heading.current?.focus();
    const back = (event: KeyboardEvent) => {
      if (event.key !== 'Escape') return;
      event.stopPropagation();
      setCopied(false);
      if (pick) setPick(null);
      else if (other) setOther(false);
      else close();
    };
    window.addEventListener('keydown', back, true);
    return () => window.removeEventListener('keydown', back, true);
  }, [draft, other, pick]);

  async function copyDraft() {
    if (!draft) return;
    try {
      await navigator.clipboard.writeText(draft.body);
      setCopied(true);
    } catch { /* The full draft remains selectable in the preview. */ }
  }

  return (
    <>
      <button ref={trigger} type="button" className={triggerClassName || 'mc-btn'} onClick={() => setDraft({ subject, body: plain(body), to })} aria-haspopup="dialog">
        <BrandLogo k="mail" />
        <b>{T(label || (triggerClassName ? 'Choose your e-mail' : 'E-mail'))}</b>
      </button>
      {draft ? createPortal(
        <div className="mc-veil" role="dialog" aria-modal="true" aria-label={T('Choose your e-mail')} onClick={(event) => { if (event.target === event.currentTarget) close(); }}>
          <div className="mc">
            <button type="button" className="mc-x" aria-label={T('Close')} onClick={close}><svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" aria-hidden="true"><path d="M6 6l12 12M18 6L6 18" /></svg></button>
            {pick ? (
              <>
                <h2 ref={heading} tabIndex={-1} className="mc-h">{providerLogo(pick.logo)}{T(pick.name)} · {T('Preview')}</h2>
                <span className="mc-meta">
                  {draft.to ? <span><small>{T('To')}</small><b dir="ltr" data-no-i18n="">{draft.to}</b></span> : null}
                  <span><small>{T('Subject')}</small><b dir="auto" data-no-i18n="">{draft.subject}</b></span>
                </span>
                <pre className="mc-msg" dir="auto" data-no-i18n="">{draft.body}</pre>
                {copied ? <small className="mc-note" role="status">{T('We copied your message. If your e-mail opens empty, paste it.')}</small> : null}
                <span className="mc-acts">
                  <button type="button" className="mc-b" onClick={() => { setPick(null); setCopied(false); }}>{T('Back')}</button>
                  <button type="button" className="mc-b" onClick={copyDraft}>{copied ? T('Message copied') + ' ✓' : T('Copy message')}</button>
                  <a
                    className="mc-b y" href={draftLink(pick, draft)} data-direct=""
                    target={pick.id === 'app' ? undefined : '_blank'} rel="noopener noreferrer"
                    onClick={() => { void copyDraft(); onDone?.(); }}
                  >
                    {T('Open')} {T(pick.name)} ↗
                  </a>
                </span>
              </>
            ) : (
              <>
                <h2 ref={heading} tabIndex={-1} className="mc-h"><span className="mc-mark"><BrandLogo k="mail" /></span>{T(other ? 'Other' : 'Choose your e-mail')}</h2>
                <span className="mc-list">
                  {(other ? OTHER_MAILS : MAILS).map((mail) => (
                    <button key={mail.id} type="button" className="mc-row" onClick={() => setPick(mail)}>
                      {providerLogo(mail.logo)}<span>{T(mail.name)}</span>{arrow}
                    </button>
                  ))}
                  {other ? null : (
                    <button type="button" className="mc-row" onClick={() => setOther(true)}>
                      <i className="ct-ic mail" aria-hidden="true" /><span>{T('Other')}</span>{arrow}
                    </button>
                  )}
                </span>
                {other ? <button type="button" className="mc-b" onClick={() => setOther(false)}>{T('Back')}</button> : null}
              </>
            )}
          </div>
        </div>,
        document.body,
      ) : null}
    </>
  );
}
