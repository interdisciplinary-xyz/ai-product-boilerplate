import { useTranslations } from 'next-intl';

import {
  type BriefViewProps,
  LIST_SECTIONS,
  TEXT_SECTIONS,
} from './brief-view.constants';

export const BriefView = ({ brief }: BriefViewProps) => {
  const t = useTranslations('briefs');
  return (
    <article className='max-w-3xl'>
      <h1 className='text-3xl font-bold tracking-tight text-balance wrap-break-word'>
        {brief.title}
      </h1>
      <p className='mt-4 text-xl/relaxed '>{brief.summary}</p>
      <div className='mt-10 grid gap-8'>
        {TEXT_SECTIONS.map((section) => (
          <section key={section}>
            <h2 className='text-lg font-semibold'>{t(section)}</h2>
            <p className='mt-1'>{brief[section]}</p>
          </section>
        ))}
        {LIST_SECTIONS.map((section) =>
          brief[section]?.length ? (
            <section key={section}>
              <h2 className='text-lg font-semibold'>{t(section)}</h2>
              <ul className='mt-1 list-disc space-y-1 pl-5 marker:text-accent'>
                {brief[section].map((item) => (
                  <li key={item}>{item}</li>
                ))}
              </ul>
            </section>
          ) : null
        )}
      </div>
      <details className='mt-10 border-t border-line pt-4'>
        <summary className='cursor-pointer font-semibold'>{t('notes')}</summary>
        <p className='mt-3 wrap-break-word whitespace-pre-wrap text-muted'>
          {brief.notes}
        </p>
      </details>
    </article>
  );
};
