import type { ProcessId } from '../audio/types'
import { ControlShell } from './ControlShell'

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
		<ul className="control-list">
			{choices.map((id) => (
				<li key={id}>
					<ControlShell>
						<button
							type="button"
							disabled={disabled}
							onClick={() => onGuess(id)}
						>
							{id}
						</button>
					</ControlShell>
				</li>
			))}
		</ul>
	)
}
