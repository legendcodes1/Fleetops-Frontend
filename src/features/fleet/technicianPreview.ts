export type TechnicianAvailability = 0 | 1
export type TechnicianInput = { name: string; email: string; specialization: string; availability: TechnicianAvailability }
export type PreviewTechnician = TechnicianInput & { id: string; guid: string; etag: string }
export type TechnicianErrors = Partial<Record<keyof TechnicianInput, string>>

// Numeric IDs preserve existing work-order assignments; GUIDs come from the directory mockup.
export const initialTechnicians: PreviewTechnician[] = [
  { id: '4', guid: '7a9f2c10-4b21-4e8a-9c01-00000004b21f', name: 'Dave Miller', email: 'd.miller@fleetops.internal', specialization: 'Hydraulics & Seals', availability: 0, etag: '"0x0000000004B21F"' },
  { id: '5', guid: '3e18b4a2-9d04-41c7-8f12-00000004b22a', name: 'S. Kowalski', email: 's.kowalski@fleetops.internal', specialization: 'Conveyor & Drive Systems', availability: 0, etag: '"0x0000000004B22A"' },
  { id: '6', guid: '9c44d711-2a19-46b0-a118-00000004b23c', name: 'A. Lopez', email: 'a.lopez@fleetops.internal', specialization: 'HVAC & Exhaust Turbines', availability: 0, etag: '"0x0000000004B23C"' },
  { id: '7', guid: '5b02e890-7c33-4f12-9e44-00000004b24e', name: 'R. Chen', email: 'r.chen@fleetops.internal', specialization: 'High-Voltage & PLC', availability: 1, etag: '"0x0000000004B24E"' },
  { id: '1', guid: '1d77a305-8e61-4d99-b203-00000004b251', name: 'Marcus Vance', email: 'm.vance@fleetops.internal', specialization: 'Centrifugal Pumps', availability: 0, etag: '"0x0000000004B251"' },
  { id: '2', guid: '9e1b8170-0221-4c80-9099-00000004b260', name: 'Elena Rostova', email: 'e.rostova@fleetops.internal', specialization: 'Core Diagnostics', availability: 0, etag: '"0x0000000004B260"' },
]

export function normalizeTechnician(input: TechnicianInput): TechnicianInput {
  return { ...input, name: input.name.trim(), email: input.email.trim().toLowerCase(), specialization: input.specialization.trim() }
}

export function validateTechnician(input: TechnicianInput, technicians: readonly PreviewTechnician[], currentId?: string): TechnicianErrors {
  const errors: TechnicianErrors = {}
  if (!input.name || input.name.length > 200) errors.name = 'Enter a full name between 1 and 200 characters.'
  if (!input.email || input.email.length > 254 || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(input.email)) errors.email = 'Enter a valid email address of at most 254 characters.'
  else if (technicians.some(technician => technician.id !== currentId && technician.email.toLowerCase() === input.email.toLowerCase())) errors.email = 'A technician with this email address already exists.'
  if (!input.specialization || input.specialization.length > 200) errors.specialization = 'Enter a specialization between 1 and 200 characters.'
  if (input.availability !== 0 && input.availability !== 1) errors.availability = 'Select Available or Unavailable.'
  return errors
}

export const technicianOptions = (technicians: readonly PreviewTechnician[]) => technicians.map(technician => ({ value: technician.id, name: technician.name, label: `${technician.name} (#${technician.id})` }))
