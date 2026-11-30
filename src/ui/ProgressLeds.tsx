import styles from '../styles/progressLeds.module.css'

export type LedResult = boolean | null

type ProgressLedsProps = {
	total: number
	currentIndex: number
	results: LedResult[]
	/** When false, no blinking “current” (e.g. session finished). */
	active?: boolean
}

type LedState = 'off' | 'current' | 'correct' | 'wrong'

function ledState(
	index: number,
	currentIndex: number,
	results: LedResult[],
	active: boolean,
): LedState {
	const result = results[index]
	if (result === true) return 'correct'
	if (result === false) return 'wrong'
	if (active && index === currentIndex) return 'current'
	return 'off'
}

export function ProgressLeds({
	total,
	currentIndex,
	results,
	active = true,
}: ProgressLedsProps) {
	const count = Math.max(0, total)

	return (
		<div
			className={styles.bar}
			role="status"
			aria-label={`Progress: item ${currentIndex + 1} of ${count}`}
		>
			<div className={styles.face}>
				{Array.from({ length: count }, (_, i) => (
					<span
						key={i}
						className={styles.led}
						data-state={ledState(i, currentIndex, results, active)}
						aria-hidden="true"
					/>
				))}
			</div>
		</div>
	)
}
