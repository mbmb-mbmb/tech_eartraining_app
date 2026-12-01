import { useEffect, useState } from 'react'
import { eqQRange } from '../audio/processSettings'
import type { CategoryFlags } from '../game/categories'
import { CategoryPicker } from './CategoryPicker'
import { ControlShell } from './ControlShell'
import { LoopTrim } from './LoopTrim'
import { Modal } from './Modal'
import { ShellButton } from './ShellButton'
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
	eqQ: number
	onFile: (file: File) => void
	onFlagsChange: (flags: CategoryFlags) => void
	onLoopChange: (start: number, end: number) => void
	onEqQChange: (q: number) => void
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
			strokeWidth="1.75"
			strokeLinecap="round"
			strokeLinejoin="round"
			aria-hidden="true"
		>
			<path d="M12 15.5a3.5 3.5 0 1 0 0-7 3.5 3.5 0 0 0 0 7Z" />
			<path d="M19.4 13.5a1.5 1.5 0 0 0 .3 1.7l.1.1a1.8 1.8 0 1 1-2.5 2.5l-.1-.1a1.5 1.5 0 0 0-1.7-.3 1.5 1.5 0 0 0-.9 1.4V19a1.8 1.8 0 1 1-3.6 0v-.1a1.5 1.5 0 0 0-1-1.4 1.5 1.5 0 0 0-1.7.3l-.1.1a1.8 1.8 0 1 1-2.5-2.5l.1-.1a1.5 1.5 0 0 0 .3-1.7 1.5 1.5 0 0 0-1.4-.9H5a1.8 1.8 0 1 1 0-3.6h.1a1.5 1.5 0 0 0 1.4-1 1.5 1.5 0 0 0-.3-1.7l-.1-.1a1.8 1.8 0 1 1 2.5-2.5l.1.1a1.5 1.5 0 0 0 1.7.3h.1a1.5 1.5 0 0 0 .9-1.4V5a1.8 1.8 0 1 1 3.6 0v.1a1.5 1.5 0 0 0 .9 1.4 1.5 1.5 0 0 0 1.7-.3l.1-.1a1.8 1.8 0 1 1 2.5 2.5l-.1.1a1.5 1.5 0 0 0-.3 1.7v.1a1.5 1.5 0 0 0 1.4.9H19a1.8 1.8 0 1 1 0 3.6h-.1a1.5 1.5 0 0 0-1.4.9Z" />
		</svg>
	)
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
	eqQ,
	onFile,
	onFlagsChange,
	onLoopChange,
	onEqQChange,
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

				{settingsOpen ? (
					<div className={styles.settings}>
						<p className={styles.settingsTitle}>Settings</p>
						<div className={styles.settingRow}>
							<label className={styles.settingLabel} htmlFor="eq-q">
								EQ Q
								<span className={styles.settingValue}>{eqQ}</span>
							</label>
							<input
								id="eq-q"
								className={styles.slider}
								type="range"
								min={eqQRange.min}
								max={eqQRange.max}
								step={1}
								value={eqQ}
								onChange={(e) => onEqQChange(Number(e.target.value))}
							/>
							<div className={styles.rangeHints}>
								<span>{eqQRange.min}</span>
								<span>{eqQRange.max}</span>
							</div>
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
