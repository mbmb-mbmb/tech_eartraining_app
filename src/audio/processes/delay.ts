import { delaySettings, panSettings } from '../processSettings'
import type { ProcessDef } from '../types'
import { delayChannel, dryWetDelay, stereoPan } from './helpers'

const { shortMs, slapMs, combMs, dryWet } = delaySettings

export const delayProcesses: ProcessDef[] = [
	{
		id: 'VOLPAN_L',
		label: 'Pan left',
		category: 'stereo',
		apply: (ctx, src) => stereoPan(ctx, src, panSettings.left),
	},
	{
		id: 'VOLPAN_R',
		label: 'Pan right',
		category: 'stereo',
		apply: (ctx, src) => stereoPan(ctx, src, panSettings.right),
	},
	{
		id: 'L32ms',
		label: 'Delay L 32 ms',
		category: 'stereo',
		apply: (ctx, src) => delayChannel(ctx, src, 'L', slapMs),
	},
	{
		id: 'R32ms',
		label: 'Delay R 32 ms',
		category: 'stereo',
		apply: (ctx, src) => delayChannel(ctx, src, 'R', slapMs),
	},
	{
		id: 'L1ms',
		label: 'Delay L 1 ms',
		category: 'stereo',
		apply: (ctx, src) => delayChannel(ctx, src, 'L', shortMs),
	},
	{
		id: 'R1ms',
		label: 'Delay R 1 ms',
		category: 'stereo',
		apply: (ctx, src) => delayChannel(ctx, src, 'R', shortMs),
	},
	{
		id: 'SLAP32ms',
		label: 'Slap 32 ms',
		category: 'stereo',
		apply: (ctx, src) => dryWetDelay(ctx, src, slapMs, dryWet),
	},
	{
		id: 'COMB1ms',
		label: 'Comb 1 ms',
		category: 'stereo',
		apply: (ctx, src) => dryWetDelay(ctx, src, combMs, dryWet),
	},
]
