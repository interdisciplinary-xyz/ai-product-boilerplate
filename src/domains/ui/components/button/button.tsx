import { buttonClass, type ButtonProps } from './button.constants';

export const Button = ({
  className = '',
  disabled,
  pending = false,
  type = 'button',
  variant,
  ...props
}: ButtonProps) => (
  <button
    {...props}
    aria-busy={pending || undefined}
    className={`${buttonClass(variant)} ${className}`}
    disabled={disabled || pending}
    type={type}
  />
);
