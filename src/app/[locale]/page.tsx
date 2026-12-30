import { getTranslations } from 'next-intl/server';

import { APP_HOME } from '@/config/navigation';
import { buttonClass } from '@/domains/ui';
import { Link } from '@/i18n/navigation';
import { currentUser } from '@/lib/session/session';

const HomePage = async () => {
  const [t, user] = await Promise.all([getTranslations('home'), currentUser()]);
  return (
    <div className='max-w-3xl py-10 sm:py-20'>
      <h1 className='text-5xl leading-[1.05] font-bold tracking-tight text-balance sm:text-7xl'>
        {t('title')}
      </h1>
      <p className='mt-6 max-w-xl text-xl text-muted'>{t('intro')}</p>
      <Link
        className={`${buttonClass()} mt-10`}
        href={user ? APP_HOME : '/sign-up'}
      >
        {t('cta')}
      </Link>
    </div>
  );
};

export default HomePage;
