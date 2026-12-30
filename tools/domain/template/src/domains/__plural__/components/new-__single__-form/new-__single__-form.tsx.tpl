'use client';

import { useTranslations } from 'next-intl';
import type { FormEvent } from 'react';

import { Button, FormError, TextField, useSubmit } from '@/domains/ui';
import { useRouter } from '@/i18n/navigation';

import { TITLE_MAX } from '../../model/__single__';
import { requestCreate__Single__ } from '../../requests/__single__-requests';

export const New__Single__Form = () => {
  const t = useTranslations('__plural__');
  const router = useRouter();
  const { pending, problem, reset, submit } = useSubmit();

  const onSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const form = event.currentTarget;
    const title = String(new FormData(form).get('title'));
    void submit(
      () => requestCreate__Single__({ title }),
      () => {
        form.reset();
        router.refresh();
        reset();
      }
    );
  };

  return (
    <form className='mb-10 grid max-w-md gap-4' onSubmit={onSubmit}>
      <TextField
        invalid={problem?.field === 'title'}
        label={t('titleLabel')}
        maxLength={TITLE_MAX}
        name='title'
        required
      />
      <FormError code={problem?.code ?? null} />
      <div>
        <Button pending={pending} type='submit'>
          {t('create')}
        </Button>
      </div>
    </form>
  );
};
