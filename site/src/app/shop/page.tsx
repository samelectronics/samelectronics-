import Faq from '@/components/site/Faq';
import SitePage from '@/components/site/SitePage';
import TabTitle from '@/components/site/TabTitle';
import Shop from '@/components/shop/Shop';
import { catalog, crumbsLd, abs, seoName } from '@/lib/seo';

export const metadata = { title: 'Sam Electronics - Shop', description: 'Every mobile phone part in every grade: screens, batteries, flex cables, back covers, frames, cameras. Retail and trade prices, Dubai.' };

// R36 J11 (owner: product titles in a form Google can read): the shop list carries an ItemList of its parts (each one
// links to its own /p/ page, which has the full Product data with price, grade and stock) and the breadcrumb.
function shopLd() {
  const parts = catalog().parts;
  return [
    { '@context': 'https://schema.org', '@type': 'ItemList', name: 'Sam Electronics parts shop', numberOfItems: parts.length,
      itemListElement: parts.map((p, i) => ({ '@type': 'ListItem', position: i + 1, url: abs('/p/' + p.slug), name: seoName(p) })) },
    crumbsLd([['Home', '/'], ['Shop', '/shop']]),
  ];
}

export default function Page() {
  return (
    <>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(shopLd()) }} />
      <TabTitle page="Shop" ar="المتجر" />
      <SitePage><Shop /><Faq topic="shop" limit={6} /></SitePage>
    </>
  );
}
