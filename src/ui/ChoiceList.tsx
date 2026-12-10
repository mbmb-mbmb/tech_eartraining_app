import type { ProcessId } from '../audio/types'
import { getProcessTip } from '../game/processTips'
import { HoverTip } from './HoverTip'
import { ShellButton } from './ShellButton'
import styles from '../styles/choiceList.module.css'
import tipStyles from '../styles/hoverTip.module.css'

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
				const tip = getProcessTip(id)

				return (
					<li key={id}>
						<HoverTip
							content={
								<>
									<p className={tipStyles.description}>{tip.description}</p>
									<span className={tipStyles.tipLabel}>Tip</span>
									<p className={tipStyles.tipBody}>{tip.tip}</p>
								</>
							}
						>
							<ShellButton
								shellClassName={shellClass}
								disabled={disabled}
								onClick={() => onGuess(id)}
							>
								{id}
							</ShellButton>
						</HoverTip>
					</li>
				)
			})}
		</ul>
	)
}
