import { eqSettings } from '../processSettings'
import type { ProcessDef } from '../types'
import { peakingEq } from './helpers'

const { freqs, boostDb, cutDb, Q } = eqSettings

export const eqProcesses: ProcessDef[] = [
	{
		id: 'EQ_BOOST_250',
		label: 'EQ boost 250 Hz',
		category: 'eqBoost',
		apply: (ctx, src) => peakingEq(ctx, src, freqs['250'], boostDb, Q),
	},
	{
		id: 'EQ_BOOST_500',
		label: 'EQ boost 500 Hz',
		category: 'eqBoost',
		apply: (ctx, src) => peakingEq(ctx, src, freqs['500'], boostDb, Q),
	},
	{
		id: 'EQ_BOOST_1K',
		label: 'EQ boost 1 kHz',
		category: 'eqBoost',
		apply: (ctx, src) => peakingEq(ctx, src, freqs['1K'], boostDb, Q),
	},
	{
		id: 'EQ_BOOST_2K',
		label: 'EQ boost 2 kHz',
		category: 'eqBoost',
		apply: (ctx, src) => peakingEq(ctx, src, freqs['2K'], boostDb, Q),
	},
	{
		id: 'EQ_BOOST_4K',
		label: 'EQ boost 4 kHz',
		category: 'eqBoost',
		apply: (ctx, src) => peakingEq(ctx, src, freqs['4K'], boostDb, Q),
	},
	{
		id: 'EQ_BOOST_10K',
		label: 'EQ boost 10 kHz',
		category: 'eqBoost',
		apply: (ctx, src) => peakingEq(ctx, src, freqs['10K'], boostDb, Q),
	},
	{
		id: 'EQ_CUT_250',
		label: 'EQ cut 250 Hz',
		category: 'eqCut',
		apply: (ctx, src) => peakingEq(ctx, src, freqs['250'], cutDb, Q),
	},
	{
		id: 'EQ_CUT_500',
		label: 'EQ cut 500 Hz',
		category: 'eqCut',
		apply: (ctx, src) => peakingEq(ctx, src, freqs['500'], cutDb, Q),
	},
	{
		id: 'EQ_CUT_1K',
		label: 'EQ cut 1 kHz',
		category: 'eqCut',
		apply: (ctx, src) => peakingEq(ctx, src, freqs['1K'], cutDb, Q),
	},
	{
		id: 'EQ_CUT_2K',
		label: 'EQ cut 2 kHz',
		category: 'eqCut',
		apply: (ctx, src) => peakingEq(ctx, src, freqs['2K'], cutDb, Q),
	},
	{
		id: 'EQ_CUT_4K',
		label: 'EQ cut 4 kHz',
		category: 'eqCut',
		apply: (ctx, src) => peakingEq(ctx, src, freqs['4K'], cutDb, Q),
	},
	{
		id: 'EQ_CUT_10K',
		label: 'EQ cut 10 kHz',
		category: 'eqCut',
		apply: (ctx, src) => peakingEq(ctx, src, freqs['10K'], cutDb, Q),
	},
]
