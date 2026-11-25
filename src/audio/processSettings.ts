/**
 * Pedagogical defaults — tweak here without touching graph wiring.
 * dB / ms / Q chosen as clear-but-fair ear-training starting points.
 */

/** Dry/wet A/B crossfade — short enough not to blur the comparison. */
export const engineSettings = {
	crossfadeMs: 30,
} as const

export const eqSettings = {
	Q: 2,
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
	/** StereoPannerNode pan: -1 left … +1 right */
	left: -1,
	right: 1,
} as const

export const delaySettings = {
	shortMs: 1,
	slapMs: 32,
	/** Slap feedback (0–1). */
	slapFeedback: 0.35,
	/** Comb: delayed tap mix level (linear). */
	combMix: 0.7,
	combMs: 1,
} as const

export const stereoSettings = {
	/** Mid or side trim for M_6 / S_6. */
	trimDb: -6,
} as const

export function dbToLinear(db: number): number {
	return 10 ** (db / 20)
}
