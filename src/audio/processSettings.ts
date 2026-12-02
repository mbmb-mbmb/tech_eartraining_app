/**
 * Pedagogical defaults — tweak here without touching graph wiring.
 * dB / ms / Q chosen as clear-but-fair ear-training starting points.
 */

/** Dry/wet A/B crossfade — short enough not to blur the comparison. */
export const engineSettings = {
	crossfadeMs: 30,
} as const

/** Live EQ Q — read at apply time via getEqQ(). */
export const eqQRange = { min: 1, max: 6, default: 2 } as const

export const EQ_Q_VALUES = [1, 2, 3, 4, 5, 6] as const
export type EqQValue = (typeof EQ_Q_VALUES)[number]

let eqQ: number = eqQRange.default

export function getEqQ(): number {
	return eqQ
}

export function setEqQ(q: number): number {
	eqQ = Math.min(eqQRange.max, Math.max(eqQRange.min, Math.round(q)))
	return eqQ
}

export const eqSettings = {
	boostDb: 6,
	cutDb: -6,
	freqs: {
		'250': 250,
		'500': 500,
		'1K': 1000,
		'2K': 2000,
		'4K': 4000,
		'10K': 10000,
	},
} as const

export const gainSettings = {
	boostDb: 2,
	cutDb: -2,
} as const

export const panSettings = {
	/** StereoPannerNode pan: -1 left … +1 right. ±0.2 ≈ Ableton ±10. */
	left: -0.2,
	right: 0.2,
} as const

export const delaySettings = {
	/** 1 ms channel delay + comb tap. */
	shortMs: 1,
	slapMs: 32,
	/** Ableton-style linear Dry/Wet at 50% (dry and wet each ×0.5). */
	dryWet: 0.5,
} as const

export const stereoSettings = {
	/** Mid or side trim for M_6 / S_6. */
	trimDb: -6,
} as const

export function dbToLinear(db: number): number {
	return 10 ** (db / 20)
}
