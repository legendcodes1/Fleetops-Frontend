import type { ReactNode, HTMLAttributes } from 'react'
import { clsx } from 'clsx'
import { Button, type ButtonProps } from './Button'

export type Tone = 'neutral' | 'success' | 'warning' | 'danger' | 'info'
export function IconButton({ label, children, className, ...props }: ButtonProps & { label: string }) {
  return <Button variant="ghost" aria-label={label} title={label} className={clsx('fo-icon-button', className)} {...props}>{children}</Button>
}
export function StatusBadge({ tone = 'neutral', dot = true, live = false, children, className, ...props }: HTMLAttributes<HTMLSpanElement> & { tone?: Tone; dot?: boolean; live?: boolean }) {
  return <span {...props} className={clsx('fo-badge', `fo-tone-${tone}`, !dot && 'fo-badge--no-dot', live && 'fo-badge--live', className)}>{children}</span>
}
const priorityTones = { critical: 'danger', high: 'warning', medium: 'info', low: 'neutral' } as const
export function PriorityBadge({ priority }: { priority: keyof typeof priorityTones }) {
  return <StatusBadge tone={priorityTones[priority]} dot={false}>{priority.toUpperCase()}</StatusBadge>
}
export function UserIdentity({ name, primaryLabel, subtitle, avatarUrl, className }: { name: string; primaryLabel?: ReactNode; subtitle?: ReactNode; avatarUrl?: string; className?: string }) {
  const initials = name.split(/\s+/).filter(Boolean).slice(0, 2).map(word => word[0]).join('')
  return <div className={clsx('fo-identity', className)}>{avatarUrl ? <img className="fo-avatar" src={avatarUrl} alt="" /> : <span className="fo-avatar" aria-hidden="true">{initials}</span>}<div className="min-w-0"><div className="font-semibold truncate">{primaryLabel ?? name}</div>{subtitle && <div className="text-body-sm text-muted">{subtitle}</div>}</div></div>
}
export function PageHeader({ title, description, eyebrow, metadata, actions }: { title: string; description?: ReactNode; eyebrow?: ReactNode; metadata?: ReactNode; actions?: ReactNode }) {
  return <header className="fo-page-header"><div>{eyebrow && <div className="fo-label text-muted mb-2">{eyebrow}</div>}<h1 className="fo-heading">{title}</h1>{description && <p className="text-muted mt-2">{description}</p>}{metadata && <div className="flex flex-wrap gap-2 mt-2">{metadata}</div>}</div>{actions && <div className="fo-actions">{actions}</div>}</header>
}
export function PanelHeader({ title, icon, badge, actions }: { title: string; icon?: ReactNode; badge?: ReactNode; actions?: ReactNode }) {
  return <div className="fo-panel-header"><div className="fo-actions">{icon}<h2 className="text-title-sm">{title}</h2>{badge}</div>{actions}</div>
}
export function NoticeBanner({ title, children, tone = 'info', icon, className, ...props }: HTMLAttributes<HTMLDivElement> & { title?: string; tone?: Tone; icon?: ReactNode }) {
  return <div {...props} className={clsx('fo-notice', `fo-tone-${tone}`, className)}>{icon && <span aria-hidden="true">{icon}</span>}<div>{title && <strong className="block mb-1">{title}</strong>}{children}</div></div>
}
export function MetricCard({ label, value, unit, icon, children, tone = 'neutral' }: { label: string; value: ReactNode; unit?: string; icon?: ReactNode; children?: ReactNode; tone?: Tone }) {
  return <div className={clsx('fo-card p-space-lg', `fo-tone-${tone}`)}><div className="flex justify-between gap-2 text-muted"><span className="fo-label">{label}</span>{icon}</div><div className="flex items-baseline gap-2 my-3"><strong className="fo-heading fo-numeric">{value}</strong>{unit && <span className="fo-label text-muted">{unit}</span>}</div>{children}</div>
}
export type MetricItem = { id: string; label: string; value: ReactNode; detail?: ReactNode; icon?: ReactNode }
export function MetricStrip({ items }: { items: readonly MetricItem[] }) {
  return <dl className="fo-metric-strip">{items.map(item => <div key={item.id} className="p-space-md"><dt className="fo-label text-muted flex items-center gap-2">{item.icon}{item.label}</dt><dd className="fo-numeric text-headline-md mt-1">{item.value}</dd>{item.detail && <dd className="text-body-sm text-muted">{item.detail}</dd>}</div>)}</dl>
}
export function EntitySummaryCell({ title, subtitle, icon }: { title: ReactNode; subtitle?: ReactNode; icon?: ReactNode }) {
  return <div className="fo-identity">{icon && <span className="fo-entity-icon" aria-hidden="true">{icon}</span>}<div className="min-w-0"><div className="font-semibold">{title}</div>{subtitle && <div className="text-body-sm text-muted">{subtitle}</div>}</div></div>
}
export function RowActions({ children, label = 'Record actions' }: { children: ReactNode; label?: string }) {
  return <div role="group" aria-label={label} className="fo-actions">{children}</div>
}
export function TimestampDisplay({ date, detail, locale, options }: { date: string | Date; detail?: ReactNode; locale?: string; options?: Intl.DateTimeFormatOptions }) {
  const parsed = new Date(date)
  if (Number.isNaN(parsed.getTime())) return <span className="text-muted">Invalid date</span>
  return <div className="fo-numeric"><time dateTime={parsed.toISOString()}>{parsed.toLocaleString(locale, options ?? { dateStyle: 'medium', timeStyle: 'short' })}</time>{detail && <div className="text-body-sm text-muted">{detail}</div>}</div>
}
export function IdentifierTag({ children, label }: { children: ReactNode; label?: string }) {
  return <code className="fo-identifier" aria-label={label}>{children}</code>
}
export function DetailList({ items }: { items: readonly { id: string; label: string; value: ReactNode }[] }) {
  return <dl className="fo-details">{items.map(item => <div key={item.id}><dt className="fo-label text-muted">{item.label}</dt><dd>{item.value}</dd></div>)}</dl>
}
export function Toast({ open, children, title, tone = 'success', onDismiss }: { open: boolean; children?: ReactNode; title?: string; tone?: Tone; onDismiss?: () => void }) {
  return <div className="fo-toast-region" role={tone === 'danger' ? 'alert' : 'status'} aria-live={tone === 'danger' ? 'assertive' : 'polite'} aria-atomic="true">{open && <div className={clsx('fo-toast', `fo-tone-${tone}`)}><div>{title && <strong className="block">{title}</strong>}{children}</div>{onDismiss && <IconButton label="Dismiss notification" onClick={onDismiss}>×</IconButton>}</div>}</div>
}
