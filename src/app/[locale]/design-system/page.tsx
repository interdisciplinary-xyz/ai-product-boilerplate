import type { Metadata } from 'next';
import { notFound } from 'next/navigation';

import { Button, FormError, PageHeading, TextField } from '@/domains/ui';

export const metadata: Metadata = { title: 'Design system' };

const COLOURS = [
  'bg-surface',
  'bg-ink',
  'bg-muted',
  'bg-line',
  'bg-field',
  'bg-accent',
  'bg-accent-strong',
  'bg-danger',
];

/** Every shared component in every state, for development only. */
const DesignSystemPage = () => {
  if (process.env.NODE_ENV === 'production') {
    notFound();
  }
  return (
    <div className='grid gap-12'>
      <PageHeading
        intro='Built only from src/domains/ui. Add a component here when you add it there.'
        title='Design system'
      />
      <ul className='grid grid-cols-2 gap-4 sm:grid-cols-4'>
        {COLOURS.map((name) => (
          <li key={name}>
            <div className={`h-16 rounded-md border border-line ${name}`} />
            <code className='text-sm'>{name}</code>
          </li>
        ))}
      </ul>
      <div className='flex flex-wrap gap-4'>
        <Button>Primary</Button>
        <Button variant='quiet'>Quiet</Button>
        <Button variant='danger'>Danger</Button>
        <Button pending>Pending</Button>
      </div>
      <div className='grid max-w-md gap-5'>
        <TextField hint='With a hint' label='Text field' name='text' />
        <TextField invalid label='Refused field' name='invalid' />
        <TextField label='Text area' name='area' rows={4} />
        <FormError code='INVALID_INPUT' />
      </div>
    </div>
  );
};

export default DesignSystemPage;
