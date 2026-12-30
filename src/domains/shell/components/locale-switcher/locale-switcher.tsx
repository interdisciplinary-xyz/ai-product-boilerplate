'use client';

import { useLocale, useTranslations } from 'next-intl';

import { Link, usePathname } from '@/i18n/navigation';
import { routing } from '@/i18n/routing';

export const LocaleSwitcher = () => {
  const t = useTranslations('nav');
  const active = useLocale();
  const pathname = usePathname();
  return (
    <nav aria-label={t('language')} className='flex gap-1'>
      {routing.locales.map((locale) => (
        <Link
          aria-current={locale === active ? 'true' : undefined}
          className='px-1.5 py-1 text-muted uppercase aria-current:font-semibold aria-current:text-ink'
          href={pathname}
          key={locale}
          locale={locale}
        >
          <span lang={locale}>{locale}</span>
        </Link>
      ))}
    </nav>
  );
};
