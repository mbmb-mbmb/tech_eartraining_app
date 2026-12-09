import { useRef } from 'react'
import { AUDIO_ACCEPT } from '../audio/upload'
import { ShellButton } from './ShellButton'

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
				accept={AUDIO_ACCEPT}
				disabled={disabled}
				hidden
				onChange={(e) => {
					const file = e.target.files?.[0]
					if (file) onFile(file)
					e.target.value = ''
				}}
			/>
			<ShellButton
				disabled={disabled}
				onClick={() => inputRef.current?.click()}
			>
				Upload audio
			</ShellButton>
		</>
	)
}
