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

const IMG = SITE + '/assets/mail/';
const chip = (href, label, icon) =>
  `<td style="padding:4px"><a href="${href}" style="display:block;padding:12px 6px 11px;background:${G1};border-radius:14px;color:#fff;font-size:12px;font-weight:600;text-decoration:none;text-align:center"><img src="${IMG}${icon}.png" width="30" height="30" alt="" style="display:block;margin:0 auto 7px;border:0">${label}</a></td>`;
// Context rows: small icon tile + short line, so every e-mail says why it came and what happens next.
const why = (rows) => rows && rows.length ? `<div style="margin:6px 20px 0;padding:18px 18px 8px;background:#F7F7F5;border-radius:16px">
        <div style="padding:0 2px;font-size:11px;font-weight:700;letter-spacing:2px;color:#8A6A10">GOOD TO KNOW</div>
        <table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="margin-top:8px">${rows.map(([ic, t, x]) => `<tr><td style="width:40px;padding:6px 12px 10px 0;vertical-align:top"><img src="${IMG}r-${ic}.png" width="28" height="28" alt="" style="display:block;border:0"></td><td style="padding:6px 0 10px;font-size:14px;line-height:1.5;color:${MUTED}"><b style="color:${G2}">${t}</b><br>${x}</td></tr>`).join('')}</table>
      </div>` : '';

const perk = (title, text) =>
  `<tr><td style="padding:7px 0;vertical-align:top;width:22px"><div style="width:8px;height:8px;margin-top:6px;border-radius:50%;background:${Y}"></div></td><td style="padding:7px 0;font-size:14px;line-height:1.5;color:${MUTED}"><b style="color:${G2}">${title}</b> · ${text}</td></tr>`;

function layout({ foot = 'You get this e-mail because this address was used on our website.', slot, preheader, kicker, title, lead, code, link, linkLabel, note, perks = true, body = '', icon = 'mail', hello = 'Hi {{first_name}},', context = [], signoff = true }) {
  return `<!-- Sam Electronics · ${slot}. Paste into Supabase › Authentication › Email Templates › ${slot}. Built by site/scripts/emails.mjs. Icons load from the website (/assets/mail). -->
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
        <table role="presentation" cellpadding="0" cellspacing="0"><tr>
          <td style="width:56px;vertical-align:middle"><img src="${IMG}k-${icon}.png" width="44" height="44" alt="" style="display:block;border:0"></td>
          <td style="padding-left:12px;vertical-align:middle;color:#8A6A10;font-size:11px;font-weight:700;letter-spacing:2.5px">${kicker}</td>
        </tr></table>
        <div style="margin-top:16px;font-size:24px;line-height:1.25;font-weight:800;color:${G2}">${title}</div>
        ${hello ? `<div style="margin-top:14px;font-size:15px;line-height:1.6;color:${G2};font-weight:600">${hello}</div>` : ''}
        <div style="margin-top:6px;font-size:15px;line-height:1.65;color:${MUTED}">${lead}</div>
      </div>
      ${code ? `<div style="padding:18px 32px 4px">
        <div style="font-size:11px;font-weight:700;letter-spacing:2px;color:#8C9096">YOUR CODE</div>
        <div style="margin-top:8px;display:inline-block;padding:14px 22px;background:${G2};border-radius:14px;color:${Y};font-size:28px;font-weight:700;letter-spacing:8px;font-family:'SFMono-Regular',Menlo,Consolas,'Courier New',monospace">${code}</div>
      </div>` : ''}
      ${body}
      ${link ? `<div style="padding:20px 32px 6px">${code ? `<div style="font-size:13px;color:#8C9096;margin-bottom:10px">Or open it in one tap:</div>` : ''}${btn(link, linkLabel)}</div>` : ''}
      <div style="padding:16px 32px 18px;font-size:12px;line-height:1.55;color:#8C9096">${note}</div>
      ${why(context)}
      ${perks ? `<div style="margin:10px 20px 0;padding:20px 20px 12px;background:#F7F7F5;border-radius:16px">
        <div style="font-size:11px;font-weight:700;letter-spacing:2px;color:#8A6A10">IN YOUR BENCH</div>
        <table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="margin-top:6px">
          ${perk('Orders', 'every order with its status, from the site, WhatsApp or e-mail.')}
          ${perk('My devices', 'the shop marks every part that fits your phones.')}
          ${perk('Sam Rewards', 'AED 1 = 1 point on every part and repair.')}
          ${perk('Messages', 'real people at the counter answer during opening hours.')}
        </table>
      </div>` : ''}
      ${signoff ? `<div style="padding:20px 32px 4px;font-size:15px;line-height:1.6;color:${MUTED}">Speak soon,<br><b style="color:${G2}">The team at the counter</b><br><span style="font-size:13px">Sam Electronics, Deira · since 2003</span></div>` : ''}
      <div style="padding:22px 20px 8px">
        <div style="padding:0 4px;font-size:11px;font-weight:700;letter-spacing:2px;color:#8C9096">TALK TO THE SHOP</div>
        <table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="margin-top:8px;table-layout:fixed"><tr>
          ${chip('tel:+97142733031', 'Call', 'c-call')}
          ${chip('https://wa.me/971503420015', 'WhatsApp', 'c-whatsapp')}
          ${chip('mailto:samelectronics.uae@gmail.com', 'E-mail', 'c-mail')}
          ${chip('https://maps.app.goo.gl/EsZiUQy8HmzfJg6QA', 'Directions', 'c-maps')}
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
      <table role="presentation" cellpadding="0" cellspacing="0" style="margin:0 auto 12px"><tr>
        <td style="padding:0 5px"><a href="https://instagram.com/samelectronics.uae"><img src="${IMG}s-instagram.png" width="32" height="32" alt="Instagram" style="display:block;border:0"></a></td>
        <td style="padding:0 5px"><a href="https://tiktok.com/@samelectronics.uae"><img src="${IMG}s-tiktok.png" width="32" height="32" alt="TikTok" style="display:block;border:0"></a></td>
        <td style="padding:0 5px"><a href="https://facebook.com/samelectronics.uae"><img src="${IMG}s-facebook.png" width="32" height="32" alt="Facebook" style="display:block;border:0"></a></td>
      </tr></table>
      <a href="${SITE}" style="color:${Y};text-decoration:none;font-weight:600">samelectronics.vercel.app</a><br>
      Phone parts, repairs and wholesale from Deira, shipped worldwide.<br>
      ${foot}
    </td></tr>
  </table>
</div>
`;
}

