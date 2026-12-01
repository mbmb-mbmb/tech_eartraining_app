import type { ProcessId } from '../audio/types'
import { ControlShell } from './ControlShell'
import styles from '../styles/choiceList.module.css'

export type ChoiceFlash = 'correct' | 'wrong'

type ChoiceListProps = {
	choices: ProcessId[]
	disabled?: boolean
	flashes?: Partial<Record<ProcessId, ChoiceFlash>>
	onGuess: (id: ProcessId) => void
}

export function ChoiceList({
	choices,
	disabled = false,
	flashes = {},
	onGuess,
}: ChoiceListProps) {
	return (
		<ul className="control-list">
			{choices.map((id) => {
				const flash = flashes[id]
				const shellClass =
					flash === 'correct'
						? styles.flashCorrect
						: flash === 'wrong'
							? styles.flashWrong
							: undefined

				return (
					<li key={id}>
						<ControlShell className={shellClass}>
							<button
								type="button"
								disabled={disabled}
								onClick={() => onGuess(id)}
							>
								{id}
							</button>
						</ControlShell>
					</li>
				)
			})}
		</ul>
	)
}
