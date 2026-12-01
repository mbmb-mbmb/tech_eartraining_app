import { LatchToggle } from './LatchToggle'
import { ShellButton } from './ShellButton'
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
				<LatchToggle
					className={styles.utilPlay}
					aria-label="Transport"
					checked={playing}
					disabled={!canPlay}
					label={playing ? 'Pause' : 'Play'}
					onChange={() => {
						if (canPlay) onTogglePlay()
					}}
				/>
				<ShellButton shellClassName={styles.utilReset} onClick={onReset}>
					Reset
				</ShellButton>
			</div>

			<LatchToggle
				className={styles.ab}
				aria-label="Original or processed"
				checked={wet}
				disabled={!canPlay}
				label={wet ? 'Processed' : 'Original'}
				onChange={() => onSetBypass(!bypass)}
			/>
		</div>
	)
}
