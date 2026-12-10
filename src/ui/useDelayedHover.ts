import { useEffect, useRef, useState } from 'react'

const DEFAULT_DELAY_MS = 1000

/** Opens after a sustained pointer hover; closes immediately on leave. */
export function useDelayedHover(delayMs = DEFAULT_DELAY_MS) {
	const [open, setOpen] = useState(false)
	const timerRef = useRef<ReturnType<typeof setTimeout> | null>(null)

	useEffect(() => {
		return () => {
			if (timerRef.current != null) clearTimeout(timerRef.current)
		}
	}, [])

	function onPointerEnter() {
		if (timerRef.current != null) clearTimeout(timerRef.current)
		timerRef.current = setTimeout(() => setOpen(true), delayMs)
	}

	function onPointerLeave() {
		if (timerRef.current != null) {
			clearTimeout(timerRef.current)
			timerRef.current = null
		}
		setOpen(false)
	}

	return { open, onPointerEnter, onPointerLeave }
}
