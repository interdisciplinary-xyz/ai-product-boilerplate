'use client';

import { useTranslations } from 'next-intl';

import { Button, PageHeading } from '@/domains/ui';

/** The error itself was reported by `src/instrumentation.ts`. */
const ErrorPage = ({ reset }: { reset: () => void }) => {
  const t = useTranslations('system');
  return (
    <>
      <PageHeading intro={t('errorIntro')} title={t('errorTitle')} />
      <Button onClick={reset}>{t('retry')}</Button>
    </>
  );
};

export default ErrorPage;
