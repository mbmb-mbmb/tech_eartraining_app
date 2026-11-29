import { ControlShell } from './ControlShell'
import { Modal } from './Modal'

type SettingsModalProps = {
	open: boolean
	onClose: () => void
}

export function SettingsModal({ open, onClose }: SettingsModalProps) {
	return (
		<Modal open={open} title="Settings">
			<p>Settings are coming soon.</p>
			<ControlShell>
				<button type="button" onClick={onClose}>
					Close
				</button>
			</ControlShell>
		</Modal>
	)
}
