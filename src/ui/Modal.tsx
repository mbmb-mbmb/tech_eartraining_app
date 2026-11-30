import type { ReactNode } from 'react'
import styles from '../styles/modal.module.css'

type ModalProps = {
	open: boolean
	title?: string
	centered?: boolean
	children: ReactNode
}

export function Modal({ open, title, centered = false, children }: ModalProps) {
	if (!open) return null

	const panelClass = centered
		? `${styles.panel} ${styles.panelCentered}`
		: styles.panel

	return (
		<div className={styles.overlay} role="presentation">
			<section
				className={panelClass}
				role="dialog"
				aria-modal="true"
				aria-label={title}
			>
				{title ? <h2 className={styles.title}>{title}</h2> : null}
				{children}
			</section>
		</div>
	)
}
