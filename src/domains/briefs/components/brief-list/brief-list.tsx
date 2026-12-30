'use client';

import { useFormatter, useTranslations } from 'next-intl';
import { useState } from 'react';

import { Button, FormError, useSubmit } from '@/domains/ui';
import { Link } from '@/i18n/navigation';

import { requestBriefs } from '../../requests/brief-requests';
import type { BriefListProps } from './brief-list.constants';

/** The first page comes from the server. Older ones come over GraphQL. */
export const BriefList = ({ firstPage }: BriefListProps) => {
  const t = useTranslations('briefs');
  const format = useFormatter();
  const [older, setOlder] = useState<(typeof firstPage)[]>([]);
  const { pending, problem, reset, submit } = useSubmit();

  const pages = [firstPage, ...older];
  const next = pages.at(-1)?.next ?? null;
  const items = pages.flatMap((page) => page.items);

  if (items.length === 0) {
    return <p className='max-w-xl text-lg text-muted'>{t('empty')}</p>;
  }

  const loadMore = (before: string) =>
    submit(
      async () => {
        const page = await requestBriefs({ before });
        return page
          ? { ok: true as const, page }
          : { code: 'SIGNED_OUT', ok: false as const };
      },
      (answer) => {
        if (answer.ok) {
          setOlder((loaded) => [...loaded, answer.page]);
        }
        reset();
      }
    );

  return (
    <div className='grid gap-6'>
      <ul className='divide-y divide-line border-y border-line'>
        {items.map(({ createdAt, id, summary, title }) => (
          <li className='relative py-5' key={id}>
            <h2 className='text-xl font-semibold'>
              <Link
                className='after:absolute after:inset-0 hover:text-accent'
                href={`/briefs/${id}`}
              >
                {title}
              </Link>
            </h2>
            <p className='mt-1 line-clamp-2 max-w-2xl text-muted'>{summary}</p>
            <time
              className='mt-2 block text-sm text-muted'
              dateTime={createdAt}
            >
              {format.dateTime(new Date(createdAt), { dateStyle: 'medium' })}
            </time>
          </li>
        ))}
      </ul>
      <FormError code={problem?.code ?? null} />
      {next ? (
        <div>
          <Button
            onClick={() => loadMore(next)}
            pending={pending}
            variant='quiet'
          >
            {t('loadMore')}
          </Button>
        </div>
      ) : null}
    </div>
  );
};
