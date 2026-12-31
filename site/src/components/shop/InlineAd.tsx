'use client';
// Owner (16 Nov): the long ads between the product rows carry the teardown ad's spirit: a graphite stage, warm light,
// a bold title that slams in, and something that really plays. They are a little taller than before so the pictures fit,
// and every part has its own column (text · film · button) so nothing ever touches the button.
// Topics: the parts inside a phone, quality grades, fixing, delivery, our experience.
// The team edits them in the Control Room (Ads & pop-ups → 'shop-ads'); these are the samples. With the Booster choice
// on, the strip leads with the ad that matches the part you looked at last. Styles: src/styles/shop.css (.iad2-*).
import React, { useMemo } from 'react';
import { products, siteRaw } from '@/lib/catalog';
import { allowed } from '@/lib/prefs';
import { ctxAds } from './ContextAd';
import AdStage, { type AdItem } from './AdStage';

export type AdFx = 'film' | 'grades' | 'fix' | 'ship' | 'years' | 'brand' | 'card' | 'chips' | 'stack' | 'deal' | 'part' | 'place';
export type Ad = { id: string; k: string; t: string; d: string; cta: string; href: string; img: string; tone: 'y' | 'd' | 'w'; cat?: string; fx?: AdFx; chips?: string[]; brand?: string };
export const ADS_DEFAULT: Ad[] = [
  { id: 'a1', fx: 'film', k: 'INSIDE YOUR PHONE', t: 'Every part inside your phone.', d: 'Screens, batteries, cameras and flex cables, tested on our bench.', chips: ['TESTED', 'WARRANTY', 'IN STOCK'], cta: 'Shop all parts', href: '/shop', img: '/assets/pose/film-24-480.webp', tone: 'd' },
  { id: 'a2', fx: 'grades', k: 'QUALITY GRADES', t: 'One screen. Every grade.', d: 'Original, Compatible, OLED, Incell, AAA and more: you choose the quality and the price.', chips: ['10 GRADES', 'EVERY PRICE'], cta: 'Compare grades', href: '/shop?cat=SCR', img: '/assets/shopads/apple-sp.webp', tone: 'w', cat: 'SCR' },
  { id: 'a3', fx: 'fix', k: 'REPAIR LAB', t: 'Cracked in the morning. Fixed by lunch.', d: 'Bring your phone to Deira. Most fits take under an hour.', chips: ['WHILE YOU WAIT', 'TESTED TWICE'], cta: 'Book a repair', href: '/repair', img: '/assets/shopads/rep-fixed.webp', tone: 'y' },
  { id: 'a4', fx: 'ship', k: 'WORLDWIDE DELIVERY', t: 'Packed in Deira. Tracked to your door.', d: 'Every week to the Middle East, Africa, Europe and Asia.', chips: ['PACKED', 'SHIPPED', 'TRACKED'], cta: 'Get a shipping quote', href: '/worldwide', img: '/assets/shopads/full.webp', tone: 'd' },
  { id: 'b1', fx: 'brand', cat: 'SCR', k: 'SAMSUNG · SERVICE PACK', t: 'Straight from Samsung’s own box.', d: 'Service Pack screens for Galaxy S, A and Note, tested before they ship.', chips: ['SERVICE PACK', '6-MONTH WARRANTY'], cta: 'Shop Samsung', href: '/shop?q=Samsung', img: '/assets/shopads/samsung-sp.webp', tone: 'w' },
  { id: 'b2', fx: 'brand', k: 'APPLE · EVERY IPHONE', t: 'Every iPhone, every grade.', d: 'From the iPhone 8 to the newest Pro Max: screens, batteries and cameras.', chips: ['ORIGINAL', 'OLED', 'INCELL'], cta: 'Shop iPhone parts', href: '/shop?q=iPhone', img: '/assets/shopads/apple-sp.webp', tone: 'w' },
  { id: 'b3', fx: 'brand', k: 'XIAOMI · REDMI · POCO', t: 'Redmi and POCO, in stock.', d: 'The phones repair shops see most, with the parts on our shelf in Deira.', chips: ['IN STOCK', 'TRADE PRICES'], cta: 'Shop Xiaomi', href: '/shop?q=Xiaomi', img: '/assets/shopads/xiaomi-sp.webp', tone: 'd' },
  // owner (18 Nov, round 2): "more ads for all brands, a long list as you scroll" — each brand ad wears the brand's colour
  { id: 'b4', fx: 'brand', brand: 'huawei', k: 'HUAWEI · P · MATE · NOVA', t: 'Huawei parts, ready on the shelf.', d: 'Screens and batteries for P, Mate and Nova, every one tested in Deira.', chips: ['TESTED', 'IN STOCK'], cta: 'Shop Huawei', href: '/shop?q=Huawei', img: '/assets/shopads/huawei-sp.webp', tone: 'd' },
  { id: 'b5', fx: 'brand', brand: 'google', k: 'GOOGLE · PIXEL', t: 'Pixel screens, sharp as day one.', d: 'Original and OLED screens for Pixel 6 to the newest, with a written warranty.', chips: ['ORIGINAL', 'OLED'], cta: 'Shop Pixel', href: '/shop?q=Pixel', img: '/assets/shopads/google-sp.webp', tone: 'w' },
  { id: 'b6', fx: 'brand', brand: 'oppo', k: 'OPPO · RENO · A SERIES', t: 'Oppo parts for every Reno and A.', d: 'Screens, batteries and charging flex cables, ready for the counter.', chips: ['SCREENS', 'BATTERIES'], cta: 'Shop Oppo', href: '/shop?q=Oppo', img: '/assets/shopads/part-bat-oppo.webp', tone: 'w' },
  { id: 'b7', fx: 'brand', brand: 'redmi', k: 'REDMI · NOTE SERIES', t: 'Every Redmi Note, every grade.', d: 'The most repaired phones in the region, with parts at trade prices.', chips: ['ORIGINAL', 'INCELL', 'AAA'], cta: 'Shop Redmi', href: '/shop?q=Redmi', img: '/assets/shopads/part-bcv-redmi.webp', tone: 'd' },
  { id: 'b8', fx: 'brand', brand: 'honor', k: 'HONOR · X · MAGIC', t: 'Honor parts, tested twice.', d: 'Screens and batteries for the Honor X and Magic lines.', chips: ['TESTED TWICE', 'WARRANTY'], cta: 'Shop Honor', href: '/shop?q=Honor', img: '/assets/shopads/part-bat-honor.webp', tone: 'w' },
  { id: 'b9', fx: 'brand', brand: 'realme', k: 'REALME · C · GT', t: 'Realme, from C to GT.', d: 'Screens, back covers and charging ports for the realme range.', chips: ['IN STOCK', 'TRADE PRICES'], cta: 'Shop realme', href: '/shop?q=Realme', img: '/assets/shopads/part-bcv-realme.webp', tone: 'd' },
  { id: 'b10', fx: 'brand', brand: 'oneplus', k: 'ONEPLUS · NORD', t: 'OnePlus and Nord, fixed fast.', d: 'OLED screens and batteries for OnePlus and Nord phones.', chips: ['OLED', 'BATTERIES'], cta: 'Shop OnePlus', href: '/shop?q=OnePlus', img: '/assets/shopads/part-cam-oneplus.webp', tone: 'y' },
  { id: 'b11', fx: 'brand', brand: 'nokia', k: 'NOKIA · G · C SERIES', t: 'Nokia parts that last.', d: 'Screens and batteries for Nokia G and C phones, with a written warranty.', chips: ['WARRANTY', 'IN STOCK'], cta: 'Shop Nokia', href: '/shop?q=Nokia', img: '/assets/shopads/part-bat-nokia.webp', tone: 'w' },
  { id: 'b12', fx: 'brand', brand: 'poco', k: 'POCO · X · F · M', t: 'POCO parts at trade prices.', d: 'Screens and batteries for POCO X, F and M, ready in Deira.', chips: ['TRADE PRICES', 'TESTED'], cta: 'Shop POCO', href: '/shop?q=POCO', img: '/assets/shopads/part-cam-poco.webp', tone: 'd' },
  // owner (19 Nov): more kinds of ads, grouped by theme (services · brands · qualities · membership)
  { id: 's1', fx: 'stack', k: 'TRADE PRICES', t: 'Repair shops pay trade prices.', d: 'Apply once with your trade licence and every part shows your price.', chips: ['APPLY ONCE', 'EVERY GRADE'], cta: 'Get trade prices', href: '/wholesale', img: '/assets/shopads/single.webp', tone: 'd' },
  { id: 's2', fx: 'stack', k: 'PICK UP TODAY', t: 'Order now, collect in Deira.', d: 'Parts are ready at the counter in about 20 minutes during opening hours.', chips: ['SAME DAY', 'AL MURAR'], cta: 'Shop now', href: '/shop', img: '/assets/shopads/part-disp.webp', tone: 'w' },
  { id: 's3', fx: 'film', k: 'ASK SAMSOOM', t: 'Not sure which part fits?', d: 'Tell Samsoom the model. He finds the part, the grade and the price.', chips: ['ANY TIME', 'ANY LANGUAGE'], cta: 'Ask Samsoom', href: '/samsoom', img: '/assets/pose/film-24-480.webp', tone: 'y' },
  { id: 'm1', fx: 'card', k: 'SAM CHARGE', t: 'Points on every part you buy.', d: 'Your first purchase activates the card. Level up from Connected to Lightning.', chips: ['POINTS', 'LEVELS', 'PERKS'], cta: 'Get the card', href: '/membership', img: '/assets/se-logo-320.webp', tone: 'd' },
  { id: 'm2', fx: 'chips', k: 'MEDALS & LEVELS', t: 'Explore the site, earn chips.', d: 'Every medal adds points. Points unlock levels, and every level brings a reward.', chips: ['CHIPS', 'POINTS', 'REWARDS'], cta: 'See my bench', href: '/account#medals', img: '/assets/se-logo-320.webp', tone: 'w' },
  // owner (R12): "play ALL kinds of ads, even discounts, all locations, not just a few": deals, arrivals, warranty, places
  { id: 'n1', fx: 'part', k: 'JUST LANDED', t: 'New batteries, fresh on the shelf.', d: 'Genuine cells, capacity tested, with a written warranty.', chips: ['NEW ARRIVAL', 'CAPACITY TESTED'], cta: 'Shop batteries', href: '/shop?q=battery', img: '/assets/shopads/part-bat.webp', tone: 'w' },
  { id: 'n2', fx: 'part', k: 'CAMERAS · FRONT & REAR', t: 'Sharp again in ten minutes.', d: 'Front and rear cameras for every popular model, bench-tested.', chips: ['FRONT', 'REAR', 'LENSES'], cta: 'Shop cameras', href: '/shop?q=camera', img: '/assets/shopads/part-cam.webp', tone: 'd' },
  { id: 'w1', fx: 'part', k: 'WRITTEN WARRANTY', t: 'Every grade. Its own warranty.', d: 'The warranty is printed on your invoice, so you always know what you bought.', chips: ['ON THE INVOICE', 'EVERY GRADE'], cta: 'Read the warranty', href: '/legal', img: '/assets/shopads/part-sml.webp', tone: 'w' },
  { id: 'l1', fx: 'place', k: 'AL MURAR · DEIRA · DUBAI', t: 'Come by the counter.', d: 'Open every day in Al Murar. Pick up your order in about 20 minutes.', chips: ['PICK UP', 'OPEN DAILY'], cta: 'Get directions', href: '/contact', img: '/assets/shopads/bench-phone.webp', tone: 'd' },
  { id: 'l2', fx: 'place', k: 'MADRID · PLAZA MAYOR', t: 'Next stop: Madrid.', d: 'Our first branch outside Dubai is coming to the heart of Madrid.', chips: ['COMING SOON', 'SPAIN'], cta: 'Our story', href: '/story', img: '/assets/shopads/single.webp', tone: 'y' },
  { id: 'a5', fx: 'years', k: 'OUR EXPERIENCE', t: 'Since 2003. Same family, same street.', d: 'Twenty years of parts, repairs and honest prices in Deira.', chips: ['QUALITY', 'WARRANTY', 'PRICE'], cta: 'Our story', href: '/story', img: '/assets/shopads/part-acc.webp', tone: 'w' },
];
export const shopAds = (): Ad[] => { const s = siteRaw<Ad[] | null>('shop-ads', null); return s && s.length ? s : ADS_DEFAULT; };

