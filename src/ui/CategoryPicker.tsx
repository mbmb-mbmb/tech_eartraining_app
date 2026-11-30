import {
	Category,
	toggleCategoryFlag,
	type CategoryFlags,
} from '../game/categories'
import { ControlShell } from './ControlShell'
import styles from '../styles/categoryPicker.module.css'

type CategoryPickerProps = {
	flags: CategoryFlags
	onChange: (flags: CategoryFlags) => void
}

const OPTIONS = [
	{ bit: Category.EQ_BOOSTS, label: 'EQ boosts' },
	{ bit: Category.EQ_CUTS, label: 'EQ cuts' },
	{ bit: Category.STEREO, label: 'Stereo' },
	{ bit: Category.ALL, label: 'All' },
] as const

export function CategoryPicker({ flags, onChange }: CategoryPickerProps) {
	return (
		<div className="control-row">
			<ControlShell
				className={styles.shell}
				role="group"
				aria-label="Categories"
			>
				{OPTIONS.map(({ bit, label }) => {
					const on = (flags & bit) !== 0
					return (
						<label className="label" key={label}>
							<input
								type="checkbox"
								checked={on}
								onChange={(e) => {
									onChange(
										toggleCategoryFlag(
											flags,
											bit,
											e.target.checked,
										),
									)
								}}
							/>
							<span className="text">{label}</span>
						</label>
					)
				})}
			</ControlShell>
		</div>
	)
}