const AH = '{{ if .Data.name }}Hi {{ .Data.name }},{{ else }}Hello,{{ end }}';
const T = {
  'confirm-signup': layout({
    slot: 'Confirm signup', icon: 'welcome', hello: AH,
    preheader: 'Welcome to Sam Electronics. One quick step to open your Bench.',
    kicker: 'WELCOME TO THE SHOP', title: 'Welcome to Sam Electronics.',
    lead: 'Thank you for joining us. We have sold phone parts and repaired phones from the same street in Deira since 2003, and your new account brings the counter to you. One quick step: type this code on the website to confirm your e-mail.',
    code: '{{ .Token }}', link: '{{ .ConfirmationURL }}', linkLabel: 'Confirm my e-mail',
    note: "The code works once and expires in 1 hour. Didn't create an account? You can ignore this e-mail: nothing happens without the code.",
    context: [['clock', 'Answered by real people', 'The counter replies on WhatsApp and chat during opening hours, usually within minutes.'], ['shield', 'Warranty on every part', 'Up to 6 months, written on your invoice and kept in your Bench.']],
    foot: 'You get this e-mail because this address was used to create an account on our website.',
  }),
  'magic-link': layout({
    slot: 'Magic Link', icon: 'key', hello: AH,
    preheader: 'Your sign-in code for Sam Electronics is inside.',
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
    preheader: 'Choose a new password for your Sam Electronics account.',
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
    preheader: 'Confirm the new e-mail for your Sam Electronics account.',
    kicker: 'E-MAIL CHANGE', title: 'Confirm your new e-mail.',
    lead: 'You asked to move your account to {{ .NewEmail }}. Type this code on the website to confirm, and your orders, invoices and messages will follow you there.',
    code: '{{ .Token }}', link: '{{ .ConfirmationURL }}', linkLabel: 'Confirm the change',
    note: "The code works once and expires in 1 hour. Didn't ask for this? Ignore this e-mail and tell the shop.",
    perks: false,
    context: [['chat', 'Not you?', 'Your e-mail stays the same until the code is used. Message us and we will secure the account.']],
    foot: 'You get this e-mail because an e-mail change was asked for this account on our website.',
  }),
};

