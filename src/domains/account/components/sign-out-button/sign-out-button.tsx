'use client';

import { useTranslations } from 'next-intl';

import { Button, FormError, useSubmit } from '@/domains/ui';
import { useRouter } from '@/i18n/navigation';

import { requestSignOut } from '../../requests/account-requests';

export const SignOutButton = () => {
  const t = useTranslations('account');
  const router = useRouter();
  const { pending, problem, submit } = useSubmit();
  return (
    <div className='grid justify-items-start gap-3'>
      <Button
        onClick={() =>
          submit(requestSignOut, () => {
            router.push('/');
            router.refresh();
          })
        }
        pending={pending}
        variant='quiet'
      >
        {t('signOut')}
      </Button>
      <FormError code={problem?.code ?? null} />
    </div>
  );
};
