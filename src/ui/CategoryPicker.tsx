import { Category, type CategoryFlags } from '../game/categories'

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
		<fieldset>
			<legend>Categories</legend>
			{OPTIONS.map(({ bit, label }) => (
				<label key={label}>
					<input
						type="checkbox"
						checked={(flags & bit) !== 0}
						onChange={(e) => {
							onChange(
								e.target.checked ? flags | bit : flags & ~bit,
							)
						}}
					/>
					{label}
				</label>
			))}
		</fieldset>
	)
}
