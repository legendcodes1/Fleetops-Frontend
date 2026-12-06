export type AccountRole = 'Administrator' | 'Supervisor' | 'Technician'

export type UserAccount = {
  id: string
  name: string
  email: string
  role: AccountRole
  technicianId: string
  enabled: boolean
  lastLogin: string
  security: string
  etag: string
}

export const currentAccountId = 'fo-usr-99410-adm'
export const initialAccounts: UserAccount[] = [
  { id: currentAccountId, name: 'Admin Kramer', email: 'admin.kramer@fleetops.internal', role: 'Administrator', technicianId: '', enabled: true, lastLogin: '12 min ago', security: 'MFA Enforced (FIDO2)', etag: 'W/"99410-4409"' },
  { id: 'fo-usr-88124-sup', name: 'Mark Jensen', email: 'm.jensen@fleetops.internal', role: 'Supervisor', technicianId: '', enabled: true, lastLogin: 'Today 08:14', security: 'Passkey registered', etag: 'W/"88124-4409"' },
  { id: 'fo-usr-44109-tch', name: 'Dave Miller', email: 'd.miller@fleetops.internal', role: 'Technician', technicianId: '4', enabled: true, lastLogin: 'Yesterday 17:30', security: 'Standard Auth', etag: 'W/"688f-d10a-4409"' },
  { id: 'fo-usr-77291-tch', name: 'Elena Rostova', email: 'e.rostova@fleetops.internal', role: 'Technician', technicianId: '7', enabled: true, lastLogin: 'Oct 24, 14:10', security: 'Standard Auth', etag: 'W/"77291-4409"' },
  { id: 'fo-usr-10022-trm', name: 'Former Contractor', email: 'former.contractor@fleetops.internal', role: 'Technician', technicianId: '', enabled: false, lastLogin: 'Revoked: Sep 12, 2024', security: 'Tokens Invalidated', etag: 'W/"10022-4409"' },
]

export const technicians = [
  { value: '4', name: 'Dave Miller', label: 'Dave Miller — Hydraulics · Available (ID: 4)' },
  { value: '7', name: 'Elena Rostova', label: 'Elena Rostova — Core Diagnostics · Dispatched (ID: 7)' },
  { value: '12', name: 'Marcus Vance', label: 'Marcus Vance — Propulsion · Off-Duty (ID: 12)' },
  { value: '19', name: 'Kareem Patel', label: 'Kareem Patel — Electrical/CANbus · Available (ID: 19)' },
] as const

export const roleOptions: { value: AccountRole; label: string; description: string }[] = [
  { value: 'Administrator', label: 'Administrator', description: 'Full configuration, security controls, API key management' },
  { value: 'Supervisor', label: 'Supervisor', description: 'Work order assignment, fleet telematics, dispatch scheduling' },
  { value: 'Technician', label: 'Technician', description: 'Execution of assigned work orders, maintenance logs, tool telemetry' },
]

export type NewAccount = { email: string; role: AccountRole; technicianId: string }
export function validateNewAccount(email: string, password: string, existingEmails: readonly string[]) {
  const errors: { email?: string; password?: string } = {}
  if (!/^[^\s@]+@fleetops\.internal$/i.test(email)) errors.email = 'Use a valid fleetops.internal email address.'
  else if (existingEmails.some(existing => existing.toLowerCase() === email.toLowerCase())) errors.email = 'An account with this email already exists.'
  if (password.length < 12 || password.length > 128 || !/[A-Z]/.test(password) || !/[0-9]/.test(password) || !/[^a-zA-Z0-9\s]/.test(password)) {
    errors.password = 'Use 12–128 characters with an uppercase letter, a number, and a punctuation symbol.'
  }
  return errors
}

export function isLastEnabledAdministrator(account: UserAccount, accounts: readonly UserAccount[]) {
  return account.enabled && account.role === 'Administrator' && accounts.filter(user => user.enabled && user.role === 'Administrator').length === 1
}
