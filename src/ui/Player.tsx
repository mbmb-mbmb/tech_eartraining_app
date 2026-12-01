import { ControlShell } from './ControlShell'
import styles from '../styles/player.module.css'

type PlayerProps = {
	playing: boolean
	bypass: boolean
	canPlay: boolean
	onTogglePlay: () => void
	onSetBypass: (bypass: boolean) => void
	onReset: () => void
}

export function Player({
	playing,
	bypass,
	canPlay,
	onTogglePlay,
	onSetBypass,
	onReset,
}: PlayerProps) {
	const wet = !bypass

	return (
		<div className={styles.stack}>
			<div className={styles.utils}>
				<ControlShell className={styles.utilPlay} aria-label="Transport">
					<label className="label">
						<input
							type="checkbox"
							checked={playing}
							disabled={!canPlay}
							onChange={() => {
								if (canPlay) onTogglePlay()
							}}
						/>
						<span className="text">{playing ? 'Pause' : 'Play'}</span>
					</label>
				</ControlShell>

				<ControlShell className={styles.utilReset}>
					<button type="button" onClick={onReset}>
						Reset
					</button>
				</ControlShell>
			</div>

			<ControlShell className={styles.ab} aria-label="Original or processed">
				<label className="label">
					<input
						type="checkbox"
						checked={wet}
						disabled={!canPlay}
						onChange={() => onSetBypass(!bypass)}
					/>
					<span className="text">{wet ? 'Processed' : 'Original'}</span>
				</label>
			</ControlShell>
		</div>
	)
}
