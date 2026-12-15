// R9 · the questions people ask, by topic. Each page shows its own topic; /faq shows them all with a search. Answers that
// depend on the owner's final terms say "sample". The Control Room can override any topic (site key 'faq').
export type Topic = 'shop' | 'repair' | 'wholesale' | 'worldwide' | 'payments' | 'membership' | 'account' | 'visit';
export const TOPICS: { id: Topic; name: string; theme: string; icon: string }[] = [
  { id: 'shop', name: 'Parts & grades', theme: 'label', icon: 'M21 8 12 3 3 8v8l9 5 9-5zM3 8l9 5 9-5M12 13v8' },
  { id: 'repair', name: 'Repairs', theme: 'ticket', icon: 'M14.7 6.3a4 4 0 0 0-5.4 5.4L3 18l3 3 6.3-6.3a4 4 0 0 0 5.4-5.4l-2.6 2.6-2.4-.6-.6-2.4z' },
  { id: 'wholesale', name: 'Trade & wholesale', theme: 'pallet', icon: 'M3 21h18M5 21V10l7-5 7 5v11M9 21v-6h6v6' },
  { id: 'worldwide', name: 'Shipping worldwide', theme: 'ship', icon: 'M12 22a10 10 0 1 0 0-20 10 10 0 0 0 0 20zM2 12h20M12 2c3 3 4 6 4 10s-1 7-4 10c-3-3-4-6-4-10s1-7 4-10' },
  { id: 'payments', name: 'Payments', theme: 'card', icon: 'M2 6h20v12H2zM2 10h20M6 15h4' },
  { id: 'membership', name: 'Sam Rewards cards', theme: 'chip', icon: 'M6 6h12v12H6zM9 2v4M15 2v4M9 18v4M15 18v4M2 9h4M2 15h4M18 9h4M18 15h4' },
  { id: 'visit', name: 'Visiting us', theme: 'ticket', icon: 'M12 22s7-6.2 7-12a7 7 0 0 0-14 0c0 5.8 7 12 7 12zM12 12.5a2.5 2.5 0 1 0 0-5 2.5 2.5 0 0 0 0 5z' },
  { id: 'account', name: 'Your account', theme: 'bench', icon: 'M12 12a4 4 0 1 0 0-8 4 4 0 0 0 0 8zM4 21a8 8 0 0 1 16 0' },
];
export const FAQ: Record<Topic, [string, string][]> = {
  // owner (18 Nov): "the Good to know may be missing stuff": every grade and maker named as in the shop, and how ordering,
  // delivery, returns, payment, alerts, compare, trade lists and stock really work
  shop: [
    ['What do the grades mean?', 'Original is the part the phone maker fits. Compatible is made by a third party to fit and work like it. Standard is everyday quality at a fair price. AAA is a high-grade copy close to the original, and AA a step under it. OLED Soft, OLED Big and OLED Small are OLED screens (flexible, full-size or compact panels). Incell is an LCD with the touch built in, the budget choice. Other means a quality we source on request. Every part shows its grade as a coloured tag.'],
    ['What do the manufacturer names mean?', 'On screens, the outlined tag shows who made the panel: Service Pack (the maker\'s own service box), OEM, Repaired OLED (an original OLED panel restored and tested), GX, ZY, YK and Taiwan (trusted aftermarket factories), or Other. Other parts show their grade only.'],
    ['Is every part tested?', 'Yes. Screens, batteries, cameras and flex cables are tested on the bench before they ship or are fitted.'],
    ['How do I know a part fits my phone?', 'Add your phone under My devices and the shop marks every part that fits. Not sure of your model? Use Find My Part, ask Samsoom, or send him a photo of Settings → About.'],
    ['How do I order?', 'Add parts to the cart and send the order, or tap Order on WhatsApp or WeChat on any part. The team confirms stock and the final price before you pay.'],
    ['Can I collect it, or do you deliver?', 'Collect it at the counter in Al Murar, Deira (often the same day), have it delivered in the UAE, or shipped worldwide every week.'],
    ['How do I pay?', 'Cash or card at the counter, bank transfer, or a payment link on WhatsApp. The Payments page has the details.'],
    ['What warranty do parts have?', 'Each grade has its own warranty, shown on the part. Original grades carry the longest. The full terms are on the Warranty page.'],
    ['Can I return a part?', 'A faulty part is replaced or refunded within its warranty when it is returned unfitted and undamaged, with the invoice. Fitted parts are checked on our bench first.'],
    ['How do I get trade prices?', 'Apply for a trade account. Once it is approved, every part shows your trade price, and you can paste a whole parts list into Samsoom\'s Trade list.'],
    ['Can I be told when a part is back or cheaper?', 'Yes. Tap the bell on any part, or use Stock alert and Price watch in Samsoom. The bell at the top rings when it happens.'],
    ['How does Compare work?', 'Tap the two-cards button on up to three parts, then Compare now: price, warranty, rating and stock side by side, with the best value marked.'],
    ['Is the stock number exact?', 'It is an estimate that updates through the day. The team confirms it on WhatsApp before you pay.'],
    ['Are the prices on the site final?', 'Prices come straight from our stock system. Our team confirms stock and the final price before any order is charged.'],
  ],
  repair: [
    ['How long does a repair take?', 'Most screen and battery fits take under an hour while you wait in Deira. Board work can take a day or more; we tell you before we start.'],
    ['Do I pay before the repair?', 'No. You see the part price and fitting fee upfront, approve it, and pay when the phone is ready.'],
    ['Will my data be safe?', 'We do not need your passcode for most repairs, and we never open your apps or photos. Back up your phone before any repair to be safe.'],
    ['What if the repair does not work?', 'If we cannot fix it, you pay nothing for the fitting. Repairs carry the warranty of the part used.'],
    ['How do I find my model?', 'Look in Settings → About phone for the model number (for example SM-A546). The Repair page shows where to find it on each brand.'],
  ],
  wholesale: [
    ['Who can get trade prices?', 'Repair shops, phone shops and resellers with a valid trade licence. Apply once; after approval every part shows your trade price.'],
    ['Is there a minimum order?', 'No fixed minimum for approved trade accounts. Bulk quotes are available for larger orders.'],
    ['How fast is approval?', 'Usually within one working day after we check your licence.'],
    ['Can I order on credit?', 'Credit terms are offered to long-standing trade partners case by case. Ask your account manager.'],
  ],
  worldwide: [
    ['Do you ship outside the UAE?', 'Yes. We ship to the GCC, Africa, Asia and Europe by courier or cargo. Delivery time and cost are shown before you pay.'],
    ['Who pays customs and duties?', 'Duties are paid by the receiver unless agreed otherwise. We provide a full commercial invoice for every shipment.'],
    ['Can you ship to a freight forwarder?', 'Yes. Give us the forwarder address in Dubai and we deliver it there, often the same day.'],
    ['How are parts packed?', 'Screens travel in rigid cartons with foam; batteries ship under dangerous-goods rules.'],
  ],
  payments: [
    ['Which payment methods do you accept?', 'The methods available today are listed on the Payments page. The owner switches methods on and off, so the list is always current.'],
    ['Is VAT included?', 'Prices for UAE customers include 5% VAT, shown separately at checkout. Export orders are zero-rated.'],
    ['Can I pay cash in the shop?', 'Yes, cash and card are accepted in our Deira shop.'],
    ['Can I see prices in another currency?', 'Yes. Prices are set in AED, and the switch above the parts shows every price in EUR or USD at the live rate. You always pay the AED amount we confirm with you.'],
  ],
  membership: [
    ['What is Sam Charge?', 'Our membership: one card for customers, one for repair shops and suppliers, and an invitation-only card for our most loyal customers.'],
    ['Do repairs earn points?', 'Yes. The part and the fitting fee both count.'],
    ['How do I join?', 'Create an account. The customer card is yours at once; the trade card follows trade approval.'],
    ['Can I have more than one card?', 'Yes. A repair shop owner can hold a Sam Supply card for the business and a Sam Rewards card for personal purchases. Both show in My Bench.'],
    ['Do points expire?', 'Points stay as long as your account is active (at least one purchase a year). The exact rules are confirmed by the owner before launch.'],
    ['I already have a physical card. How do I connect it?', 'Sign in to My Bench, open Points & card and type the number printed on your card (it looks like SC 123 456 2700).'],
    ['How is the Grid level calculated?', 'From your approved trade orders in the last 30 days. It is reviewed every month; you never drop more than one level at a time.'],
  ],
  account: [
    ['Do I need an account to order?', 'No. You can check out as a guest. An account keeps your orders, devices, saved parts and points in one place.'],
    ['When can I write a review?', 'After staff confirm your order. Reviews are marked Verified purchase so other buyers can trust them.'],
    ['Can I save the phones I repair most?', 'Yes. Add them under My devices in the Shop or in your account, and every part that fits them is marked for you.'],
    ['How do I delete my data?', 'Use the privacy form on the Contact page. We answer within 30 days.'],
  ],
  visit: [
    ['Where is the shop?', 'In Al Murar, Deira, Dubai (Plus Code 78G4+3H2). The map on this page opens directions in Google Maps.'],
    ['When are you open?', 'Every day except Sunday, in two shifts with a break in the afternoon. The hours on this page are always the current ones, in Dubai time.'],
    ['Is the Madrid branch open?', 'Not yet. The opening date will be announced here and on our social pages.'],
    ['Can I message instead of calling?', 'Yes. WhatsApp is the fastest way to reach the shop, also for photos of a part or a broken phone.'],
    ['Do I need an appointment for a repair?', 'No. Walk in for a free check. Booking online first saves your place on the bench.'],
  ],
};
