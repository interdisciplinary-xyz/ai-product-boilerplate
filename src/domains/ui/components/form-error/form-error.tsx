'use client';

import { useTranslations } from 'next-intl';

import type { FormErrorProps } from './form-error.constants';

/** The live region is always there, so a screen reader hears it change. */
export const FormError = ({ code }: FormErrorProps) => {
  const t = useTranslations('errors');
  return (
    <div aria-live='assertive' role='alert'>
      {code ? (
        <p className='border-l-4 border-danger py-1 pl-3 text-danger'>
          {t(code)}
        </p>
      ) : null}
    </div>
  );
};
