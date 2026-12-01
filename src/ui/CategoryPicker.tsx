import {
	Category,
	toggleCategoryFlag,
	type CategoryFlags,
} from '../game/categories'
import { ControlShell } from './ControlShell'
import { LatchLabel } from './LatchToggle'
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
				{OPTIONS.map(({ bit, label }) => (
					<LatchLabel
						key={label}
						checked={(flags & bit) !== 0}
						label={label}
						onChange={(on) =>
							onChange(toggleCategoryFlag(flags, bit, on))
						}
					/>
				))}
			</ControlShell>
		</div>
	)
}
