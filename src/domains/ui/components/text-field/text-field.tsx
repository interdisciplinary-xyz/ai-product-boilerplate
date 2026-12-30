import type { ComponentProps } from 'react';
import { useId } from 'react';

import type { TextFieldProps } from './text-field.constants';

export const TextField = ({
  hint,
  invalid = false,
  label,
  rows,
  ...props
}: TextFieldProps) => {
  const id = useId();
  const shared = {
    'aria-describedby': hint ? `${id}-hint` : undefined,
    'aria-invalid': invalid || undefined,
    className:
      'w-full rounded-md border border-field bg-surface px-3 py-2.5 text-ink aria-invalid:border-danger',
    id,
  };
  return (
    <div className='grid gap-1.5'>
      <label className='font-semibold' htmlFor={id}>
        {label}
      </label>
      {hint ? (
        <p className='text-sm text-muted' id={`${id}-hint`}>
          {hint}
        </p>
      ) : null}
      {rows ? (
        <textarea
          {...(props as ComponentProps<'textarea'>)}
          {...shared}
          rows={rows}
        />
      ) : (
        <input {...props} {...shared} />
      )}
    </div>
  );
};
