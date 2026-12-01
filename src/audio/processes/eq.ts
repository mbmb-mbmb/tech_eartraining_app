import { eqSettings, getEqQ } from '../processSettings'
import type { ProcessDef, ProcessId } from '../types'
import { peakingEq } from './helpers'

const { freqs, boostDb, cutDb } = eqSettings

const BANDS = [
	{ key: '250', label: '250 Hz' },
	{ key: '500', label: '500 Hz' },
	{ key: '1K', label: '1 kHz' },
	{ key: '2K', label: '2 kHz' },
	{ key: '4K', label: '4 kHz' },
	{ key: '10K', label: '10 kHz' },
] as const

type BandKey = (typeof BANDS)[number]['key']

function eqProcess(
	kind: 'boost' | 'cut',
	band: (typeof BANDS)[number],
): ProcessDef {
	const gainDb = kind === 'boost' ? boostDb : cutDb
	const id =
		`EQ_${kind === 'boost' ? 'BOOST' : 'CUT'}_${band.key}` as ProcessId
	const freq = freqs[band.key as BandKey]
	return {
		id,
		label: `EQ ${kind} ${band.label}`,
		category: kind === 'boost' ? 'eqBoost' : 'eqCut',
		apply: (ctx, src) => peakingEq(ctx, src, freq, gainDb, getEqQ()),
	}
}

export const eqProcesses: ProcessDef[] = BANDS.flatMap((band) => [
	eqProcess('boost', band),
	eqProcess('cut', band),
])
