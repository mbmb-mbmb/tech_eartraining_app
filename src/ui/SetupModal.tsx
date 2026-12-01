import type { CategoryFlags } from '../game/categories'
import { CategoryPicker } from './CategoryPicker'
import { ControlShell } from './ControlShell'
import { LoopTrim } from './LoopTrim'
import { Modal } from './Modal'
import { Upload } from './Upload'
import styles from '../styles/setupModal.module.css'

type SetupModalProps = {
	open: boolean
	flags: CategoryFlags
	loading: boolean
	audioReady: boolean
	fileName: string | null
	error: string | null
	peaks: Float32Array | null
	duration: number
	loopStart: number
	loopEnd: number
	onFile: (file: File) => void
	onFlagsChange: (flags: CategoryFlags) => void
	onLoopChange: (start: number, end: number) => void
	onStart: () => void
}

export function SetupModal({
	open,
	flags,
	loading,
	audioReady,
	fileName,
	error,
	peaks,
	duration,
	loopStart,
	loopEnd,
	onFile,
	onFlagsChange,
	onLoopChange,
	onStart,
}: SetupModalProps) {
	const canStart = audioReady && flags !== 0 && !loading
	const showWaveform = audioReady && peaks !== null && duration > 0

	return (
		<Modal open={open} centered>
			<div className={styles.upload}>
				<Upload disabled={loading} onFile={onFile} />
			</div>
			{loading ? <p>Decoding audio…</p> : null}
			{error ? <p>{error}</p> : null}
			{showWaveform ? (
				<LoopTrim
					peaks={peaks}
					fileName={fileName}
					duration={duration}
					start={loopStart}
					end={loopEnd}
					disabled={loading}
					onChange={onLoopChange}
				/>
			) : null}
			<div className={styles.categories}>
				<CategoryPicker flags={flags} onChange={onFlagsChange} />
			</div>
			<ControlShell className={styles.start}>
				<button type="button" disabled={!canStart} onClick={onStart}>
					Start
				</button>
			</ControlShell>
		</Modal>
	)
}
