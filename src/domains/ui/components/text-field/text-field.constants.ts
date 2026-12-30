import type { ComponentProps } from 'react';

export type TextFieldProps = Omit<ComponentProps<'input'>, 'id'> & {
  hint?: string;
  /** True when the last submit was refused because of this field. */
  invalid?: boolean;
  label: string;
  name: string;
  /** Set it to get a textarea of that many rows. */
  rows?: number;
};
