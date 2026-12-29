// Builds every Sam Electronics auth e-mail from one branded layout (MB7/MB8).
// Run: node scripts/emails.mjs  →  docs/emails/*.html, then paste each into
// Supabase › Authentication › Email Templates (the file's first line names the slot).
import fs from 'node:fs';
import path from 'node:path';

const SITE = 'https://samelectronics.vercel.app';
const Y = '#F7C032', G1 = '#3D3E3F', G2 = '#26282B', G3 = '#1A1B1D', MUTED = '#5A5D62';
const FONT = "'Inter','Segoe UI',Roboto,Helvetica,Arial,sans-serif";

const btn = (href, label, bg = Y, fg = G2) =>
  `<a href="${href}" style="display:inline-block;padding:13px 26px;background:${bg};color:${fg};border-radius:12px;font-weight:700;font-size:15px;text-decoration:none">${label}</a>`;

const chip = (href, label, icon) =>
  `<td style="padding:4px"><a href="${href}" style="display:block;padding:11px 6px;background:${G1};border-radius:12px;color:#fff;font-size:12px;font-weight:600;text-decoration:none;text-align:center"><span style="display:block;color:${Y};font-size:16px;line-height:1;margin-bottom:5px">${icon}</span>${label}</a></td>`;

const perk = (title, text) =>
  `<tr><td style="padding:7px 0;vertical-align:top;width:22px"><div style="width:8px;height:8px;margin-top:6px;border-radius:50%;background:${Y}"></div></td><td style="padding:7px 0;font-size:14px;line-height:1.5;color:${MUTED}"><b style="color:${G2}">${title}</b> · ${text}</td></tr>`;

function layout({ slot, preheader, kicker, title, lead, code, link, linkLabel, note, perks = true }) {
  return `<!-- Sam Electronics · ${slot}. Paste into Supabase › Authentication › Email Templates › ${slot}. Built by site/scripts/emails.mjs -->
<div style="display:none;max-height:0;overflow:hidden;opacity:0">${preheader}</div>
<div style="margin:0;padding:36px 12px;background:${G3};background-image:radial-gradient(120% 70% at 50% 0%,rgba(247,192,50,.16),rgba(247,192,50,0) 60%),linear-gradient(180deg,${G2},${G3});font-family:${FONT};color:${G2}">
  <table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="max-width:560px;margin:0 auto">
    <tr><td style="padding:0 6px 22px">
      <table role="presentation" width="100%" cellpadding="0" cellspacing="0"><tr>
        <td style="width:58px"><img src="${SITE}/assets/se-logo-email.png" width="50" height="50" alt="Sam Electronics" style="display:block;border-radius:50%;border:2px solid ${Y}"></td>
        <td style="padding-left:12px"><div style="color:#fff;font-size:16px;font-weight:800;letter-spacing:2.5px">SAM ELECTRONICS</div><div style="margin-top:3px;color:${Y};font-size:10px;font-weight:600;letter-spacing:2.5px">QUALITY · WARRANTY · PRICE</div></td>
      </tr></table>
    </td></tr>
    <tr><td style="background:#fff;border-radius:22px;overflow:hidden">
      <div style="height:4px;background:${Y};background-image:linear-gradient(90deg,${Y},#FFD86B,${Y})"></div>
      <div style="padding:34px 32px 8px">
        <div style="color:#8A6A10;font-size:11px;font-weight:700;letter-spacing:2.5px">${kicker}</div>
        <div style="margin-top:8px;font-size:24px;line-height:1.25;font-weight:800;color:${G2}">${title}</div>
        <div style="margin-top:10px;font-size:15px;line-height:1.6;color:${MUTED}">${lead}</div>
      </div>
      ${code ? `<div style="padding:18px 32px 4px">
        <div style="font-size:11px;font-weight:700;letter-spacing:2px;color:#8C9096">YOUR CODE</div>
        <div style="margin-top:8px;display:inline-block;padding:14px 22px;background:${G2};border-radius:14px;color:${Y};font-size:28px;font-weight:700;letter-spacing:8px;font-family:'SFMono-Regular',Menlo,Consolas,'Courier New',monospace">${code}</div>
      </div>` : ''}
      ${link ? `<div style="padding:20px 32px 6px">${code ? `<div style="font-size:13px;color:#8C9096;margin-bottom:10px">Or open it in one tap:</div>` : ''}${btn(link, linkLabel)}</div>` : ''}
      <div style="padding:16px 32px 26px;font-size:12px;line-height:1.55;color:#8C9096">${note}</div>
      ${perks ? `<div style="margin:0 20px;padding:20px 20px 12px;background:#F7F7F5;border-radius:16px">
        <div style="font-size:11px;font-weight:700;letter-spacing:2px;color:#8A6A10">IN YOUR BENCH</div>
        <table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="margin-top:6px">
          ${perk('Orders', 'every order with its status, from the site, WhatsApp or e-mail.')}
          ${perk('My devices', 'the shop marks every part that fits your phones.')}
          ${perk('Sam Rewards', 'AED 1 = 1 point on every part and repair.')}
          ${perk('Messages', 'real people at the counter answer during opening hours.')}
        </table>
      </div>` : ''}
      <div style="padding:22px 20px 8px">
        <div style="padding:0 4px;font-size:11px;font-weight:700;letter-spacing:2px;color:#8C9096">TALK TO THE SHOP</div>
        <table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="margin-top:8px;table-layout:fixed"><tr>
          ${chip('tel:+97142733031', 'Call', '&#9742;')}
          ${chip('https://wa.me/971503420015', 'WhatsApp', '&#9993;')}
          ${chip('mailto:samelectronics.uae@gmail.com', 'E-mail', '@')}
          ${chip('https://maps.app.goo.gl/EsZiUQy8HmzfJg6QA', 'Directions', '&#10148;')}
        </tr></table>
      </div>
      <div style="padding:14px 32px 28px;font-size:13px;line-height:1.6;color:${MUTED}">
        <b style="color:${G2}">Sam Electronics L.L.C</b><br>
        Al Murar, Deira, Dubai, United Arab Emirates<br>
        Shop <span style="white-space:nowrap">+971 4 273 3031</span> · WhatsApp <span style="white-space:nowrap">+971 50 342 0015</span><br>
        <span style="color:#8C9096">Open every day · today's hours are on <a href="${SITE}/contact" style="color:#8A6A10;font-weight:600;text-decoration:none">the website</a></span>
      </div>
    </td></tr>
    <tr><td style="padding:22px 10px 0;text-align:center;font-size:12px;line-height:1.7;color:#9A9DA2">
      <a href="https://instagram.com/samelectronics.uae" style="color:${Y};text-decoration:none;font-weight:600">Instagram</a> &nbsp;·&nbsp;
      <a href="https://tiktok.com/@samelectronics.uae" style="color:${Y};text-decoration:none;font-weight:600">TikTok</a> &nbsp;·&nbsp;
      <a href="https://facebook.com/samelectronics.uae" style="color:${Y};text-decoration:none;font-weight:600">Facebook</a> &nbsp;·&nbsp;
      <a href="${SITE}" style="color:${Y};text-decoration:none;font-weight:600">samelectronics.vercel.app</a><br>
      Phone parts, repairs and wholesale from Deira, shipped worldwide.<br>
      You get this e-mail because someone used this address on our website.
    </td></tr>
  </table>
</div>
`;
}

