'use client';

import { useTranslations } from 'next-intl';

import { Button, FormError, useSubmit } from '@/domains/ui';
import { useRouter } from '@/i18n/navigation';

import { requestDeleteBrief } from '../../requests/brief-requests';
import type { DeleteBriefButtonProps } from './delete-brief-button.constants';

export const DeleteBriefButton = ({ id }: DeleteBriefButtonProps) => {
  const t = useTranslations('briefs');
  const router = useRouter();
  const { pending, problem, submit } = useSubmit();
  return (
    <div className='grid justify-items-start gap-3'>
      <Button
        onClick={() =>
          submit(
            () => requestDeleteBrief({ id }),
            () => {
              router.push('/briefs');
              router.refresh();
            }
          )
        }
        pending={pending}
        variant='danger'
      >
        {t('delete')}
      </Button>
      <FormError code={problem?.code ?? null} />
    </div>
  );
};
