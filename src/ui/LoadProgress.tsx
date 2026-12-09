import type { LoadProgress as LoadProgressState } from '../audio/upload'
import styles from '../styles/loadProgress.module.css'

type LoadProgressProps = {
	progress: LoadProgressState
}

export function LoadProgress({ progress }: LoadProgressProps) {
	const reading = progress.phase === 'reading'
	const percent = Math.round((progress.ratio ?? 0) * 100)
	const label = reading
		? `Reading file… ${percent}%`
		: 'Decoding audio… (large files can take a while)'

	return (
		<div
			className={styles.wrap}
			role="status"
			aria-live="polite"
			aria-busy="true"
		>
			<p className={styles.label}>{label}</p>
			<div className={styles.track}>
				{reading ? (
					<div
						className={styles.bar}
						style={{ width: `${percent}%` }}
					/>
				) : (
					<div className={styles.barIndeterminate} />
				)}
			</div>
		</div>
	)
}
