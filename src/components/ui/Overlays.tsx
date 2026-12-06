import { useEffect, useId, useRef } from 'react'
import type { ReactNode } from 'react'
import { clsx } from 'clsx'
import { X } from 'lucide-react'
import { IconButton } from './Display'
import { Button } from './Button'

export type ModalProps = { open: boolean; onClose: () => void; title: string; description?: ReactNode; children: ReactNode; footer?: ReactNode; className?: string; closeOnBackdrop?: boolean; busy?: boolean }
export function Modal({ open, onClose, title, description, children, footer, className, closeOnBackdrop = true, busy = false }: ModalProps) {
  const ref = useRef<HTMLDialogElement>(null)
  const titleId = useId()
  const descriptionId = useId()
  useEffect(() => {
    const dialog = ref.current
    if (!dialog) return
    const previousFocus = document.activeElement instanceof HTMLElement ? document.activeElement : null
    if (open && !dialog.open) dialog.showModal()
    if (!open && dialog.open) dialog.close()
    return () => {
      if (dialog.open) dialog.close()
      if (open && previousFocus?.isConnected) previousFocus.focus({ preventScroll: true })
    }
  }, [open])
  useEffect(() => {
    if (!open) return
    const previousOverflow = document.body.style.overflow
    document.body.style.overflow = 'hidden'
    return () => { document.body.style.overflow = previousOverflow }
  }, [open])
  return <dialog ref={ref} className={clsx('fo-modal', className)} aria-labelledby={titleId} aria-describedby={description ? descriptionId : undefined} aria-busy={busy || undefined} onCancel={event => { event.preventDefault(); if (!busy) onClose() }} onClick={event => { if (closeOnBackdrop && !busy && event.target === event.currentTarget) { const bounds = event.currentTarget.getBoundingClientRect(); if (event.clientX < bounds.left || event.clientX > bounds.right || event.clientY < bounds.top || event.clientY > bounds.bottom) onClose() } }}>
    <div className="fo-overlay-header"><div><h2 id={titleId} className="text-headline-md">{title}</h2>{description && <div id={descriptionId} className="text-muted mt-1">{description}</div>}</div><IconButton label={`Close ${title}`} disabled={busy} onClick={onClose}><X size={18} /></IconButton></div>
    <div className="fo-overlay-body">{children}</div>{footer && <div className="fo-overlay-footer">{footer}</div>}
  </dialog>
}
export function Drawer(props: ModalProps) {
  return <Modal {...props} className={clsx('fo-drawer', props.className)} />
}
export function ConfirmationDialog({ onConfirm, confirmLabel = 'Confirm', cancelLabel = 'Cancel', destructive = false, busy, ...props }: Omit<ModalProps, 'footer'> & { onConfirm: () => void; confirmLabel?: string; cancelLabel?: string; destructive?: boolean }) {
  return <Modal {...props} busy={busy} footer={<><Button variant="secondary" disabled={busy} onClick={props.onClose}>{cancelLabel}</Button><Button variant={destructive ? 'destructive' : 'primary'} loading={busy} onClick={onConfirm}>{confirmLabel}</Button></>} />
}