const T = {
  'confirm-signup': layout({
    slot: 'Confirm signup',
    preheader: 'Your Sam Electronics code is inside. It works once.',
    kicker: 'WELCOME', title: 'Welcome to Sam Electronics.',
    lead: 'Type this code on the website to confirm your e-mail and open your Bench.',
    code: '{{ .Token }}', link: '{{ .ConfirmationURL }}', linkLabel: 'Confirm my e-mail',
    note: "The code works once and expires in 1 hour. Didn't create an account? Ignore this e-mail: nothing happens without the code.",
  }),
  'magic-link': layout({
    slot: 'Magic Link',
    preheader: 'Your sign-in code for Sam Electronics.',
    kicker: 'SIGN IN', title: 'Your sign-in code.',
    lead: 'Type this code on the website to sign in to your Bench.',
    code: '{{ .Token }}', link: '{{ .ConfirmationURL }}', linkLabel: 'Sign me in',
    note: "The code works once and expires in 1 hour. Didn't ask to sign in? Ignore this e-mail: your account stays closed.",
    perks: false,
  }),
  'reset-password': layout({
    slot: 'Reset Password',
    preheader: 'Choose a new password for Sam Electronics.',
    kicker: 'PASSWORD', title: 'Choose a new password.',
    lead: 'Someone asked to reset the password for this account. Type the code or press the button to choose a new one.',
    code: '{{ .Token }}', link: '{{ .ConfirmationURL }}', linkLabel: 'Choose a new password',
    note: "The code works once and expires in 1 hour. Didn't ask for this? Ignore this e-mail: your password stays the same.",
    perks: false,
  }),
  'change-email': layout({
    slot: 'Change Email Address',
    preheader: 'Confirm your new e-mail for Sam Electronics.',
    kicker: 'E-MAIL CHANGE', title: 'Confirm your new e-mail.',
    lead: 'Type this code on the website to move your Bench to {{ .NewEmail }}.',
    code: '{{ .Token }}', link: '{{ .ConfirmationURL }}', linkLabel: 'Confirm the change',
    note: "The code works once and expires in 1 hour. Didn't ask for this? Ignore this e-mail and tell the shop.",
    perks: false,
  }),
};

const out = path.resolve(path.dirname(new URL(import.meta.url).pathname), '../../docs/emails');
for (const [k, v] of Object.entries(T)) fs.writeFileSync(path.join(out, k + '.html'), v);
console.log(Object.keys(T).length, 'e-mails →', out);
