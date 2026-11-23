import { stereoSettings } from '../processSettings'
import type { ProcessDef } from '../types'
import {
	lrSwap,
	polarityFlipR,
	rawMs,
	sideSolo,
	sideStereo,
	toMono,
	trimMid,
	trimSide,
} from './helpers'

const { trimDb } = stereoSettings

export const stereoProcesses: ProcessDef[] = [
	{
		id: 'MONO',
		label: 'Mono',
		category: 'stereo',
		apply: (ctx, src) => toMono(ctx, src),
	},
	{
		id: 'S_SOLO',
		label: 'Side solo',
		category: 'stereo',
		apply: (ctx, src) => sideSolo(ctx, src),
	},
	{
		id: 'S_STEREO',
		label: 'Side stereo',
		category: 'stereo',
		apply: (ctx, src) => sideStereo(ctx, src),
	},
	{
		id: 'M_6',
		label: 'Mid −6 dB',
		category: 'stereo',
		apply: (ctx, src) => trimMid(ctx, src, trimDb),
	},
	{
		id: 'S_6',
		label: 'Side −6 dB',
		category: 'stereo',
		apply: (ctx, src) => trimSide(ctx, src, trimDb),
	},
	{
		id: 'RAW_MS',
		label: 'Raw M/S',
		category: 'stereo',
		apply: (ctx, src) => rawMs(ctx, src),
	},
	{
		id: 'POLARITY_FLIP',
		label: 'Polarity flip R',
		category: 'stereo',
		apply: (ctx, src) => polarityFlipR(ctx, src),
	},
	{
		id: 'LR_SWAP',
		label: 'L/R swap',
		category: 'stereo',
		apply: (ctx, src) => lrSwap(ctx, src),
	},
]
