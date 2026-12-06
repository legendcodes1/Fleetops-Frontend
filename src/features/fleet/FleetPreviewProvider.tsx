import { useRef, useState } from 'react'
import type { PropsWithChildren } from 'react'
import { applyFleetCommand, initialFleetState } from './fleetPreview'
import type { FleetCommand } from './fleetPreview'
import { FleetPreviewContext } from './useFleetPreview'

export function FleetPreviewProvider({ children }: PropsWithChildren) {
  const [state, setState] = useState(initialFleetState)
  const latestState = useRef(initialFleetState)
  function execute(command: FleetCommand) {
    const result = applyFleetCommand(latestState.current, command)
    if (result.error) return result.error
    latestState.current = result.state
    setState(result.state)
    return undefined
  }
  return <FleetPreviewContext.Provider value={{ state, execute }}>{children}</FleetPreviewContext.Provider>
}

