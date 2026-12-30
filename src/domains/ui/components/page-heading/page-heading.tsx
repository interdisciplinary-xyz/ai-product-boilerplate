import type { PageHeadingProps } from './page-heading.constants';

export const PageHeading = ({ action, intro, title }: PageHeadingProps) => (
  <div className='mb-8 flex flex-wrap items-end justify-between gap-4'>
    <div className='max-w-2xl'>
      <h1 className='text-3xl font-bold tracking-tight text-balance'>
        {title}
      </h1>
      {intro ? <p className='mt-2 text-muted'>{intro}</p> : null}
    </div>
    {action}
  </div>
);
