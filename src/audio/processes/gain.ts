import { gainSettings } from '../processSettings'
import type { ProcessDef } from '../types'
import { makeGain } from './helpers'

export const gainProcesses: ProcessDef[] = [
	{
		id: 'GAIN_2dB',
		label: 'Gain +2 dB',
		category: 'gain',
		apply: (ctx, src) => makeGain(ctx, src, gainSettings.boostDb),
	},
	{
		id: 'GAIN_CUT_2dB',
		label: 'Gain −2 dB',
		category: 'gain',
		apply: (ctx, src) => makeGain(ctx, src, gainSettings.cutDb),
	},
]
