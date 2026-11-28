import type { HTMLAttributes, ReactNode } from 'react'

type ControlShellProps = HTMLAttributes<HTMLDivElement> & {
	children: ReactNode
}

/** Black outline frame shared by radio groups and plain buttons. */
export function ControlShell({
	children,
	className,
	...rest
}: ControlShellProps) {
	const classes = className ? `control-shell ${className}` : 'control-shell'
	return (
		<div className={classes} {...rest}>
			{children}
		</div>
	)
}
