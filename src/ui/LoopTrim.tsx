type LoopTrimProps = {
	duration: number
	start: number
	end: number
	disabled?: boolean
	onChange: (start: number, end: number) => void
}

export function LoopTrim({
	duration,
	start,
	end,
	disabled = false,
	onChange,
}: LoopTrimProps) {
	const max = Number.isFinite(duration) ? duration : 0

	return (
		<fieldset disabled={disabled || max <= 0}>
			<legend>Loop region (seconds)</legend>
			<label>
				Start{' '}
				<input
					type="number"
					min={0}
					max={max}
					step={0.01}
					value={round2(start)}
					onChange={(e) => {
						const next = Number(e.target.value)
						if (!Number.isFinite(next)) return
						onChange(next, end)
					}}
				/>
			</label>{' '}
			<label>
				End{' '}
				<input
					type="number"
					min={0}
					max={max}
					step={0.01}
					value={round2(end)}
					onChange={(e) => {
						const next = Number(e.target.value)
						if (!Number.isFinite(next)) return
						onChange(start, next)
					}}
				/>
			</label>
			<p>Duration {round2(max)} s</p>
		</fieldset>
	)
}

function round2(n: number): number {
	return Math.round(n * 100) / 100
}
