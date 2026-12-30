import type { Metadata } from 'next';
import { getTranslations } from 'next-intl/server';

import { requirePageUser } from '@/domains/account/server';
import { BriefList } from '@/domains/briefs';
import { loadBriefs } from '@/domains/briefs/server';
import { buttonClass, PageHeading } from '@/domains/ui';
import { Link } from '@/i18n/navigation';

export const generateMetadata = async (): Promise<Metadata> => {
  const t = await getTranslations('briefs');
  return { title: t('title') };
};

const BriefsPage = async () => {
  const user = await requirePageUser();
  const [t, firstPage] = await Promise.all([
    getTranslations('briefs'),
    loadBriefs(user.id),
  ]);
  return (
    <>
      <PageHeading
        action={
          <Link className={buttonClass()} href='/briefs/new'>
            {t('create')}
          </Link>
        }
        title={t('title')}
      />
      <BriefList firstPage={firstPage} />
    </>
  );
};

export default BriefsPage;
