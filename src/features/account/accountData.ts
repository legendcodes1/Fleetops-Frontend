export const accountIdentity = {
  name: 'Mark Jensen',
  email: 'm.jensen@fleetops.internal',
  userId: 'a4f91c20-8e3b-4d12-9a01-000000004409',
  role: 'Supervisor',
  technicianId: null,
  enabled: true,
} as const

export type PasswordChangeInput = { currentPassword: string; newPassword: string; confirmPassword: string }
export type PasswordErrors = Partial<Record<keyof PasswordChangeInput, string>>

export const passwordRules = [
  { id: 'length', label: '12–128 characters', test: (value: string) => value.length >= 12 && value.length <= 128 },
  { id: 'upper', label: 'At least one uppercase letter (A-Z)', test: (value: string) => /[A-Z]/.test(value) },
  { id: 'lower', label: 'At least one lowercase letter (a-z)', test: (value: string) => /[a-z]/.test(value) },
  { id: 'digit', label: 'At least one digit (0-9)', test: (value: string) => /[0-9]/.test(value) },
  { id: 'symbol', label: 'At least one symbol (!@#$%^&*)', test: (value: string) => /[!@#$%^&*]/.test(value) },
] as const

export function validatePasswordChange(input: PasswordChangeInput): PasswordErrors {
  const errors: PasswordErrors = {}
  if (!input.currentPassword) errors.currentPassword = 'Enter your current password.'
  if (!passwordRules.every(rule => rule.test(input.newPassword))) errors.newPassword = 'Meet all five password complexity requirements.'
  if (!input.confirmPassword) errors.confirmPassword = 'Confirm your new password.'
  else if (input.confirmPassword !== input.newPassword) errors.confirmPassword = 'Passwords do not match.'
  return errors
}
