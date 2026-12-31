import type { Metadata, Viewport } from 'next';
import { THEME_BOOT } from '@/lib/theme';
import PageSwitch from '@/components/site/PageSwitch';
import { ReportHost } from '@/components/shop/ShareSheets';
import CurrencyPop from '@/components/shop/CurrencyPop';
import Guard from '@/components/site/Guard';
import FormBubble from '@/components/site/FormBubble';
import Script from 'next/script';
import { DC_FONT_CSS, DC_SCRIPTS } from '@/dc/head';
import { windowFacts } from '@/content/facts';
import { PRE_PAINT } from '@/i18n/prepaint';
import '@/styles/arabic.css';
import '@/styles/dc-base.css';
import '@/styles/dc.css';
import '@/styles/live-board.css';
import '@/styles/bench-test.css';
import '@/styles/showcase.css';
import '@/styles/deals.css';
import '@/styles/repair.css';
import '@/styles/wholesale.css';
import '@/styles/worldwide.css';
import '@/styles/story.css';
import '@/styles/team.css';
import '@/styles/who.css';
import '@/styles/circuit.css';
import '@/styles/meet.css';
import '@/styles/feed.css';
import '@/styles/feedwall.css';
import '@/styles/medals.css';
import '@/styles/visit.css';
import '@/styles/finale.css';
import '@/styles/fmp.css';
import '@/styles/fmp2.css';
import '@/styles/titles.css';
import '@/styles/boot.css';
import '@/styles/langpop.css';
import '@/styles/pages.css';
import '@/styles/cine.css';
import '@/styles/store.css';
import '@/styles/shop.css';
import '@/styles/tags.css';
import '@/styles/tags5.css';
import '@/styles/account.css';
import '@/styles/info.css';
import '@/styles/staff-door.css';
import '@/styles/studio.css';
import '@/styles/system.css';
import '@/styles/sequence.css';
import '@/styles/ipad-ad.css';
import '@/styles/phone.css';
import '@/styles/dark-popups.css';
import '@/styles/hero-final.css';
import '@/styles/lit.css';
import '@/styles/shop-r17.css'; // Shop round 17 (owner CC 26-56 + UC): one place for every Shop rule
import '@/styles/tags6.css'; // R17 approved tag colours (best-to-basic tiers), last so it wins
import '@/styles/popups-r18.css'; // owner R18 pop-ups, last so it wins
import '@/styles/home-r18e.css'; // owner R18 batch E section visuals
import '@/styles/popups-r19.css'; // owner R19 pop-ups, last so it wins
import '@/styles/popups-r20.css'; // owner R20, last so it wins
import '@/styles/compact-r32.css'; // R32 F1: compact phone + tablet
import '@/styles/resize.css'; // R32: the resize rules (laptop size x S), last so it wins
import '@/styles/resize-gen.css'; // R32: generated per text style by the resize audit (laptop x S)
import '@/styles/r33.css'; // R33: owner's 28 Dec round, last
import '@/styles/r36.css'; // R36: owner's 29 Dec round
import '@/styles/r37.css'; // R37: Complete Comments pp 65-111, last of all
import '@/styles/r38.css'; // R38: My Bench, sign-up, contact (Complete Comments pp 87-111)
import '@/styles/r40.css'; // R40: the one shared material + one Q&A look, last of all
import '@/styles/stage.css'; // R40: the stage pop-up family (language, currency, globe menu)
import '@/styles/badge-icons.css';
import '@/styles/fmp-r40.css'; // R40: the badge icons that act
import '@/styles/finale-room.css'; // R40: the closing studio
import '@/styles/film.css';
import '@/styles/r42.css'; // R42: Home, section by section
import '@/styles/home-r44.css'; // Home, read again against the owner's document
import '@/styles/achieve.css'; // the achievement pop-up and its coins
import '@/styles/shop-list.css'; // R47: the list bar, Sort, the filters window, how to compare
import '@/styles/shop-ads.css'; // R47: every advert in the Shop, one stage
import '@/styles/shop-view.css'; // R47: the open product
import '@/styles/shop-top.css'; // R47: the way back, My devices, the shop's entry
import '@/styles/search-one.css'; // R47: the open search is one frame
import '@/styles/dark-pages.css'; // the plain white pages in dark mode, last
import '@/styles/cart.css'; // R50: the cart, the preview, the thank-you page, the PDF buttons

