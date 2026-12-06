import { useId, useState } from 'react'
import type { InputHTMLAttributes, SelectHTMLAttributes, ReactNode, ComponentPropsWithRef } from 'react'
import { clsx } from 'clsx'
import { Eye, EyeOff, Search, X } from 'lucide-react'
import { IconButton } from './Display'

export function TextInput({ className, ref, ...props }: ComponentPropsWithRef<'input'>) {
  return <input ref={ref} className={clsx('fo-input', className)} {...props} />
}
export function TextArea({ className, ref, ...props }: ComponentPropsWithRef<'textarea'>) {
  return <textarea ref={ref} className={clsx('fo-input', className)} {...props} />
}
export function Select({ children, className, ref, ...props }: ComponentPropsWithRef<'select'>) {
  return <select ref={ref} className={clsx('fo-input', className)} {...props}>{children}</select>
}
export type FieldControlProps = { id: string; required?: boolean; 'aria-invalid'?: true; 'aria-describedby'?: string }
export function FormField({ label, children, hint, error, required, id }: { label: string; children: (props: FieldControlProps) => ReactNode; hint?: ReactNode; error?: ReactNode; required?: boolean; id?: string }) {
  const generated = useId()
  const controlId = id ?? generated
  const descriptionId = `${controlId}-description`
  return <div className="fo-field"><label htmlFor={controlId} className="font-medium">{label}{required && <span aria-hidden="true" className="text-danger"> *</span>}</label>{children({ id: controlId, required, 'aria-invalid': error ? true : undefined, 'aria-describedby': hint || error ? descriptionId : undefined })}{(hint || error) && <div id={descriptionId} className={clsx('text-body-sm', error ? 'text-danger' : 'text-muted')}>{error || hint}</div>}</div>
}
export function SearchInput({ value, onValueChange, label = 'Search', className, disabled, ...props }: Omit<InputHTMLAttributes<HTMLInputElement>, 'value' | 'onChange' | 'type'> & { value: string; onValueChange: (value: string) => void; label?: string }) {
  return <div className={clsx('fo-search', className)}><Search size={16} aria-hidden="true" /><TextInput {...props} disabled={disabled} type="search" aria-label={label} value={value} onChange={e => onValueChange(e.target.value)} />{value && <IconButton disabled={disabled} label={`Clear ${label.toLowerCase()}`} onClick={() => onValueChange('')}><X size={16} /></IconButton>}</div>
}
export type SelectOption = { value: string; label: string; disabled?: boolean }
export function FilterSelect({ label, options, ...props }: SelectHTMLAttributes<HTMLSelectElement> & { label: string; options: readonly SelectOption[] }) {
  const id = useId()
  return <div className="fo-filter"><label htmlFor={props.id ?? id} className="fo-label text-muted">{label}</label><Select {...props} id={props.id ?? id}>{options.map(option => <option key={option.value} value={option.value} disabled={option.disabled}>{option.label}</option>)}</Select></div>
}
export function SegmentedControl({ label, options, value, onValueChange, disabled }: { label: string; options: readonly (SelectOption & { count?: number })[]; value: string; onValueChange: (value: string) => void; disabled?: boolean }) {
  const name = useId()
  return <fieldset className="fo-segments"><legend className="sr-only">{label}</legend>{options.map(option => <label key={option.value} className="fo-segment"><input className="fo-segment-input" type="radio" name={name} value={option.value} checked={value === option.value} disabled={disabled || option.disabled} onChange={() => onValueChange(option.value)} /><span>{option.label}{option.count !== undefined && ` (${option.count})`}</span></label>)}</fieldset>
}
export function EntitySelect({ label, options, value, onValueChange, placeholder = 'Select a record', loading, error, disabled, id }: { label: string; options: readonly SelectOption[]; value: string; onValueChange: (value: string) => void; placeholder?: string; loading?: boolean; error?: string; disabled?: boolean; id?: string }) {
  return <FormField label={label} id={id} error={error} hint={loading ? 'Loading records…' : undefined}>{field => <Select {...field} value={value} disabled={disabled || loading} onChange={e => onValueChange(e.target.value)}><option value="">{placeholder}</option>{options.map(option => <option key={option.value} value={option.value} disabled={option.disabled}>{option.label}</option>)}</Select>}</FormField>
}
export function CheckboxField({ label, description, className, id, ...props }: Omit<InputHTMLAttributes<HTMLInputElement>, 'type'> & { label: ReactNode; description?: ReactNode }) {
  const generated = useId()
  const controlId = id ?? generated
  return <div className={clsx('fo-check-field', className)}><input {...props} id={controlId} type="checkbox" className="fo-checkbox" aria-describedby={description ? `${controlId}-hint` : props['aria-describedby']} /><div><label htmlFor={controlId}>{label}</label>{description && <p id={`${controlId}-hint`} className="text-body-sm text-muted mt-1">{description}</p>}</div></div>
}
export function PasswordInput({ label = 'Password', visibilityLabel = 'password', requirements, error, id, 'aria-describedby': describedBy, ...props }: Omit<InputHTMLAttributes<HTMLInputElement>, 'type'> & { label?: string; visibilityLabel?: string; requirements?: ReactNode; error?: ReactNode }) {
  const [visible, setVisible] = useState(false)
  return <FormField label={label} id={id} required={props.required} hint={requirements} error={error}>{field => <div className="fo-password"><TextInput {...field} {...props} aria-describedby={[field['aria-describedby'], describedBy].filter(Boolean).join(' ') || undefined} type={visible ? 'text' : 'password'} /><IconButton disabled={props.disabled} label={`${visible ? 'Hide' : 'Show'} ${visibilityLabel}`} aria-pressed={visible} onClick={() => setVisible(!visible)}>{visible ? <EyeOff size={16} /> : <Eye size={16} />}</IconButton></div>}</FormField>
}
