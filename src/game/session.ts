import { allProcesses, processIdsIn } from '../audio/processes'
import type { ProcessId } from '../audio/types'
import { sampleN } from '../util/math'
import { Category, type CategoryFlags } from './categories'

export const EXERCISE_COUNTS = [5, 10] as const
export type ExerciseCount = (typeof EXERCISE_COUNTS)[number]
export const DEFAULT_EXERCISES: ExerciseCount = 5

export type Session = {
	exercises: ProcessId[]
	currentIndex: number
	score: number
}

export function choicesFromCategories(flags: CategoryFlags): ProcessId[] {
	if (flags & Category.ALL) return allProcesses.map((p) => p.id)

	const categories = [
		flags & Category.EQ_BOOSTS ? ('eqBoost' as const) : null,
		flags & Category.EQ_CUTS ? ('eqCut' as const) : null,
		flags & Category.STEREO ? ('stereo' as const) : null,
	].filter((c): c is NonNullable<typeof c> => c !== null)

	return processIdsIn(...categories)
}

/** Unique random picks via shuffle; clamps to pool size. */
export function pickExercises(
	choices: ProcessId[],
	count: number = DEFAULT_EXERCISES,
	random: () => number = Math.random,
): ProcessId[] {
	if (choices.length === 0) {
		throw new Error('pickExercises: empty choice pool')
	}
	return sampleN(choices, count, random)
}

export function createSession(
	flags: CategoryFlags,
	count: number = DEFAULT_EXERCISES,
): Session {
	const choices = choicesFromCategories(flags)
	if (choices.length === 0) {
		throw new Error('createSession: no categories selected')
	}
	return {
		exercises: pickExercises(choices, count),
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
