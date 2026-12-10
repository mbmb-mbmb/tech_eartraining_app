import { getProcess } from '../audio/processes'
import type { ProcessId } from '../audio/types'

export type ProcessTip = {
	description: string
	tip: string
}

/** Fill real copy here over time; missing ids fall back to placeholders. */
const tips: Partial<Record<ProcessId, ProcessTip>> = {
	// EQ_BOOST_250: { description: '…', tip: '…' },
}

const FALLBACK_TIP =
	'Placeholder tip: A/B Original ↔ Processed and focus on the change.'

export function getProcessTip(id: ProcessId): ProcessTip {
	const custom = tips[id]
	if (custom) return custom

	const label = getProcess(id)?.label ?? id
	return {
		description: `Placeholder: ${label}.`,
		tip: FALLBACK_TIP,
	}
}
