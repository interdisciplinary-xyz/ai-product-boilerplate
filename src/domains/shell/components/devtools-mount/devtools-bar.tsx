'use client';

import { DevtoolsBarLazy } from '@interdisciplinary/devtools-bar/react/lazy';

import { PRODUCT } from '@/config/product';
import { routing } from '@/i18n/routing';

const LINKS = [
  { href: '/admin', label: 'Payload admin' },
  { devOnly: true, href: '/design-system', label: 'Design system' },
  { href: '/health', label: 'Health' },
];

const DevtoolsBar = () => (
  <DevtoolsBarLazy
    appId={PRODUCT.name}
    defaultLocale={routing.defaultLocale}
    // It needs a custom dev server. See the package's `/node` entry.
    features={{ serverRequestLog: false }}
    links={LINKS}
    locales={routing.locales}
    storagePrefix={`${PRODUCT.slug}_`}
  />
);

export default DevtoolsBar;
