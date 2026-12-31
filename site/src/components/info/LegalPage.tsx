'use client';
// P4 · LEGAL (/legal): the shop's own texts, written for Sam Electronics (not copied). Draft for the owner's legal adviser
// to review before launch. Sections: terms of sale, warranty, returns & refunds, shipping, privacy, cookies, accounts & reviews.
import React, { useEffect, useState } from 'react';
import { PageHero, T, useRise } from '@/components/site/ui';

const CO = 'Sam Electronics L.L.C, Al Murar, Deira, Dubai, United Arab Emirates';
const S: [string, string, [string, string[]][]][] = [
  ['terms', 'Terms of sale', [
    ['Who we are', [`These terms apply to every sale by ${CO} ("Sam Electronics", "we"), in the shop, on this website, on WhatsApp or by phone.`]],
    ['Prices', ['Prices are in UAE dirhams (AED). Prices shown in the shop do not include VAT; 5% UAE VAT is added at checkout and shown on the tax invoice.', 'Trade prices are only for approved trade accounts and only for the account holder’s business.', 'A price shown on the website is confirmed by our team before any order is charged.']],
    ['Orders', ['Placing an order is a request to buy. The contract is made when we confirm stock and price to you (by WhatsApp, e-mail or in the shop) and you pay or agree to pay.', 'Stock shown on the website is an estimate. If a part is no longer available we tell you before taking payment and offer an alternative or cancel the line.']],
    ['Payment', ['We accept cash and card in the shop, bank transfer, and payment links we send after confirming your order. Orders are released for delivery or collection once paid, unless your trade account has approved credit.']],
    ['Collection and delivery', ['Collection orders are kept for 7 days after we tell you they are ready. Delivery terms are in the shipping policy.']],
    ['Parts and fitting', ['Parts are sold for professional fitting. We are not responsible for damage caused while a part is fitted by someone other than Sam Electronics.', 'Repairs at our bench are covered by the warranty policy.']],
    ['Liability', ['Nothing in these terms limits your rights under UAE consumer protection law. Apart from those rights, our liability for a part is limited to repairing, replacing or refunding that part.']],
    ['Using this website', ['Prices, stock, delivery times and offers depend on where you are. Please do not hide your location (for example with a VPN) when you browse or order; if you do, what you see may not apply to you and we may ask you to confirm your location before we confirm an order.', 'Everything on this website and in our systems (photos, designs, texts, prices and data) belongs to Sam Electronics and is protected by UAE copyright law (Federal Decree-Law No. 38 of 2021). You may keep a copy for your own reference; copying, sharing or publishing it needs our written permission.']],
    ['Law', ['These terms are governed by the laws of the Emirate of Dubai and the federal laws of the UAE. The courts of Dubai have jurisdiction.']],
  ]],
  ['warranty', 'Warranty policy', [
    ['How long', ['Original (Service Pack): 6 months. OLED Soft: 3 months. Incell and AAA: 1 month. Other parts: as stated on the product. The warranty starts on the invoice date.']],
    ['What it covers', ['Faults of the part itself under normal use: for example dead pixels, touch failure, a battery that will not hold charge, a flex that does not connect.']],
    ['What it does not cover', ['Physical damage (cracks, bends, pressure marks), liquid damage, parts damaged while being fitted by a third party, parts with removed or altered labels, and normal wear such as battery capacity loss within specification.']],
    ['How to claim', ['Bring or send the part with the invoice. We test it, usually the same day. If it is faulty we replace it, or refund it if no replacement is available.']],
  ]],
  ['returns', 'Returns & refunds', [
    ['Unused parts', ['You may return an unused part, in its original packaging with labels and protective films intact, within 7 days of purchase for an exchange or store credit. Screens with removed films are considered used.']],
    ['Faulty parts', ['Faulty parts are handled under the warranty policy.']],
    ['Refunds', ['Approved refunds are made to the original payment method within 14 days. Delivery costs are not refunded unless we sent the wrong or a faulty part.']],
    ['Trade orders', ['Returns of trade and bulk orders are agreed case by case with your account manager.']],
  ]],
  ['shipping', 'Shipping policy', [
    ['In the UAE', ['Next working day delivery for most addresses. Delivery is charged at checkout: AED 25, free above AED 500.']],
    ['Worldwide', ['We ship door to door with our partners (such as Sky Dragon, Emirates SkyCargo, UPS and DHL) and quote the price and time before you pay. Duties and taxes in the destination country are paid by the receiver unless agreed otherwise.']],
    ['Your own shipper', ['You may ask us to hand your order to your own shipper or cargo agent. We pack it and share the paperwork; the shipping cost and the shipper’s terms are between you and your shipper, and responsibility passes to you when we hand the parcel over.']],
    ['Damage in transit', ['Check parcels on delivery and tell us within 48 hours if anything arrives damaged, with photos. For shipments we booked, we handle the claim with the carrier.']],
  ]],
  ['privacy', 'Privacy policy', [
    ['Who controls your data', [`${CO}. Contact: samelectronics.uae@gmail.com.`]],
    ['What we collect', ['Account details (name, e-mail, phone, password stored encrypted), company details you add, orders and invoices, messages you send us, Samsoom chats if you keep them with your account, and basic technical data (device, pages visited) to keep the site working.']],
    ['Why', ['To sell and deliver parts, run repairs and warranties, approve trade accounts, answer you, keep the accounts required by UAE tax law, and improve the site. We do not sell your data.']],
    ['Who sees it', ['Our staff, according to their role, and the service providers that run the site for us (hosting, database, e-mail, payments, shipping partners for your delivery) under contracts that protect it.']],
    ['How long', ['Invoices and tax records: as long as UAE law requires. Account data: while your account is open, then deleted or anonymised. Chats and messages: up to 2 years.']],
    ['Your rights', ['Ask for a copy, a correction or deletion of your data, or object to its use, using the privacy form on the contact page. We answer within 30 days, in line with the UAE personal data protection law.']],
  ]],
  ['cookies', 'Cookies', [
    ['Four kinds, named after phone parts', ['Battery (essential, always on): your cart, language, sign-in and these choices. Kept until you clear them; sign-in until you sign out.', 'Memory Chip (preferences): currency, sounds, recent searches, starred parts and your devices. Kept 12 months.', 'Diagnostics (anonymous statistics): which pages are opened and how fast they load, never your name or contact. Kept 13 months.', 'Antenna (marketing and offers): the kinds of parts you look at, to show matching offers. Kept 6 months.']],
    ['Your choice', ['The banner asks once, after the welcome. Change your choice any time with "Cookie settings" at the bottom of every page, or clear everything in your browser: the site will simply forget your cart and preferences on that device. Each choice is saved with its date.']],
  ]],
  ['brands', 'Brand names & trademarks', [
    ['Compatibility only', ['Brand names, model names and logos (such as Apple, Samsung, Xiaomi, Huawei and others) belong to their owners. We use them only to show which phones a part fits. Sam Electronics is an independent parts seller and repair shop, and is not affiliated with, authorised by or endorsed by these brands unless a page says so.']],
    ['Original and compatible parts', ['Every part is labelled with its quality and its maker. "Original" and "Service Pack" mean parts made for the brand; every other quality is a compatible part from the maker named on the label.']],
  ]],
  ['accounts', 'Accounts & reviews', [
    ['Your account', ['Keep your password private. You are responsible for orders placed with your account. Trade accounts may be suspended if they are used to resell trade prices outside the approved business.']],
    ['Reviews', ['Only account holders can rate parts, and reviews of parts you bought are marked "verified purchase". Reviews must be honest and about the part. We remove reviews that are abusive, off-topic, contain personal data or advertise other businesses.']],
  ]],
];

