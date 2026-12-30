import type { ComponentProps } from 'react';

export type ButtonVariant = 'danger' | 'primary' | 'quiet';

export type ButtonProps = ComponentProps<'button'> & {
  /** Disables the button and tells assistive technology it is busy. */
  pending?: boolean;
  variant?: ButtonVariant;
};

const BASE =
  'inline-flex min-h-11 items-center justify-center rounded-md px-5 font-semibold transition-colors disabled:cursor-not-allowed disabled:opacity-60';

const VARIANTS: Record<ButtonVariant, string> = {
  danger: 'border border-danger text-danger hover:bg-danger hover:text-surface',
  primary: 'bg-accent text-on-accent hover:bg-accent-strong',
  quiet: 'border border-line text-ink hover:border-ink',
};

/** Also for a link that looks like a button. */
export const buttonClass = (variant: ButtonVariant = 'primary') =>
  `${BASE} ${VARIANTS[variant]}`;
