import type { ReactNode } from 'react'
import { ControlShell } from './ControlShell'

type LatchLabelProps = {
	checked: boolean
	disabled?: boolean
	label: ReactNode
	onChange: (checked: boolean) => void
}

/** Checkbox latch face without a shell (for multi-latch groups). */
export function LatchLabel({
	checked,
	disabled = false,
	label,
	onChange,
}: LatchLabelProps) {
	return (
		<label className="label">
			<input
				type="checkbox"
				checked={checked}
				disabled={disabled}
				onChange={(e) => onChange(e.target.checked)}
			/>
			<span className="text">{label}</span>
		</label>
	)
}

type LatchToggleProps = LatchLabelProps & {
	className?: string
	'aria-label'?: string
}

/** Single ControlShell + latch checkbox. */
export function LatchToggle({
	className,
	'aria-label': ariaLabel,
	...latch
}: LatchToggleProps) {
	return (
		<ControlShell className={className} aria-label={ariaLabel}>
			<LatchLabel {...latch} />
		</ControlShell>
	)
}
