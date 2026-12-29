'use client';
// P1 · Wrap any page in this: the shared frame (nav, footer, cart, Samsoom…) plus the language system, the offline notice
// and Samsoom's tour/help (which also walks through the page's own [data-tour-step] elements).
import dynamic from 'next/dynamic';
import { stay } from '@/lib/stay';
import { useEffect, useState } from 'react';
import { isEmbed } from '@/lib/embed';
import LangPop from '@/components/home/LangPop';
import NetNotice from '@/components/home/NetNotice';
import RotateNotice from '@/components/home/RotateNotice';
import SamsoomTour from '@/components/home/SamsoomTour';
import { installI18n } from '@/i18n/lang';
import { loadRemoteCatalog } from '@/lib/remoteCatalog';
import { startAccountSync } from '@/lib/accountSync';
import SiteSettings from './SiteSettings';
import LangLoading from './LangLoading';
import SiteControls from './SiteControls';
import FitText from './FitText';
import PageLife from './PageLife';
import OffscreenPause from '@/components/perf/OffscreenPause';

if (typeof window !== 'undefined') {
  installI18n(); loadRemoteCatalog(); startAccountSync();
  // R9: pages render in the browser, so a link like /legal#privacy waits for its section to exist, then scrolls to it
  if (location.hash.length > 1) { const id = decodeURIComponent(location.hash.slice(1)); let n = 0; const iv = window.setInterval(() => { const el = document.getElementById(id); if (el || ++n > 40) { window.clearInterval(iv); if (el) window.setTimeout(() => window.scrollTo({ top: el.getBoundingClientRect().top + window.scrollY - 90, behavior: 'smooth' }), 150); } }, 100); }
}
// the frame reads window globals (data, language) while rendering, like the home page, so it renders in the browser
const SiteFrame = dynamic(stay(() => import('./SiteFrame')), { ssr: false, loading: () => <div className="sp-boot" aria-hidden="true" /> });

export default function SitePage({ children }: { children: React.ReactNode }) {
  // R11 (speed): inside the home page's iPad the shop is only a picture in motion, so none of the site's overlays,
  // tours, sounds or watchers start there (they used to load a second time, inside the iframe, and slow the home page)
  const [emb, setEmb] = useState<boolean | null>(null);
  useEffect(() => { setEmb(isEmbed()); if (isEmbed()) document.documentElement.classList.add('se-embed'); }, []);
  return (
    <div id="dc-root">
      <SiteFrame __page={children} />
      {emb === false ? (
        <>
          <SiteSettings />
          <LangPop />
          <NetNotice />
      <RotateNotice />
          <SamsoomTour />
          <FitText />
          <PageLife />
          <OffscreenPause />
          <LangLoading />
          <SiteControls />
        </>
      ) : null}
    </div>
  );
}