const adBrand = (a: Ad) => (a.fx !== 'brand' ? undefined : a.brand || (a.id === 'b1' ? 'samsung' : a.id === 'b2' ? 'apple' : 'xiaomi'));
const FX: Record<string, AdItem['fx']> = { a1: 'parts', a2: 'grades', a3: 'fix', s3: 'sam', m1: 'card', m2: 'medals' };
export const toItem = (a: Ad): AdItem => ({ id: a.id, k: a.k, brand: adBrand(a), a: a.t, d: a.d, cta: a.cta, href: a.href, pic: a.img, loose: !a.img.startsWith('/assets/shopads/'), fx: FX[a.id] });

/** the long advert between the rows. Every place in the list has one theme and turns only through it. */
export default function InlineAd({ slot, lastCat, only, start }: { slot: number; lastCat?: string; only?: Ad; start?: number }) {
  const THEMES: ((a: Ad) => boolean)[] = [
    (a) => ['a3', 'a4', 's1', 's2', 's3'].includes(a.id),
    (a) => a.fx === 'brand',
    (a) => a.fx === 'grades' || a.id === 'a1' || a.id === 'b1',
    (a) => a.id === 'm1' || a.id === 'm2' || a.id === 'a5',
    (a) => a.fx === 'deal' || a.fx === 'part',
    (a) => a.fx === 'place' || a.id === 'a4' || a.id === 's2',
  ];
  const many = products().length;
  const list = useMemo(() => {
    if (only) return [toItem(only)];
    const all = shopAds(), th = THEMES[(slot - 1 + 5) % THEMES.length];
    let pick = all.filter(th); if (pick.length < 2) pick = all;
    const n = pick.length, off = Math.floor((slot - 1) / THEMES.length) * 2, rot = pick.map((_, k) => pick[(k + off) % n]);
    if (lastCat && allowed('booster')) { const m = rot.findIndex((a) => a.cat === lastCat); if (m > 0) rot.unshift(...rot.splice(m, 1)); }
    const out = rot.slice(0, 6).map(toItem), deals = (slot - 1 + 5) % THEMES.length === 4 ? products().filter((p) => p.deal > 0) : [];
    if (deals.length) out.unshift({ ...ctxAds({ kind: 'deals', items: deals }, () => {})[0], go: undefined, href: '/deals' });
    return out;
  }, [slot, lastCat, only, many]); // eslint-disable-line react-hooks/exhaustive-deps
  return <AdStage list={list} size="row" start={start ?? slot} />;
}
