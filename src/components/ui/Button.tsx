import type { ButtonHTMLAttributes, PropsWithChildren } from 'react'
import { clsx } from 'clsx'

export type ButtonProps = PropsWithChildren<
  ButtonHTMLAttributes<HTMLButtonElement> & {
    variant?: 'primary' | 'secondary' | 'destructive' | 'ghost'
    loading?: boolean
  }
>

export function Button({
  children,
  variant = 'primary',
  className,
  loading = false,
  disabled,
  type = 'button',
  ...props
}: ButtonProps) {
  return (
    <button
      type={type}
      disabled={disabled || loading}
      aria-busy={loading || undefined}
      className={clsx(
        'fo-button',
        `fo-button--${variant}`,
        className,
      )}
      {...props}
    >
      {loading && <span className="fo-spinner" aria-hidden="true" />}
      {children}
    </button>
  )
}
