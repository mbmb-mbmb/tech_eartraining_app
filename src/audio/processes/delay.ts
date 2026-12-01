import { delaySettings, panSettings } from '../processSettings'
import type { ProcessDef, ProcessId } from '../types'
import { delayChannel, dryWetDelay, stereoPan } from './helpers'

const { shortMs, slapMs, dryWet } = delaySettings

const PANS = [
	{ id: 'VOLPAN_L' as const, label: 'Pan left', pan: panSettings.left },
	{ id: 'VOLPAN_R' as const, label: 'Pan right', pan: panSettings.right },
]

const CHANNEL_DELAYS: {
	id: ProcessId
	side: 'L' | 'R'
	ms: number
}[] = [
	{ id: 'L32ms', side: 'L', ms: slapMs },
	{ id: 'R32ms', side: 'R', ms: slapMs },
	{ id: 'L1ms', side: 'L', ms: shortMs },
	{ id: 'R1ms', side: 'R', ms: shortMs },
]

const MIX_DELAYS: { id: ProcessId; label: string; ms: number }[] = [
	{ id: 'SLAP32ms', label: `Slap ${slapMs} ms`, ms: slapMs },
	{ id: 'COMB1ms', label: `Comb ${shortMs} ms`, ms: shortMs },
]

export const delayProcesses: ProcessDef[] = [
	...PANS.map(
		(p): ProcessDef => ({
			id: p.id,
			label: p.label,
			category: 'stereo',
			apply: (ctx, src) => stereoPan(ctx, src, p.pan),
		}),
	),
	...CHANNEL_DELAYS.map(
		(d): ProcessDef => ({
			id: d.id,
			label: `Delay ${d.side} ${d.ms} ms`,
			category: 'stereo',
			apply: (ctx, src) => delayChannel(ctx, src, d.side, d.ms),
		}),
	),
	...MIX_DELAYS.map(
		(d): ProcessDef => ({
			id: d.id,
			label: d.label,
			category: 'stereo',
			apply: (ctx, src) => dryWetDelay(ctx, src, d.ms, dryWet),
		}),
	),
]
