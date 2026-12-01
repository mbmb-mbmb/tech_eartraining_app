import type { ProcessCategory, ProcessDef, ProcessId } from '../types'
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

const byId = new Map<ProcessId, ProcessDef>(
	allProcesses.map((p) => [p.id, p]),
)

export function getProcess(id: ProcessId): ProcessDef | undefined {
	return byId.get(id)
}

export function processIdsIn(
	...categories: ProcessCategory[]
): ProcessId[] {
	const want = new Set(categories)
	return allProcesses.filter((p) => want.has(p.category)).map((p) => p.id)
}
