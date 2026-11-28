import { ControlShell } from './ControlShell'

type PlayerProps = {
	playing: boolean
	bypass: boolean
	canPlay: boolean
	onPlay: () => void
	onStop: () => void
	onSetBypass: (bypass: boolean) => void
}

export function Player({
	playing,
	bypass,
	canPlay,
	onPlay,
	onStop,
	onSetBypass,
}: PlayerProps) {
	const wet = !bypass

	return (
		<div className="control-row">
			<ControlShell role="group" aria-label="Transport">
				<label className="label">
					<input
						type="radio"
						name="transport"
						checked={playing}
						disabled={!canPlay}
						onChange={() => {
							if (canPlay) onPlay()
						}}
					/>
					<span className="text">Play</span>
				</label>
				<label className="label">
					<input
						type="radio"
						name="transport"
						checked={!playing}
						onChange={() => onStop()}
					/>
					<span className="text">Stop</span>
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
