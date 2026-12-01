import type { ButtonHTMLAttributes, ReactNode } from 'react'
import { ControlShell } from './ControlShell'

type ShellButtonProps = ButtonHTMLAttributes<HTMLButtonElement> & {
	shellClassName?: string
	children: ReactNode
}

/** ControlShell wrapping a button. */
export function ShellButton({
	shellClassName,
	children,
	type = 'button',
	...buttonProps
}: ShellButtonProps) {
	return (
		<ControlShell className={shellClassName}>
			<button type={type} {...buttonProps}>
				{children}
			</button>
		</ControlShell>
	)
}