// ── Order, repair and invoice e-mails (CT6/CT7). Placeholders in {{ double braces }} are filled by the sender
// (a Supabase edge function or the Control Room) from the order record.
const lines = `<div style="padding:18px 32px 4px">
  <table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="border-collapse:collapse;font-size:14px">
    <tr><td style="padding:0 0 8px;font-size:11px;font-weight:700;letter-spacing:2px;color:#8C9096">ITEM</td><td style="padding:0 0 8px;font-size:11px;font-weight:700;letter-spacing:2px;color:#8C9096;text-align:right">AED</td></tr>
    {{#lines}}<tr><td style="padding:10px 0;border-top:1px solid #EEEEEC;color:${G2}"><b>{{qty}} ×</b> {{title}}<br><span style="font-size:12px;color:#8C9096">{{grade}}</span></td><td style="padding:10px 0;border-top:1px solid #EEEEEC;text-align:right;font-family:Menlo,Consolas,monospace">{{amount}}</td></tr>{{/lines}}
    <tr><td style="padding:10px 0 2px;border-top:2px solid ${G2};color:${MUTED}">Subtotal</td><td style="padding:10px 0 2px;border-top:2px solid ${G2};text-align:right;font-family:Menlo,Consolas,monospace">{{subtotal}}</td></tr>
    <tr><td style="padding:2px 0;color:${MUTED}">VAT 5%</td><td style="padding:2px 0;text-align:right;font-family:Menlo,Consolas,monospace">{{vat}}</td></tr>
    <tr><td style="padding:8px 0 0;font-weight:800;font-size:16px">Total</td><td style="padding:8px 0 0;text-align:right;font-weight:800;font-size:16px;font-family:Menlo,Consolas,monospace">AED {{total}}</td></tr>
  </table>
</div>`;
const steps = (on) => `<div style="padding:16px 32px 4px"><table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="table-layout:fixed"><tr>${['Requested', 'Confirmed', 'Ready', 'Collected / Shipped'].map((n, i) => `<td style="padding:0 3px"><div style="height:5px;border-radius:3px;background:${i <= on ? Y : '#E6E6E3'}"></div><div style="margin-top:6px;font-size:11px;color:${i <= on ? G2 : '#9A9DA2'};font-weight:${i === on ? 700 : 500}">${n}</div></td>`).join('')}</tr></table></div>`;
const ref = (k, v) => `<div style="padding:6px 32px 0;font-size:13px;color:${MUTED}">${k} <b style="color:${G2};font-family:Menlo,Consolas,monospace">${v}</b></div>`;

