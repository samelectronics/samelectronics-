import TabTitle from '@/components/site/TabTitle';
import SamsoomAdmin from './SamsoomAdmin';

export const metadata = { title: 'Sam Electronics - Samsoom admin', robots: { index: false, follow: false } };

export default function Page() {
  return (
    <>
      <TabTitle page="Samsoom admin" ar="إدارة سمسوم" />
      <SamsoomAdmin />
    </>
  );
}
