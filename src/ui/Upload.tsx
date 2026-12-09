import { useRef, useState, type DragEvent } from 'react'
import { AUDIO_ACCEPT } from '../audio/upload'
import { ShellButton } from './ShellButton'
import styles from '../styles/upload.module.css'

type UploadProps = {
	disabled?: boolean
	onFile: (file: File) => void
}

export function Upload({ disabled = false, onFile }: UploadProps) {
	const inputRef = useRef<HTMLInputElement>(null)
	const dragDepth = useRef(0)
	const [dragging, setDragging] = useState(false)

	function resetDrag() {
		dragDepth.current = 0
		setDragging(false)
	}

	function onDragEnter(e: DragEvent) {
		e.preventDefault()
		e.stopPropagation()
		if (disabled) return
		dragDepth.current += 1
		setDragging(true)
	}

	function onDragOver(e: DragEvent) {
		e.preventDefault()
		e.stopPropagation()
		if (!disabled) e.dataTransfer.dropEffect = 'copy'
	}

	function onDragLeave(e: DragEvent) {
		e.preventDefault()
		e.stopPropagation()
		dragDepth.current = Math.max(0, dragDepth.current - 1)
		if (dragDepth.current === 0) setDragging(false)
	}

	function onDrop(e: DragEvent) {
		e.preventDefault()
		e.stopPropagation()
		resetDrag()
		if (disabled) return
		const file = e.dataTransfer.files?.[0]
		if (file) onFile(file)
	}

	const zoneClass = dragging
		? `${styles.dropzone} ${styles.dragging}`
		: styles.dropzone

	return (
		<div
			className={zoneClass}
			onDragEnter={onDragEnter}
			onDragOver={onDragOver}
			onDragLeave={onDragLeave}
			onDrop={onDrop}
		>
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
				{dragging ? 'Drop audio' : 'Upload audio'}
			</ShellButton>
		</div>
	)
}
