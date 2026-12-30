import type { Metadata } from 'next';
import { getTranslations } from 'next-intl/server';

import { New__Single__Form, __Single__List } from '@/domains/__plural__';
import { load__Plural__ } from '@/domains/__plural__/server';
import { requirePageUser } from '@/domains/account/server';
import { PageHeading } from '@/domains/ui';

export const generateMetadata = async (): Promise<Metadata> => {
  const t = await getTranslations('__plural__');
  return { title: t('title') };
};

const __Plural__Page = async () => {
  const user = await requirePageUser();
  const [t, items] = await Promise.all([
    getTranslations('__plural__'),
    load__Plural__(user.id),
  ]);
  return (
    <>
      <PageHeading title={t('title')} />
      <New__Single__Form />
      <__Single__List items={items} />
    </>
  );
};

export default __Plural__Page;
