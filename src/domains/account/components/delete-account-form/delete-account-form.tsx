'use client';

import { useTranslations } from 'next-intl';
import type { SubmitEvent } from 'react';

import {
  Button,
  FormError,
  formText,
  TextField,
  useSubmit,
} from '@/domains/ui';
import { useRouter } from '@/i18n/navigation';

import { requestDeleteAccount } from '../../requests/account-requests';

export const DeleteAccountForm = () => {
  const t = useTranslations('account');
  const router = useRouter();
  const { pending, problem, submit } = useSubmit();

  const onSubmit = (event: SubmitEvent<HTMLFormElement>) => {
    event.preventDefault();
    const form = new FormData(event.currentTarget);
    void submit(
      () => requestDeleteAccount({ password: formText(form, 'password') }),
      () => {
        router.push('/');
        router.refresh();
      }
    );
  };

  return (
    <form className='grid max-w-md gap-5' onSubmit={onSubmit}>
      <TextField
        autoComplete='current-password'
        label={t('password')}
        name='password'
        required
        type='password'
      />
      <FormError code={problem?.code ?? null} />
      <div>
        <Button pending={pending} type='submit' variant='danger'>
          {t('deleteConfirm')}
        </Button>
      </div>
    </form>
  );
};
