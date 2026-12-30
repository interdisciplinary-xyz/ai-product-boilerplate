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

import { NOTES } from '../../model/brief';
import { requestCreateBrief } from '../../requests/brief-requests';

export const NewBriefForm = () => {
  const t = useTranslations('briefs');
  const router = useRouter();
  const { pending, problem, submit } = useSubmit();

  const onSubmit = (event: SubmitEvent<HTMLFormElement>) => {
    event.preventDefault();
    const form = new FormData(event.currentTarget);
    void submit(
      () => requestCreateBrief({ notes: formText(form, 'notes') }),
      (answer) => {
        if (answer.ok) {
          router.push(`/briefs/${answer.id}`);
        }
      }
    );
  };

  return (
    <form className='grid max-w-3xl gap-5' onSubmit={onSubmit}>
      <TextField
        hint={t('notesHint')}
        invalid={problem?.field === 'notes'}
        label={t('notes')}
        maxLength={NOTES.max}
        minLength={NOTES.min}
        name='notes'
        readOnly={pending}
        required
        rows={12}
      />
      <FormError code={problem?.code ?? null} />
      <div className='flex flex-wrap items-center gap-4'>
        <Button pending={pending} type='submit'>
          {t('generate')}
        </Button>
        <p aria-live='polite' className='text-muted'>
          {pending ? t('generating') : ''}
        </p>
      </div>
    </form>
  );
};
