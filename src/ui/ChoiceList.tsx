import type { ProcessId } from '../audio/types'

type ChoiceListProps = {
	choices: ProcessId[]
	disabled?: boolean
	onGuess: (id: ProcessId) => void
}

export function ChoiceList({
	choices,
	disabled = false,
	onGuess,
}: ChoiceListProps) {
	return (
		<ul>
			{choices.map((id) => (
				<li key={id}>
					<button
						type="button"
						disabled={disabled}
						onClick={() => onGuess(id)}
					>
						{id}
					</button>
				</li>
			))}
		</ul>
	)
}
