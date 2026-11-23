/** Process IDs aligned with TST_rand exercise enum. */
export type ProcessId =
	| 'BYPASS'
	| 'EQ_BOOST_250'
	| 'EQ_BOOST_500'
	| 'EQ_BOOST_1K'
	| 'EQ_BOOST_2K'
	| 'EQ_BOOST_4K'
	| 'EQ_BOOST_10K'
	| 'EQ_CUT_250'
	| 'EQ_CUT_500'
	| 'EQ_CUT_1K'
	| 'EQ_CUT_2K'
	| 'EQ_CUT_4K'
	| 'EQ_CUT_10K'
	| 'GAIN_2dB'
	| 'GAIN_CUT_2dB'
	| 'VOLPAN_L'
	| 'VOLPAN_R'
	| 'L32ms'
	| 'R32ms'
	| 'L1ms'
	| 'R1ms'
	| 'SLAP32ms'
	| 'COMB1ms'
	| 'MONO'
	| 'S_SOLO'
	| 'S_STEREO'
	| 'M_6'
	| 'S_6'
	| 'RAW_MS'
	| 'POLARITY_FLIP'
	| 'LR_SWAP'

export type ProcessCategory =
	| 'eqBoost'
	| 'eqCut'
	| 'gain'
	| 'stereo'

export type ProcessDef = {
	id: ProcessId
	label: string
	category: ProcessCategory
	/** Build a processing chain; returns the last node to connect to destination. */
	apply: (ctx: AudioContext, source: AudioNode) => AudioNode
}
