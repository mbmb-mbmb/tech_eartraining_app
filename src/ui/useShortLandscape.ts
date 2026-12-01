import { useEffect } from 'react'

/** Single source of truth for short phone landscape layout. */
export const SHORT_LANDSCAPE_MQ =
	'(orientation: landscape) and (max-height: 500px)' as const

const ATTR = 'layout'
const VALUE = 'short-landscape'

/** Toggles `html[data-layout="short-landscape"]` for CSS modules / tokens. */
export function useShortLandscapeAttr(): void {
	useEffect(() => {
		const root = document.documentElement
		const mq = window.matchMedia(SHORT_LANDSCAPE_MQ)

		const sync = () => {
			if (mq.matches) root.dataset[ATTR] = VALUE
			else delete root.dataset[ATTR]
		}

		sync()
		mq.addEventListener('change', sync)
		return () => {
			mq.removeEventListener('change', sync)
			delete root.dataset[ATTR]
		}
	}, [])
}
