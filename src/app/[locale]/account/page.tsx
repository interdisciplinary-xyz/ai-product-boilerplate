import type { Metadata } from 'next';
import { getFormatter, getTranslations } from 'next-intl/server';

import { DeleteAccountForm, SignOutButton } from '@/domains/account';
import { loadBudget, requirePageUser } from '@/domains/account/server';
import { PageHeading } from '@/domains/ui';

export const generateMetadata = async (): Promise<Metadata> => {
  const t = await getTranslations('account');
  return { title: t('title') };
};

const AccountPage = async () => {
  const user = await requirePageUser();
  const [t, format, budget] = await Promise.all([
    getTranslations('account'),
    getFormatter(),
    loadBudget(user.id),
  ]);
  const usd = (value: number) =>
    format.number(value, { currency: 'USD', style: 'currency' });
  const facts = [
    [t('name'), user.name],
    [t('email'), user.email],
    [
      t('budgetLabel'),
      t('budgetValue', {
        limit: usd(budget.limitUsd),
        spent: usd(budget.spentUsd),
      }),
    ],
  ] as const;
  return (
    <>
      <PageHeading title={t('title')} />
      <dl className='mb-8 grid max-w-2xl gap-x-8 gap-y-3 sm:grid-cols-[auto_1fr]'>
        {facts.map(([label, value]) => (
          <div className='contents' key={label}>
            <dt className='text-muted'>{label}</dt>
            <dd className='wrap-break-word'>{value}</dd>
          </div>
        ))}
      </dl>
      <SignOutButton />
      <section className='mt-16 border-t border-line pt-8'>
        <h2 className='text-xl font-semibold'>{t('deleteTitle')}</h2>
        <p className='mt-1 mb-5 text-muted'>{t('deleteIntro')}</p>
        <DeleteAccountForm />
      </section>
    </>
  );
};

export default AccountPage;
