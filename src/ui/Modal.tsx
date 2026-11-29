import type { ReactNode } from 'react'
import styles from '../styles/modal.module.css'

type ModalProps = {
	open: boolean
	title?: string
	children: ReactNode
}

export function Modal({ open, title, children }: ModalProps) {
	if (!open) return null

	return (
		<div className={styles.overlay} role="presentation">
			<section
				className={styles.panel}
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
