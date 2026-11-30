import { ControlShell } from './ControlShell'
import styles from '../styles/app.module.css'

type GameChromeProps = {
	onOpenSetup: () => void
	onOpenSettings: () => void
}

export function GameChrome({ onOpenSetup, onOpenSettings }: GameChromeProps) {
	return (
		<header className={styles.header}>
			<ControlShell>
				<button type="button" aria-label="Open setup" onClick={onOpenSetup}>
					Setup
				</button>
			</ControlShell>
			<ControlShell>
				<button
					type="button"
					aria-label="Open settings"
					onClick={onOpenSettings}
				>
					Settings
				</button>
			</ControlShell>
		</header>
	)
}
