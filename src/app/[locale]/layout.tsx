import './globals.css';

import type { Metadata } from 'next';
import { Schibsted_Grotesk } from 'next/font/google';
import { notFound } from 'next/navigation';
import { hasLocale, NextIntlClientProvider } from 'next-intl';
import { getTranslations } from 'next-intl/server';
import type { ReactNode } from 'react';

import { PRODUCT } from '@/config/product';
import { DevtoolsMount, SiteHeader } from '@/domains/shell/server';
import { routing } from '@/i18n/routing';

const font = Schibsted_Grotesk({
  subsets: ['latin', 'latin-ext'],
  variable: '--font-product',
});

type Params = { params: Promise<{ locale: string }> };

export const generateMetadata = async (): Promise<Metadata> => {
  const t = await getTranslations('home');
  return {
    description: t('intro'),
    title: { default: PRODUCT.name, template: `%s · ${PRODUCT.name}` },
  };
};

const Layout = async ({
  children,
  params,
}: Params & { children: ReactNode }) => {
  const { locale } = await params;
  if (!hasLocale(routing.locales, locale)) {
    notFound();
  }
  const t = await getTranslations('nav');
  return (
    <html className={font.variable} lang={locale}>
      <body className='min-h-dvh'>
        <NextIntlClientProvider>
          <a
            className='sr-only focus:not-sr-only focus:absolute focus:z-10 focus:bg-surface focus:p-3'
            href='#content'
          >
            {t('skip')}
          </a>
          <SiteHeader />
          <main className='mx-auto max-w-5xl px-5 py-12' id='content'>
            {children}
          </main>
        </NextIntlClientProvider>
        <DevtoolsMount />
      </body>
    </html>
  );
};

export default Layout;
