import { ControlShell } from './ControlShell'
import styles from '../styles/app.module.css'

type GameChromeProps = {
	onOpenSetup: () => void
}

export function GameChrome({ onOpenSetup }: GameChromeProps) {
	return (
		<header className={styles.header}>
			<ControlShell>
				<button type="button" aria-label="Open setup" onClick={onOpenSetup}>
					Setup
				</button>
			</ControlShell>
		</header>
	)
}