export const metadata: Metadata = {
  metadataBase: new URL(process.env.NEXT_PUBLIC_SITE_URL || (process.env.VERCEL_PROJECT_PRODUCTION_URL ? 'https://' + process.env.VERCEL_PROJECT_PRODUCTION_URL : 'http://localhost:3000')),
  // R35: Google Search Console and Bing Webmaster Tools prove the owner by a code in the page. Paste each code into the
  // Vercel project's environment variables (no code change needed); empty means no tag
  verification: {
    ...(process.env.NEXT_PUBLIC_GOOGLE_SITE_VERIFICATION ? { google: process.env.NEXT_PUBLIC_GOOGLE_SITE_VERIFICATION } : {}),
    ...(process.env.NEXT_PUBLIC_BING_SITE_VERIFICATION ? { other: { 'msvalidate.01': process.env.NEXT_PUBLIC_BING_SITE_VERIFICATION } } : {}),
  },
  title: 'Sam Electronics - Home', // R6 §01: "Sam Electronics - <page>" (src/components/site/TabTitle.tsx keeps it in the visitor's language)
  description:
    'Sam Electronics L.L.C, Al Murar, Deira, Dubai: wholesale and retail mobile phone spare parts, repairs and worldwide shipping since 2003. Quality · Warranty · Price.',
  // owner (18 Nov): the new mark (steel bezel, yellow LED ring, white face); was: the original round logo with a Signal Yellow ring (scripts/favicon/make-favicons.py); 16px = the two devices
  icons: {
    icon: [
      { url: '/favicon-32.png', sizes: '32x32', type: 'image/png' },
      { url: '/favicon-16.png', sizes: '16x16', type: 'image/png' },
      { url: '/favicon-48.png', sizes: '48x48', type: 'image/png' },
    ],
    shortcut: '/favicon.ico',
    apple: '/apple-touch-icon.png',
  },
  manifest: '/manifest.webmanifest',
};

