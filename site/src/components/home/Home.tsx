'use client';
import dynamic from 'next/dynamic';
import { stay } from '@/lib/stay';
import OffscreenPause from '@/components/perf/OffscreenPause';
import HScrollArrows from '@/components/perf/HScrollArrows';
import CircuitSurge from '@/components/perf/CircuitSurge';
import SectionFX from '@/components/perf/SectionFX';
import ScrollSafe from '@/components/perf/ScrollSafe';
import LangPop from '@/components/home/LangPop';
import SectionLife from '@/components/home/SectionLife';
import NetNotice from '@/components/home/NetNotice';
import RotateNotice from '@/components/home/RotateNotice';
import StepScroll from '@/components/home/StepScroll';
import SamsoomTour from '@/components/home/SamsoomTour';
import SiteSettings from '@/components/site/SiteSettings';
import LangLoading from '@/components/site/LangLoading';
import SiteControls from '@/components/site/SiteControls';
import FitText from '@/components/site/FitText';
import { installI18n } from '@/i18n/lang';

// G9: the language is applied before the home page renders, so nothing flashes in the other language.
if (typeof window !== 'undefined') installI18n();

// The home page is the design's Home v3. Its components read window globals and measure the
// viewport while rendering, so it renders in the browser only.
const HomeV3 = dynamic(stay(() => import('@/components/dc/HomeV3')), { ssr: false });

export default function Home() {
  return (
    <div id="dc-root">
      <HomeV3 />
      <OffscreenPause />
      <ScrollSafe />
      <HScrollArrows />
      <CircuitSurge />
      <SectionFX />
      <LangPop />
      <SectionLife />
      <NetNotice />
      <RotateNotice />
      <StepScroll />
      <SamsoomTour />
      <SiteSettings />
      <FitText />
      <LangLoading />
      <SiteControls />
    </div>
  );
}
