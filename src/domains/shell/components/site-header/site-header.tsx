import { getTranslations } from 'next-intl/server';

import { NAVIGATION } from '@/config/navigation';
import { PRODUCT } from '@/config/product';
import { Link } from '@/i18n/navigation';
import { currentUser } from '@/lib/session/session';

import { LocaleSwitcher } from '../locale-switcher';

export const SiteHeader = async () => {
  const [t, account, user] = await Promise.all([
    getTranslations('nav'),
    getTranslations('account'),
    currentUser(),
  ]);
  return (
    <header className='border-b border-line'>
      <div className='mx-auto flex max-w-5xl flex-wrap items-center gap-x-8 gap-y-2 px-5 py-4'>
        <Link className='text-lg font-bold tracking-tight' href='/'>
          {PRODUCT.name}
        </Link>
        <nav aria-label={t('main')} className='flex flex-1 flex-wrap gap-5'>
          {user ? (
            NAVIGATION.map(({ href, label }) => (
              <Link className='hover:text-accent' href={href} key={href}>
                {t(label)}
              </Link>
            ))
          ) : (
            <Link className='hover:text-accent' href='/sign-in'>
              {account('signIn')}
            </Link>
          )}
        </nav>
        <LocaleSwitcher />
      </div>
    </header>
  );
};
