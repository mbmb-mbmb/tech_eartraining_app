/** Category flags (pans/delays folded into STEREO for now). */

export const Category = {
	EQ_BOOSTS: 1 << 0,
	EQ_CUTS: 1 << 1,
	STEREO: 1 << 2,
	ALL: 1 << 3,
} as const

export type CategoryFlags = number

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
