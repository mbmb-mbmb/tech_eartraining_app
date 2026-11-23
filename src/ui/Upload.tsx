type UploadProps = {
	disabled?: boolean
	onFile: (file: File) => void
}

export function Upload({ disabled = false, onFile }: UploadProps) {
	return (
		<label>
			Upload audio
			<input
				type="file"
				accept="audio/*"
				disabled={disabled}
				onChange={(e) => {
					const file = e.target.files?.[0]
					if (file) onFile(file)
					e.target.value = ''
				}}
			/>
		</label>
	)
}