export const viewport: Viewport = { width: 'device-width', initialScale: 1, viewportFit: 'cover', themeColor: '#26282B' };

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    // R16: the boot script sets the language, direction and loading classes on <html> before React starts, on purpose
    <html lang="en" suppressHydrationWarning>
      <head>
        <script dangerouslySetInnerHTML={{ __html: THEME_BOOT }} />
        {/* R32 rule 1 (owner): a phone or tablet held sideways shows the laptop layout itself, shrunk to fit: the page is laid
            out 1280 wide (the laptop layout's narrowest width) and the browser scales it to the screen. Upright = device
            width and the upright rules (styles/resize.css). Re-checked on every turn. */}
        <script dangerouslySetInnerHTML={{ __html: "(function(){var W=1280,L='width='+W+', viewport-fit=cover',P='width=device-width, initial-scale=1, viewport-fit=cover';function fit(){var ms=document.querySelectorAll('meta[name=viewport]');if(!ms.length)return;var big=Math.max(screen.width,screen.height),touch=matchMedia('(pointer: coarse)').matches,land=matchMedia('(orientation: landscape)').matches;var want=touch&&land&&big<W?L:P;ms.forEach(function(m){if(m.getAttribute('content')!==want)m.setAttribute('content',want);});document.documentElement.toggleAttribute('data-side',want===L);var pg=location.pathname.split('/')[1]||'home';if(document.documentElement.getAttribute('data-pg')!==pg)document.documentElement.setAttribute('data-pg',pg);}fit();document.addEventListener('DOMContentLoaded',fit);addEventListener('orientationchange',function(){setTimeout(fit,60)});matchMedia('(orientation: landscape)').addEventListener('change',fit);new MutationObserver(fit).observe(document.documentElement,{subtree:true,childList:true,attributes:true,attributeFilter:['content']});})();" }} />
        {/* R55 (owner: "on the phone it doesn't stop you from scrolling"): --pvw is the page width in px (Safari misreads vw inside zoomed
            boxes), and while the opening logo or the page-switch logo is on screen the page behind it cannot be swiped, wheeled or keyed away. */}
        <script dangerouslySetInnerHTML={{ __html: "(function(){var d=document,h=d.documentElement;function w(){var v=(h.clientWidth||innerWidth)+'px';if(h.style.getPropertyValue('--pvw')!==v)h.style.setProperty('--pvw',v)}w();addEventListener('resize',w);d.addEventListener('DOMContentLoaded',w);addEventListener('load',w);var asked=0;function first(){if(location.pathname!=='/'||performance.now()>16000||h.classList.contains('se-embed'))return false;try{if(d.querySelector('[role=dialog][aria-modal=true]'))asked=1;return !asked&&!localStorage.getItem('se-lang')}catch(e){return false}}var K={ArrowUp:1,ArrowDown:1,PageUp:1,PageDown:1,Home:1,End:1,' ':1},seen=0;function up(){return h.classList.contains('se-boot')||h.classList.contains('se-pswitch')||!!d.querySelector('.se-bootv:not([data-leaving])')||first()}function inner(t){for(;t&&t!==d.body&&t!==h;t=t.parentElement){if(t.nodeType===1&&t.scrollHeight>t.clientHeight+1&&/auto|scroll/.test(getComputedStyle(t).overflowY))return 1}return 0}function b(e){if(e.type==='keydown'&&(!K[e.key]||/^(INPUT|TEXTAREA|SELECT|BUTTON)$/.test((e.target||{}).tagName||'')))return;if(e.cancelable&&!e.ctrlKey&&up()&&!inner(e.target))e.preventDefault()}var E=['touchmove','wheel','keydown'];E.forEach(function(k){addEventListener(k,b,{passive:false})});h.classList.toggle('se-held',up());var iv=setInterval(function(){var u=up();h.classList.toggle('se-held',u);if(u){seen=1;return}if((seen||d.readyState==='complete')&&d.readyState!=='loading'){clearInterval(iv);E.forEach(function(k){removeEventListener(k,b)})}},120)})();" }} />
        {/* R11b: e-mail links (password reset, sign-up confirm) that land on any page are forwarded to My Bench with their sign-in code */}
        <script dangerouslySetInnerHTML={{ __html: "(function(){try{var h=location.hash||'',q=location.search||'';if(location.pathname!=='/account'&&/type=(recovery|signup|email|invite|magiclink)|access_token=|error_code=/.test(h+q)){var r=/type=recovery/.test(h+q)?'?reset=1':'?verified=1';location.replace('/account'+r+h);}}catch(e){}})();" }} />
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link rel="preconnect" href="https://fonts.gstatic.com" crossOrigin="" />
        {DC_FONT_CSS.map((href) => (
          // eslint-disable-next-line @next/next/no-page-custom-font
          <link key={href} rel="stylesheet" href={href} />
        ))}
      </head>
      <body>
        {/* G9: Arabic or English before the first paint. */}
        <Script id="se-lang" strategy="beforeInteractive">
          {PRE_PAINT}
        </Script>
        {/* Company facts for public/se-data.js (must run before it). */}
        <Script id="se-facts" strategy="beforeInteractive">
          {`window.SE_FACTS=${JSON.stringify(windowFacts()).replace(/</g, '\\u003c')};`}
        </Script>
        {/* Data + engine globals the design components read from window (files in public/, unchanged from the design). */}
        {DC_SCRIPTS.map((src) => (
          <Script key={src} src={'/' + src} strategy={src === 'image-slot.js' ? 'lazyOnload' : src === 'se-ipad-ad.js' ? 'afterInteractive' : 'beforeInteractive'} /* R6 Part A: only Find My Part uses image-slot. Speed pass: the two ad engines (about 105 KB) load after hydration; their canvases already retry until the engine exists */ />
        ))}
        {children}
        <PageSwitch />
        {/* owner R20 #18: Report works on every page (it was only mounted inside the Shop) */}
        <ReportHost />
        <CurrencyPop />
        <Guard />
        <FormBubble />
      </body>
    </html>
  );
}
