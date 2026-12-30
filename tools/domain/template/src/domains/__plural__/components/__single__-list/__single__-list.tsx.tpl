'use client';

import { useTranslations } from 'next-intl';

import { Button, FormError, useSubmit } from '@/domains/ui';
import { useRouter } from '@/i18n/navigation';

import { requestDelete__Single__ } from '../../requests/__single__-requests';
import type { __Single__ListProps } from './__single__-list.constants';

export const __Single__List = ({ items }: __Single__ListProps) => {
  const t = useTranslations('__plural__');
  const router = useRouter();
  const { pending, problem, reset, submit } = useSubmit();

  if (items.length === 0) {
    return <p className='text-lg text-muted'>{t('empty')}</p>;
  }

  const remove = (id: string) =>
    submit(
      () => requestDelete__Single__({ id }),
      () => {
        router.refresh();
        reset();
      }
    );

  return (
    <div className='grid gap-4'>
      <FormError code={problem?.code ?? null} />
      <ul className='divide-y divide-line border-y border-line'>
        {items.map(({ id, title }) => (
          <li className='flex items-center justify-between gap-4 py-3' key={id}>
            <span className='min-w-0 break-words'>{title}</span>
            <Button
              aria-label={t('deleteNamed', { title })}
              onClick={() => remove(id)}
              pending={pending}
              variant='quiet'
            >
              {t('delete')}
            </Button>
          </li>
        ))}
      </ul>
    </div>
  );
};
