import type { CategoryFlags } from '../game/categories'
import { CategoryPicker } from './CategoryPicker'
import { ControlShell } from './ControlShell'
import { LoopTrim } from './LoopTrim'
import { Modal } from './Modal'
import { Upload } from './Upload'

type SetupModalProps = {
	open: boolean
	flags: CategoryFlags
	loading: boolean
	audioReady: boolean
	fileName: string | null
	error: string | null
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
	duration,
	loopStart,
	loopEnd,
	onFile,
	onFlagsChange,
	onLoopChange,
	onStart,
}: SetupModalProps) {
	const canStart = audioReady && flags !== 0 && !loading

	return (
		<Modal open={open} title="Setup">
			<Upload disabled={loading} onFile={onFile} />
			{loading ? <p>Decoding audio…</p> : null}
			{!loading && fileName ? <p>Loaded: {fileName}</p> : null}
			{error ? <p>{error}</p> : null}
			<LoopTrim
				duration={duration}
				start={loopStart}
				end={loopEnd}
				disabled={!audioReady || loading}
				onChange={onLoopChange}
			/>
			<CategoryPicker flags={flags} onChange={onFlagsChange} />
			<ControlShell>
				<button type="button" disabled={!canStart} onClick={onStart}>
					Start game
				</button>
			</ControlShell>
		</Modal>
	)
}
