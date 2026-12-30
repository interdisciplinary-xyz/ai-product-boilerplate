import type { Metadata } from 'next';
import { getTranslations } from 'next-intl/server';

import { requirePageUser } from '@/domains/account/server';
import { NewBriefForm } from '@/domains/briefs';
import { PageHeading } from '@/domains/ui';

export const generateMetadata = async (): Promise<Metadata> => {
  const t = await getTranslations('briefs');
  return { title: t('newTitle') };
};

const NewBriefPage = async () => {
  await requirePageUser();
  const t = await getTranslations('briefs');
  return (
    <>
      <PageHeading intro={t('newIntro')} title={t('newTitle')} />
      <NewBriefForm />
    </>
  );
};

export default NewBriefPage;