// R39 (owner: "review the read pages, improve their design and look"): a shelf of documents up top, each policy its own
// paper with an at-a-glance strip, numbered clauses, print and Ask Samsoom; the side index shows how far you have read.
const IC: Record<string, string> = {
  terms: 'M6 3h9l3 3v15H6zM9 9h6M9 13h6M9 17h4',
  warranty: 'M12 3l8 3v6c0 4.5-3.4 8.3-8 9-4.6-.7-8-4.5-8-9V6zM9 12l2 2 4-4',
  returns: 'M9 14L4 9l5-5M4 9h11a5 5 0 0 1 0 10h-3',
  shipping: 'M3 13h13V6H3zM16 9h3l2 3v1h-5M6.5 17.5a1.5 1.5 0 1 0 0-.01M17.5 17.5a1.5 1.5 0 1 0 0-.01',
  privacy: 'M6 10V8a6 6 0 0 1 12 0v2M5 10h14v11H5zM12 14v3',
  cookies: 'M12 3a9 9 0 1 0 9 9 4 4 0 0 1-5-5 4 4 0 0 1-4-4zM8 13h.01M12 16h.01M15 13h.01',
  brands: 'M4 4h7l9 9-7 7-9-9zM8 8h.01',
  accounts: 'M12 12a4 4 0 1 0 0-8 4 4 0 0 0 0 8zM4 21a8 8 0 0 1 16 0',
};
const GLANCE: Record<string, [string, string][]> = {
  terms: [['AED', 'Prices in UAE dirhams'], ['+5%', 'VAT added at checkout'], ['7 days', 'Ready orders kept']],
  warranty: [['6 months', 'Original (Service Pack)'], ['3 months', 'OLED Soft'], ['1 month', 'Incell and AAA']],
  returns: [['7 days', 'Unused parts'], ['14 days', 'Refund to your card'], ['Same day', 'Faulty part tested']],
  shipping: [['Next day', 'Most UAE addresses'], ['AED 25', 'Free above AED 500'], ['48 h', 'Report damage']],
  privacy: [['Never', 'Your data is sold'], ['30 days', 'Answer to requests'], ['2 years', 'Chats kept, at most']],
  cookies: [['4', 'Kinds of cookies'], ['1', 'Always on: Battery'], ['Any time', 'Change your choice']],
  brands: [['Fit', 'Brand names show compatibility'], ['Labelled', 'Quality and maker on every part']],
  accounts: [['Verified', 'Reviews from real buyers'], ['Private', 'Keep your password']],
};
const Ico = ({ k, s = 22 }: { k: string; s?: number }) => <svg width={s} height={s} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d={IC[k]} /></svg>;
const mins = (parts: [string, string[]][]) => Math.max(1, Math.round(parts.reduce((n, [, ps]) => n + ps.join(' ').split(/\s+/).length, 0) / 200));

