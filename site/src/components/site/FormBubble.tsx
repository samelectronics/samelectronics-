'use client';
// MB24 (owner: "everything must be designed by us ... 'Please fill out this field' is not matching the website colours"):
// the browser's own validation bubble never shows. Every invalid field on the site gets our graphite bubble with a
// yellow edge, in the visitor's language, pinned under the field, and the field is marked until it is fixed.
import React, { useEffect, useState } from 'react';
import { T } from '@/components/site/ui';

type Field = HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement;
function why(el: Field): string {
  const v = el.validity, type = (el as HTMLInputElement).type;
  if (v.valueMissing) return type === 'checkbox' ? T('Please tick this box to go on.') : el.tagName === 'SELECT' ? T('Please choose one.') : T('Please fill in this field.');
  if (v.typeMismatch && type === 'email') return T('That e-mail address does not look right: it needs an @ and a domain, e.g. name@gmail.com.');
  if (v.typeMismatch && type === 'url') return T('Please type a full web address, e.g. https://example.com.');
  if (v.tooShort) return T('Please type at least {n} characters.').replace('{n}', String((el as HTMLInputElement).minLength));
  if (v.tooLong) return T('Please keep it under {n} characters.').replace('{n}', String((el as HTMLInputElement).maxLength));
  if (v.rangeUnderflow) return T('The smallest allowed is {n}.').replace('{n}', (el as HTMLInputElement).min);
  if (v.rangeOverflow) return T('The largest allowed is {n}.').replace('{n}', (el as HTMLInputElement).max);
  if (v.patternMismatch) return el.title ? T(el.title) : T('Please use the format shown.');
  if (v.badInput || v.stepMismatch) return T('Please type a number.');
  return T('Please check this field.');
}
export default function FormBubble() {
  const [b, setB] = useState<{ x: number; y: number; w: number; t: string } | null>(null);
  useEffect(() => {
    let target: Field | null = null, first = true;
    const place = () => { if (!target) return; const r = target.getBoundingClientRect(); setB((o) => (o ? { ...o, x: r.left, y: r.bottom + 8, w: r.width } : o)); };
    const onInvalid = (e: Event) => {
      const el = e.target as Field; e.preventDefault(); el.setAttribute('aria-invalid', 'true');
      if (!first) return; first = false; window.setTimeout(() => { first = true; }, 60); // only the first bad field of a submit speaks
      target = el; const r = el.getBoundingClientRect();
      if (r.top < 80 || r.bottom > innerHeight - 40) el.scrollIntoView({ block: 'center', behavior: 'smooth' });
      try { el.focus({ preventScroll: true }); } catch { /* */ }
      setB({ x: r.left, y: r.bottom + 8, w: r.width, t: why(el) }); window.setTimeout(place, 350);
    };
    const onInput = (e: Event) => { const el = e.target as Field; if (el.getAttribute?.('aria-invalid') === 'true' && el.checkValidity?.()) el.removeAttribute('aria-invalid'); if (el === target) { setB(null); target = null; } };
    const off = () => { setB(null); target = null; };
    document.addEventListener('invalid', onInvalid, true); document.addEventListener('input', onInput, true); document.addEventListener('change', onInput, true);
    window.addEventListener('scroll', place, { passive: true }); window.addEventListener('resize', off);
    return () => { document.removeEventListener('invalid', onInvalid, true); document.removeEventListener('input', onInput, true); document.removeEventListener('change', onInput, true); window.removeEventListener('scroll', place); window.removeEventListener('resize', off); };
  }, []);
  useEffect(() => { if (!b) return; const t = window.setTimeout(() => setB(null), 5000); return () => window.clearTimeout(t); }, [b?.t, b]);
  if (!b) return null;
  return <div className="fb-bub" role="alert" style={{ left: Math.max(12, Math.min(b.x, innerWidth - 332)), top: b.y }}><i aria-hidden="true">!</i><span>{b.t}</span></div>;
}
