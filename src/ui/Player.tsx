import { ControlShell } from './ControlShell'

type PlayerProps = {
	playing: boolean
	bypass: boolean
	canPlay: boolean
	onTogglePlay: () => void
	onSetBypass: (bypass: boolean) => void
}

export function Player({
	playing,
	bypass,
	canPlay,
	onTogglePlay,
	onSetBypass,
}: PlayerProps) {
	const wet = !bypass

	return (
		<div className="control-row">
			<ControlShell aria-label="Transport">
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

			<ControlShell aria-label="A/B">
				<label className="label">
					<input
						type="checkbox"
						checked={wet}
						disabled={!canPlay}
						onChange={() => onSetBypass(!bypass)}
					/>
					<span className="text">{wet ? 'Wet' : 'Dry'}</span>
				</label>
			</ControlShell>
		</div>
	)
}
