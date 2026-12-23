import type { ButtonHTMLAttributes } from 'react';

interface ButtonProps extends ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: 'solid' | 'outline' | 'text';
}

export function Button({ variant = 'outline', type = 'button', ...rest }: ButtonProps) {
  return <button type={type} className={`button button-${variant}`} {...rest} />;
}
