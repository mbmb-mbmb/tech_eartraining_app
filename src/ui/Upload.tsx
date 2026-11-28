import { useRef } from 'react'
import { ControlShell } from './ControlShell'

type UploadProps = {
	disabled?: boolean
	onFile: (file: File) => void
}

export function Upload({ disabled = false, onFile }: UploadProps) {
	const inputRef = useRef<HTMLInputElement>(null)

	return (
		<>
			<input
				ref={inputRef}
				type="file"
				accept="audio/*"
				disabled={disabled}
				hidden
				onChange={(e) => {
					const file = e.target.files?.[0]
					if (file) onFile(file)
					e.target.value = ''
				}}
			/>
			<ControlShell>
				<button
					type="button"
					disabled={disabled}
					onClick={() => inputRef.current?.click()}
				>
					Upload audio
				</button>
			</ControlShell>
		</>
	)
}
