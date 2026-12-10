import SitePage from '@/components/site/SitePage';
import Faq from '@/components/site/Faq';
import TabTitle from '@/components/site/TabTitle';
import Membership from '@/components/info/Membership';

export const metadata = { title: 'Sam Electronics - Sam Charge', description: 'Sam Charge, Sam Supply and Sam Partner: the three Sam Electronics membership cards, their levels, points and perks.' };

export default function Page() {
  return (
    <>
      <TabTitle page="Sam Charge" ar="سام تشارج" />
      <SitePage><Membership /><Faq topic="membership" /></SitePage>
    </>
  );
}
