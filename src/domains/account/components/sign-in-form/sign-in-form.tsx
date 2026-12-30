'use client';

import { useTranslations } from 'next-intl';
import type { FormEvent } from 'react';

import { APP_HOME } from '@/config/navigation';
import { Button, FormError, TextField, useSubmit } from '@/domains/ui';
import { Link, useRouter } from '@/i18n/navigation';

import { requestSignIn } from '../../requests/account-requests';

export const SignInForm = () => {
  const t = useTranslations('account');
  const router = useRouter();
  const { pending, problem, submit } = useSubmit();

  const onSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const form = new FormData(event.currentTarget);
    void submit(
      () =>
        requestSignIn({
          email: String(form.get('email')),
          password: String(form.get('password')),
        }),
      () => {
        router.push(APP_HOME);
        router.refresh();
      }
    );
  };

  return (
    <form className='grid max-w-md gap-5' onSubmit={onSubmit}>
      <TextField
        autoComplete='email'
        invalid={problem?.field === 'email'}
        label={t('email')}
        name='email'
        required
        type='email'
      />
      <TextField
        autoComplete='current-password'
        invalid={problem?.field === 'password'}
        label={t('password')}
        name='password'
        required
        type='password'
      />
      <FormError code={problem?.code ?? null} />
      <div className='flex flex-wrap items-center gap-5'>
        <Button pending={pending} type='submit'>
          {t('signIn')}
        </Button>
        <Link className='underline underline-offset-4' href='/sign-up'>
          {t('toSignUp')}
        </Link>
      </div>
    </form>
  );
};
