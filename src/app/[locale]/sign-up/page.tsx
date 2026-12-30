import type { Metadata } from 'next';
import { getLocale, getTranslations } from 'next-intl/server';

import { APP_HOME } from '@/config/navigation';
import { SignUpForm } from '@/domains/account';
import { PageHeading } from '@/domains/ui';
import { redirect } from '@/i18n/navigation';
import { currentUser } from '@/lib/session/session';

export const generateMetadata = async (): Promise<Metadata> => {
  const t = await getTranslations('account');
  return { title: t('signUpTitle') };
};

const SignUpPage = async () => {
  if (await currentUser()) {
    redirect({ href: APP_HOME, locale: await getLocale() });
  }
  const t = await getTranslations('account');
  return (
    <>
      <PageHeading title={t('signUpTitle')} />
      <SignUpForm />
    </>
  );
};

export default SignUpPage;