export default function LegalPage() {
  useRise(); // without this the documents stay invisible
  const [cur, setCur] = useState('terms'), [prog, setProg] = useState<Record<string, number>>({});
  useEffect(() => {
    const io = new IntersectionObserver((es) => es.forEach((e) => e.isIntersecting && setCur(e.target.id)), { rootMargin: '-30% 0px -60% 0px' });
    document.querySelectorAll('.lg-sec').forEach((x) => io.observe(x));
    const onScroll = () => { const o: Record<string, number> = {}; document.querySelectorAll<HTMLElement>('.lg-sec').forEach((x) => { const r = x.getBoundingClientRect(), h = r.height - innerHeight * .4; o[x.id] = Math.max(0, Math.min(1, (innerHeight * .4 - r.top) / Math.max(1, h))); }); setProg(o); };
    onScroll(); addEventListener('scroll', onScroll, { passive: true });
    return () => { io.disconnect(); removeEventListener('scroll', onScroll); };
  }, []);
  const ask = (t: string) => window.dispatchEvent(new CustomEvent('se:chat', { detail: { q: T('Explain this policy:') + ' ' + T(t) } }));
  return (
    <>
      <PageHero eb={T('LEGAL')} title={T('The fine print,')} accent={T('in plain words.')} crumb={[[T('Legal')]]} seed={103} sub={T('How we sell, guarantee, ship and look after your data. Written by us, for our customers.')} />
      <section className="sp-sec w lg2-shelf-sec"><div className="sp-wrap">
        <div className="lg2-shelf">{S.map(([id, t, parts], i) => (
          <a key={id} href={'#' + id} className={'lg2-doc' + (cur === id ? ' on' : '')} data-rise style={{ transitionDelay: i * 50 + 'ms' }}>
            <span className="lg2-doc-ic"><Ico k={id} /></span>
            <b>{T(t)}</b>
            <small>{GLANCE[id]?.[0] ? GLANCE[id][0][0] + ' · ' + T(GLANCE[id][0][1]) : ''}</small>
            <em>{mins(parts)} {T('min read')}</em>
          </a>
        ))}</div>
      </div></section>
      <section className="sp-sec w"><div className="sp-wrap lg lg2">
        <nav className="lg-nav lg2-nav" aria-label={T('Legal')}>
          {S.map(([id, t]) => <a key={id} href={'#' + id} className={cur === id ? 'on' : ''}><Ico k={id} s={16} /><span>{T(t)}</span><i style={{ transform: 'scaleX(' + (prog[id] || 0) + ')' }} /></a>)}
          <span className="lg2-draft">{T('Draft for review by our legal adviser before launch. Last updated 28 October 2026.')}</span>
        </nav>
        <div className="lg-body">{S.map(([id, t, parts]) => (
          <article key={id} id={id} className="lg-sec lg2-paper" data-rise>
            <header className="lg2-head">
              <span className="lg2-ic"><Ico k={id} s={26} /></span>
              <div><span className="lg2-eb">SAM ELECTRONICS L.L.C · {mins(parts)} {T('min read')}</span><h2>{T(t)}</h2></div>
              <span className="lg2-acts"><button type="button" className="sp-btn sm ghost" onClick={() => ask(t)}>{T('Ask Samsoom')}</button><button type="button" className="sp-btn sm ghost" onClick={() => print()}>{T('Print')}</button></span>
            </header>
            {GLANCE[id] ? <div className="lg2-glance"><small>{T('At a glance')}</small><div>{GLANCE[id].map(([b, l]) => <span key={l}><b>{T(b)}</b><em>{T(l)}</em></span>)}</div></div> : null}
            <ol className="lg2-clauses">{parts.map(([h, ps], k) => (
              <li key={h}><i>{String(k + 1).padStart(2, '0')}</i><div><h3>{T(h)}</h3>{ps.map((p) => <p key={p}>{T(p)}</p>)}</div></li>
            ))}</ol>
          </article>
        ))}</div>
      </div></section>
    </>
  );
}
