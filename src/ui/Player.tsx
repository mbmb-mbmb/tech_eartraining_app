type PlayerProps = {
	bypass: boolean
	canPlay: boolean
	onToggleBypass: () => void
	onPlay: () => void
	onStop: () => void
}

export function Player({
	bypass,
	canPlay,
	onToggleBypass,
	onPlay,
	onStop,
}: PlayerProps) {
	return (
		<div>
			<button type="button" onClick={onPlay} disabled={!canPlay}>
				Play
			</button>
			<button type="button" onClick={onStop}>
				Stop
			</button>
			<button type="button" onClick={onToggleBypass} disabled={!canPlay}>
				{bypass ? 'Dry (bypass)' : 'Wet (processed)'}
			</button>
		</div>
	)
}
