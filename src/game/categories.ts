/** Category flags (pans/delays folded into STEREO for now). */

export const Category = {
	EQ_BOOSTS: 1 << 0,
	EQ_CUTS: 1 << 1,
	STEREO: 1 << 2,
	ALL: 1 << 3,
} as const

export type CategoryFlags = number

const FLAG_CHARS: Record<string, number> = {
	b: Category.EQ_BOOSTS,
	c: Category.EQ_CUTS,
	/** Legacy `p` — pans/delays now live under stereo. */
	p: Category.STEREO,
	s: Category.STEREO,
	a: Category.ALL,
}

/** Parse a flag string like `"bc"` or `"a"`. */
export function parseCategoryFlags(input: string): CategoryFlags {
	let flags = 0
	for (const ch of input) {
		const bit = FLAG_CHARS[ch]
		if (bit === undefined) {
			throw new Error(
				`Unknown category flag '${ch}'. Use: a (all), b (EQ boosts), c (EQ cuts), s (stereo).`,
			)
		}
		flags |= bit
	}
	return flags
}

/**
 * Toggle a category bit.
 * ALL is exclusive: turning it on clears partials; turning a partial on clears ALL.
 */
export function toggleCategoryFlag(
	flags: CategoryFlags,
	bit: number,
	on: boolean,
): CategoryFlags {
	if (bit === Category.ALL) {
		return on ? Category.ALL : 0
	}
	if (on) {
		return (flags & ~Category.ALL) | bit
	}
	return flags & ~bit
}
