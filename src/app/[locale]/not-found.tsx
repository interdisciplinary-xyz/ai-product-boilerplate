import { useTranslations } from 'next-intl';

import { buttonClass, PageHeading } from '@/domains/ui';
import { Link } from '@/i18n/navigation';

const NotFound = () => {
  const t = useTranslations('system');
  return (
    <>
      <PageHeading intro={t('notFoundIntro')} title={t('notFoundTitle')} />
      <Link className={buttonClass()} href='/'>
        {t('home')}
      </Link>
    </>
  );
};

export default NotFound;
