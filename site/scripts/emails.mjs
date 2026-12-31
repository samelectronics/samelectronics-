// Writes the e-mails to docs/emails. The design lives in supabase/functions/send-emails/templates.mjs, so what is sent and
// what is shown here are the same. Sign-in e-mails: paste each into Supabase › Authentication › Email Templates (the first
// line of the file names the slot). All the others are filled and sent by the send-emails function; here they are previews
// with a sample customer. Run from site/: node scripts/emails.mjs
import fs from 'node:fs';
import path from 'node:path';
import { layout, render } from '../supabase/functions/send-emails/templates.mjs';

const AH = '{{ if .Data.name }}Hi {{ .Data.name }},{{ else }}Hello,{{ end }}';
const T = {
  'confirm-signup': layout({
    slot: 'Confirm signup', perks: true, icon: 'welcome', hello: AH,
    pre: 'Welcome to Sam Electronics. One quick step to open your Bench.',
    kicker: 'WELCOME TO THE SHOP', title: 'Welcome to Sam Electronics.',
    lead: 'Thank you for joining us. We have sold phone parts and repaired phones from the same street in Deira since 2003, and your new account brings the counter to you. One quick step: type this code on the website to confirm your e-mail.',
    code: '{{ .Token }}', link: '{{ .ConfirmationURL }}', linkLabel: 'Confirm my e-mail',
    note: "The code works once and expires in 1 hour. Didn't create an account? You can ignore this e-mail: nothing happens without the code.",
    context: [['clock', 'Answered by real people', 'The counter replies on WhatsApp and chat during opening hours, usually within minutes.'], ['shield', 'Warranty on every part', 'Up to 6 months, written on your invoice and kept in your Bench.']],
    foot: 'You get this e-mail because this address was used to create an account on our website.',
  }),
  'magic-link': layout({
    slot: 'Magic Link', icon: 'key', hello: AH,
    pre: 'Your sign-in code for Sam Electronics is inside.',
    kicker: 'SIGN IN', title: 'Here is your sign-in code.',
    lead: 'Good to see you again. Type this code on the website and you are straight back in your Bench: orders, devices and messages where you left them.',
    code: '{{ .Token }}', link: '{{ .ConfirmationURL }}', linkLabel: 'Sign me in',
    note: "The code works once and expires in 1 hour. Didn't ask to sign in? Ignore this e-mail: your account stays closed.",
    perks: false,
    context: [['shield', 'Keep this code to yourself', 'Our team will never ask you for it, by phone, WhatsApp or in the shop.']],
    foot: 'You get this e-mail because someone asked to sign in with this address on our website.',
  }),
  'reset-password': layout({
    slot: 'Reset Password', icon: 'lock', hello: AH,
    pre: 'Choose a new password for your Sam Electronics account.',
    kicker: 'PASSWORD RESET', title: 'Let’s set a new password.',
    lead: 'It happens to everyone. Someone (we hope you) asked to reset the password for this account. Type the code or press the button and choose a new one: it takes less than a minute.',
    code: '{{ .Token }}', link: '{{ .ConfirmationURL }}', linkLabel: 'Choose a new password',
    note: "The code works once and expires in 1 hour. Didn't ask for this? Ignore this e-mail: your password stays the same.",
    perks: false,
    context: [['shield', 'Pick something strong', 'At least 8 characters, with a number. Do not reuse a password from another website.'], ['chat', 'Not you?', 'Tell the shop on WhatsApp and we will check the account with you.']],
    foot: 'You get this e-mail because a password reset was asked for this address on our website.',
  }),
  'change-email': layout({
    slot: 'Change Email Address', icon: 'mail', hello: AH,
    pre: 'Confirm the new e-mail for your Sam Electronics account.',
    kicker: 'E-MAIL CHANGE', title: 'Confirm your new e-mail.',
    lead: 'You asked to move your account to {{ .NewEmail }}. Type this code on the website to confirm, and your orders, invoices and messages will follow you there.',
    code: '{{ .Token }}', link: '{{ .ConfirmationURL }}', linkLabel: 'Confirm the change',
    note: "The code works once and expires in 1 hour. Didn't ask for this? Ignore this e-mail and tell the shop.",
    perks: false,
    context: [['chat', 'Not you?', 'Your e-mail stays the same until the code is used. Message us and we will secure the account.']],
    foot: 'You get this e-mail because an e-mail change was asked for this account on our website.',
  }),
};


const O = { no: 'SE-2026-0000', name: 'Sample Customer', phone: '+971 50 000 0000', email: 'customer@example.com', created_at: '2026-12-31T12:00:00Z', delivery: 'pickup', pay: 'whatsapp', status: 'New', address: 'Sample street 1, Deira', country: 'United Arab Emirates', note: 'Sample note',
  lines: [{ id: 'SE-IP16P-SCR-AQ', title: 'iPhone 16 Pro Screen', grade: 'AQ', qty: 2, unit: 260 }, { id: 'SE-IP14-BAT-AQ', title: 'iPhone 14 Battery', grade: 'AQ', qty: 1, unit: 55 }, { id: 'SE-IP14-SCR-AQ', title: 'iPhone 14 Screen', grade: 'AQ', qty: 1, unit: 165 }], sub: 740, vat: 37, ship: 0, total: 777 };
const R = { job: 'SE-R000000', name: 'Sample Customer', model: 'iPhone 14', repair: 'Screen', when: 'Thursday 18:00', total: 'AED 240', status: 'Repaired' };
const S = [['order-received', O], ['order-quoted', { ...O, status: 'Quoted' }, 'order-status'], ['order-confirmed', { ...O, status: 'Confirmed' }, 'order-status'], ['order-ready', { ...O, status: 'Ready' }, 'order-status'], ['order-shipped', { ...O, status: 'Collected / Shipped', delivery: 'uae' }, 'order-status'], ['order-collected', { ...O, status: 'Collected / Shipped' }, 'order-status'], ['order-declined', { ...O, status: 'Cancelled' }, 'order-status'], ['team-order', O], ['invoice', O], ['repair-booked', R], ['repair-update', R],
  ['price-alert', { id: 'SE-IP14-SCR-AQ', title: 'iPhone 14 Screen', grade: 'AQ', price: 165, alert: 'back in stock', name: 'Sample' }], ['message-received', { name: 'Sample', topic: 'Stock question', text: 'Do you have the iPhone 14 screen in stock today?' }], ['chat-reply', { name: 'Sample', text: 'Yes, we have it at the counter. Come by any time today.' }], ['application', { name: 'Sample', type: 'wholesale' }], ['trade-approved', { name: 'Sample' }]];
for (const [k, d, t] of S) { const m = render(t || k, d); T[k] = `<!-- Preview of an automatic e-mail · subject: ${m[0]} -->\n` + m[1]; }

const out = path.resolve(path.dirname(new URL(import.meta.url).pathname), '../../docs/emails');
for (const [k, v] of Object.entries(T)) fs.writeFileSync(path.join(out, k + '.html'), v);
console.log(Object.keys(T).length, 'e-mails →', out);
