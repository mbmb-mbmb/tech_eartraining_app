import type { ProcessDef, ProcessId } from '../types'
import { delayProcesses } from './delay'
import { eqProcesses } from './eq'
import { gainProcesses } from './gain'
import { stereoProcesses } from './stereo'

export const allProcesses: ProcessDef[] = [
	...eqProcesses,
	...gainProcesses,
	...delayProcesses,
	...stereoProcesses,
]

export function getProcess(id: ProcessId): ProcessDef | undefined {
	return allProcesses.find((p) => p.id === id)
}