Object.assign(T, {
  'order-received': layout({ slot: 'Order received', icon: 'box', preheader: 'We have your order {{order_no}}. The counter is checking it now.', kicker: 'ORDER RECEIVED', title: 'Thank you for your order.',
    lead: 'We have it, and the counter is checking stock and price right now. We confirm on WhatsApp or e-mail, usually within the hour during opening times. You pay only after we confirm, so nothing has been charged yet.',
    body: ref('Order', '{{order_no}}') + steps(0) + lines, link: '{{order_url}}', linkLabel: 'Follow my order', note: 'Want to add or change something? Reply on WhatsApp with your order number before we confirm.', perks: false,
    context: [['clock', 'What happens next', 'We confirm the parts and the final price, then keep them aside for you.'], ['shield', 'Tested before it leaves', 'Every screen and battery is checked at the bench before it is packed.']],
    foot: 'You get this e-mail because an order was placed with this address on our website.' }),
  'order-confirmed': layout({ slot: 'Order confirmed', icon: 'check', preheader: 'Good news: order {{order_no}} is confirmed, AED {{total}}.', kicker: 'ORDER CONFIRMED', title: 'Good news: it’s confirmed.',
    lead: 'Every part below is in stock at the price shown, and we have put them aside with your name on them. {{pickup_or_ship}}',
    body: ref('Order', '{{order_no}}') + steps(1) + lines, link: '{{order_url}}', linkLabel: 'See my order', note: 'Something changed? Tell us before we pack and we will update it.', perks: false,
    context: [['shield', 'Warranty from today', 'Your warranty starts on the invoice date and is kept in My Bench.'], ['chat', 'Questions?', 'Reply on WhatsApp with your order number: the same team answers.']],
    foot: 'You get this e-mail about your order {{order_no}}.' }),
  'order-ready': layout({ slot: 'Order ready', icon: 'store', preheader: 'Order {{order_no}} is packed and waiting at the counter.', kicker: 'READY FOR COLLECTION', title: 'Your parts are ready.',
    lead: 'Everything is packed and waiting for you at the counter in Al Murar, Deira. Show this e-mail or just say your order number and you are on your way.',
    body: ref('Order', '{{order_no}}') + steps(2), link: 'https://maps.app.goo.gl/EsZiUQy8HmzfJg6QA', linkLabel: 'Get directions', note: 'We keep ready orders for 7 days. Sending someone else? Tell us their name on WhatsApp.', perks: false,
    context: [['clock', 'Opening hours', 'Today’s hours are always on the website and on Google Maps.'], ['phone', 'Fitting it here?', 'Ask the counter: the Repair Lab can fit it while you wait.']],
    foot: 'You get this e-mail about your order {{order_no}}.' }),
  'order-shipped': layout({ slot: 'Order shipped', icon: 'truck', preheader: 'Order {{order_no}} is on its way with {{carrier}}.', kicker: 'ON ITS WAY', title: 'Your order is on its way.',
    lead: 'It left the shop today with {{carrier}}, packed and checked by our team. Tracking can take a few hours to show the first scan, so don’t worry if it looks quiet at first.',
    body: ref('Order', '{{order_no}}') + ref('Tracking', '{{tracking_no}}') + steps(3), link: '{{tracking_url}}', linkLabel: 'Track my parcel', note: 'Please check the parcel when it arrives and tell us within 48 hours if anything is damaged, with a photo.', perks: false,
    context: [['shield', 'Covered on the way', 'For shipments we booked, we handle any claim with the carrier for you.']],
    foot: 'You get this e-mail about your order {{order_no}}.' }),
  'order-declined': layout({ slot: 'Order declined', icon: 'alert', preheader: 'An update on order {{order_no}}: we could not confirm it.', kicker: 'ORDER UPDATE', title: 'We couldn’t confirm this one.',
    lead: 'We are sorry. {{reason}} We would rather tell you now than keep you waiting.',
    body: ref('Order', '{{order_no}}'), link: '{{order_url}}', linkLabel: 'See other options', note: 'Nothing was charged.', perks: false,
    context: [['chat', 'We can still help', 'Message us and the counter will suggest another grade or a part arriving this week.']],
    foot: 'You get this e-mail about your order {{order_no}}.' }),
  'repair-update': layout({ slot: 'Repair update', icon: 'wrench', preheader: 'Repair {{ticket_no}}: {{status}}.', kicker: 'REPAIR LAB', title: 'An update on your {{device}}.',
    lead: 'Your repair is now <b style="color:${G2}">{{status}}</b>. {{repair}}. {{message}}',
    body: ref('Ticket', '{{ticket_no}}') + ref('Warranty', '{{warranty}}'), link: '{{ticket_url}}', linkLabel: 'Open my ticket', note: 'Bring this ticket number when you collect your phone.', perks: false,
    context: [['clock', 'We keep you posted', 'You get a message at every step: checked, repaired, tested, ready.'], ['shield', 'Warranty on the fix', 'Written on your ticket and kept in My Bench.']],
    foot: 'You get this e-mail about your repair {{ticket_no}}.' }),
  'invoice': layout({ slot: 'Tax invoice', icon: 'invoice', preheader: 'Your tax invoice {{invoice_no}} from Sam Electronics L.L.C.', kicker: 'TAX INVOICE', title: 'Thank you. Here is your invoice.',
    lead: 'Invoice <b style="color:${G2}">{{invoice_no}}</b> · {{date}}<br>Sam Electronics L.L.C · TRN {{trn}}<br>Billed to {{bill_to}}',
    body: ref('Order', '{{order_no}}') + lines, link: '{{invoice_pdf_url}}', linkLabel: 'Download the PDF', note: 'Keep this invoice: it is your warranty card. A copy is always in My Bench › Invoices.', perks: false,
    context: [['shield', 'Your warranty', 'Original (Service Pack) 6 months, OLED Soft 3 months, Incell and AAA 1 month, from today.'], ['star', 'Points earned', 'AED 1 = 1 Sam Rewards point, already added to your account.']],
    foot: 'You get this e-mail because you bought from Sam Electronics.' }),
  'price-alert': layout({ slot: 'Price or stock alert', icon: 'bell', preheader: 'Good news: {{title}} is {{alert}}.', kicker: 'YOUR ALERT', title: 'Good news: it’s {{alert}}.',
    lead: 'You asked us to tell you about <b style="color:${G2}">{{title}}</b>. It is now AED {{price}} ({{grade}}). Stock moves fast, so we suggest reserving it soon.',
    link: '{{product_url}}', linkLabel: 'See the part', note: 'Turn alerts off any time in My Bench › Cart & saved.', perks: false,
    foot: 'You get this e-mail because you set an alert on our website.' }),
});

const out = path.resolve(path.dirname(new URL(import.meta.url).pathname), '../../docs/emails');
for (const [k, v] of Object.entries(T)) fs.writeFileSync(path.join(out, k + '.html'), v);
console.log(Object.keys(T).length, 'e-mails →', out);
