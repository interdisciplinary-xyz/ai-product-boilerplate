import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import { getTranslations } from 'next-intl/server';

import { requirePageUser } from '@/domains/account/server';
import { BriefView, DeleteBriefButton } from '@/domains/briefs';
import { loadBrief } from '@/domains/briefs/server';

/** Not the brief's own title: the tab and the history are not private. */
export const generateMetadata = async (): Promise<Metadata> => {
  const t = await getTranslations('briefs');
  return { title: t('title') };
};

const BriefPage = async ({ params }: { params: Promise<{ id: string }> }) => {
  const user = await requirePageUser();
  const { id } = await params;
  const brief = await loadBrief(user.id, id);
  if (!brief) {
    notFound();
  }
  return (
    <>
      <BriefView brief={brief} />
      <div className='mt-12'>
        <DeleteBriefButton id={brief.id} />
      </div>
    </>
  );
};

export default BriefPage;
