import { ControlShell } from './ControlShell'

type GameChromeProps = {
	onOpenSetup: () => void
	onOpenSettings: () => void
}

export function GameChrome({ onOpenSetup, onOpenSettings }: GameChromeProps) {
	return (
		<div className="control-row">
			<ControlShell>
				<button type="button" aria-label="Open setup" onClick={onOpenSetup}>
					Menu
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
		</div>
	)
}
