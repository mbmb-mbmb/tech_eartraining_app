import { useEffect, useState } from 'react'
import { EQ_Q_VALUES } from '../audio/processSettings'
import type { LoadProgress as LoadProgressState } from '../audio/upload'
import type { CategoryFlags } from '../game/categories'
import {
	EXERCISE_COUNTS,
	type ExerciseCount,
} from '../game/session'
import { CategoryPicker } from './CategoryPicker'
import { ControlShell } from './ControlShell'
import { LatchLabel } from './LatchToggle'
import { LoadProgress } from './LoadProgress'
import { LoopTrim } from './LoopTrim'
import { Modal } from './Modal'
import { ShellButton } from './ShellButton'
import { Upload } from './Upload'
import styles from '../styles/setupModal.module.css'

type SetupModalProps = {
	open: boolean
	flags: CategoryFlags
	loading: boolean
	loadProgress: LoadProgressState | null
	audioReady: boolean
	fileName: string | null
	error: string | null
	peaks: Float32Array | null
	duration: number
	loopStart: number
	loopEnd: number
	eqQ: number
	exerciseCount: ExerciseCount
	onFile: (file: File) => void
	onFlagsChange: (flags: CategoryFlags) => void
	onLoopChange: (start: number, end: number) => void
	onEqQChange: (q: number) => void
	onExerciseCountChange: (count: ExerciseCount) => void
	onStart: () => void
}

function CogIcon() {
	return (
		<svg
			width="18"
			height="18"
			viewBox="0 0 24 24"
			fill="none"
			stroke="currentColor"
			strokeWidth="2"
			strokeLinecap="round"
			strokeLinejoin="round"
			aria-hidden="true"
		>
			<path d="M12.22 2h-.44a2 2 0 0 0-2 2v.18a2 2 0 0 1-1 1.73l-.43.25a2 2 0 0 1-2 0l-.15-.08a2 2 0 0 0-2.73.73l-.22.38a2 2 0 0 0 .73 2.73l.15.1a2 2 0 0 1 1 1.72v.51a2 2 0 0 1-1 1.74l-.15.09a2 2 0 0 0-.73 2.73l.22.38a2 2 0 0 0 2.73.73l.15-.08a2 2 0 0 1 2 0l.43.25a2 2 0 0 1 1 1.73V20a2 2 0 0 0 2 2h.44a2 2 0 0 0 2-2v-.18a2 2 0 0 1 1-1.73l.43-.25a2 2 0 0 1 2 0l.15.08a2 2 0 0 0 2.73-.73l.22-.39a2 2 0 0 0-.73-2.73l-.15-.08a2 2 0 0 1-1-1.74v-.5a2 2 0 0 1 1-1.74l.15-.09a2 2 0 0 0 .73-2.73l-.22-.38a2 2 0 0 0-2.73-.73l-.15.08a2 2 0 0 1-2 0l-.43-.25a2 2 0 0 1-1-1.73V4a2 2 0 0 0-2-2z" />
			<circle cx="12" cy="12" r="3" />
		</svg>
	)
}

export function SetupModal({
	open,
	flags,
	loading,
	loadProgress,
	audioReady,
	fileName,
	error,
	peaks,
	duration,
	loopStart,
	loopEnd,
	eqQ,
	exerciseCount,
	onFile,
	onFlagsChange,
	onLoopChange,
	onEqQChange,
	onExerciseCountChange,
	onStart,
}: SetupModalProps) {
	const [settingsOpen, setSettingsOpen] = useState(false)
	const canStart = audioReady && flags !== 0 && !loading
	const showWaveform = audioReady && peaks !== null && duration > 0

	useEffect(() => {
		if (!open) setSettingsOpen(false)
	}, [open])

	return (
		<Modal open={open} centered>
			<div className={styles.frame}>
				<ControlShell className={styles.cog}>
					<button
						type="button"
						aria-label={settingsOpen ? 'Hide settings' : 'Show settings'}
						aria-pressed={settingsOpen}
						onClick={() => setSettingsOpen((v) => !v)}
					>
						<CogIcon />
					</button>
				</ControlShell>

				<div className={styles.upload}>
					<Upload disabled={loading} onFile={onFile} />
				</div>
				{loadProgress ? <LoadProgress progress={loadProgress} /> : null}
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

				{settingsOpen ? (
					<div className={styles.settings}>
						<div className={styles.settingRow}>
							<p className={styles.settingLabel}>Q-value</p>
							<ControlShell
								className={styles.qShell}
								role="radiogroup"
								aria-label="Q-value"
							>
								{EQ_Q_VALUES.map((q) => (
									<LatchLabel
										key={q}
										checked={eqQ === q}
										label={String(q)}
										onChange={(on) => {
											if (on) onEqQChange(q)
										}}
									/>
								))}
							</ControlShell>
						</div>
						<div className={styles.settingRow}>
							<p className={styles.settingLabel}>Number of exercises</p>
							<ControlShell
								className={styles.countShell}
								role="radiogroup"
								aria-label="Number of exercises"
							>
								{EXERCISE_COUNTS.map((count) => (
									<LatchLabel
										key={count}
										checked={exerciseCount === count}
										label={String(count)}
										onChange={(on) => {
											if (on) onExerciseCountChange(count)
										}}
									/>
								))}
							</ControlShell>
						</div>
					</div>
				) : null}

				<ShellButton
					shellClassName={styles.start}
					disabled={!canStart}
					onClick={onStart}
				>
					Start
				</ShellButton>
			</div>
		</Modal>
	)
}
