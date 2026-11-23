import type { ProcessId } from '../audio/types'
import { Category, type CategoryFlags } from './categories'

export const NUM_EXERCISES = 5

const EQ_BOOSTS: ProcessId[] = [
	'EQ_BOOST_250',
	'EQ_BOOST_500',
	'EQ_BOOST_1K',
	'EQ_BOOST_2K',
	'EQ_BOOST_4K',
	'EQ_BOOST_10K',
]

const EQ_CUTS: ProcessId[] = [
	'EQ_CUT_250',
	'EQ_CUT_500',
	'EQ_CUT_1K',
	'EQ_CUT_2K',
	'EQ_CUT_4K',
	'EQ_CUT_10K',
]

/**
 * Stereo / image pool: former pans+delays plus M/S etc.
 * Gains still only appear under ALL.
 */
const STEREO: ProcessId[] = [
	'VOLPAN_L',
	'VOLPAN_R',
	'L32ms',
	'R32ms',
	'L1ms',
	'R1ms',
	'SLAP32ms',
	'COMB1ms',
	'MONO',
	'S_SOLO',
	'S_STEREO',
	'M_6',
	'S_6',
	'RAW_MS',
	'POLARITY_FLIP',
	'LR_SWAP',
]

const ALL: ProcessId[] = [
	...EQ_BOOSTS,
	...EQ_CUTS,
	'GAIN_2dB',
	'GAIN_CUT_2dB',
	...STEREO,
]

export type Session = {
	exercises: ProcessId[]
	currentIndex: number
	score: number
}

export function choicesFromCategories(flags: CategoryFlags): ProcessId[] {
	if (flags & Category.ALL) return [...ALL]

	const choices: ProcessId[] = []
	if (flags & Category.EQ_BOOSTS) choices.push(...EQ_BOOSTS)
	if (flags & Category.EQ_CUTS) choices.push(...EQ_CUTS)
	if (flags & Category.STEREO) choices.push(...STEREO)
	return choices
}

/** Unique random picks via shuffle; clamps to pool size. */
export function pickExercises(
	choices: ProcessId[],
	count: number = NUM_EXERCISES,
	random: () => number = Math.random,
): ProcessId[] {
	if (choices.length === 0) {
		throw new Error('pickExercises: empty choice pool')
	}

	const pool = [...choices]
	for (let i = pool.length - 1; i > 0; i--) {
		const j = Math.floor(random() * (i + 1))
		const tmp = pool[i]!
		pool[i] = pool[j]!
		pool[j] = tmp
	}
	return pool.slice(0, Math.min(count, pool.length))
}

export function createSession(flags: CategoryFlags): Session {
	const choices = choicesFromCategories(flags)
	if (choices.length === 0) {
		throw new Error('createSession: no categories selected')
	}
	return {
		exercises: pickExercises(choices),
		currentIndex: 0,
		score: 0,
	}
}

export type GuessResult = {
	correct: boolean
	answer: ProcessId
	session: Session
}

export function registerGuess(session: Session, guess: ProcessId): GuessResult {
	const answer = session.exercises[session.currentIndex]
	if (!answer) {
		throw new Error('registerGuess: no current exercise')
	}
	const correct = guess === answer
	return {
		correct,
		answer,
		session: correct ? { ...session, score: session.score + 1 } : session,
	}
}

/** Next exercise, or `null` if the session is finished. */
export function nextExercise(session: Session): Session | null {
	const next = session.currentIndex + 1
	if (next >= session.exercises.length) return null
	return { ...session, currentIndex: next }
}
