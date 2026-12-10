import { useEffect, useRef, useState, type ReactNode } from 'react'
import { createPortal } from 'react-dom'
import { useDelayedHover } from './useDelayedHover'
import styles from '../styles/hoverTip.module.css'

type HoverTipProps = {
	content: ReactNode
	children: ReactNode
	delayMs?: number
}

type AnchorRect = {
	top: number
	left: number
	width: number
	bottom: number
}

/** Delayed hover tip; fixed-position portal so overflow parents don't clip it. */
export function HoverTip({ content, children, delayMs }: HoverTipProps) {
	const wrapRef = useRef<HTMLDivElement>(null)
	const { open, onPointerEnter, onPointerLeave } = useDelayedHover(delayMs)
	const [anchor, setAnchor] = useState<AnchorRect | null>(null)

	useEffect(() => {
		if (!open || !wrapRef.current) {
			setAnchor(null)
			return
		}
		const r = wrapRef.current.getBoundingClientRect()
		setAnchor({
			top: r.top,
			left: r.left,
			width: r.width,
			bottom: r.bottom,
		})
	}, [open])

	return (
		<div
			ref={wrapRef}
			className={styles.wrap}
			onPointerEnter={onPointerEnter}
			onPointerLeave={onPointerLeave}
		>
			{children}
			{open &&
				anchor &&
				createPortal(
					<div
						className={styles.tip}
						style={{
							top: Math.max(8, anchor.top - 8),
							left: anchor.left + anchor.width / 2,
						}}
						role="tooltip"
					>
						{content}
					</div>,
					document.body,
				)}
		</div>
	)
}
