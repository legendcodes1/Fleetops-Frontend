import { createContext, useContext } from 'react'
import type { FleetCommand, FleetState } from './fleetPreview'

export const FleetPreviewContext = createContext<{ state: FleetState; execute: (command: FleetCommand) => string | undefined } | null>(null)

export function useFleetPreview() {
  const context = useContext(FleetPreviewContext)
  if (!context) throw new Error('Fleet pages must be wrapped in FleetPreviewProvider.')
  return context
}
