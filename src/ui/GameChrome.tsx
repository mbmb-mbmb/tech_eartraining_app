import { ShellButton } from './ShellButton'
import styles from '../styles/app.module.css'

type GameChromeProps = {
	onOpenSetup: () => void
}

export function GameChrome({ onOpenSetup }: GameChromeProps) {
	return (
		<header className={styles.header}>
			<ShellButton aria-label="Open setup" onClick={onOpenSetup}>
				Setup
			</ShellButton>
		</header>
	)
}
