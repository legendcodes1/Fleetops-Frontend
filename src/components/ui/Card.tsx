import type { HTMLAttributes } from 'react'
import { clsx } from 'clsx'

export type CardProps = HTMLAttributes<HTMLDivElement>

export function Card({ children, className, ...props }: CardProps) {
  return (
    <div
      {...props}
      className={clsx(
        'fo-card',
        className,
      )}
    >
      {children}
    </div>
  )
}
