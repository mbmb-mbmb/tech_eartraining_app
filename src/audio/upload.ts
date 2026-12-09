export const AUDIO_ACCEPT = 'audio/*,.wav,.aif,.aiff,.mp3,.flac'

export const MAX_AUDIO_BYTES = 250 * 1024 * 1024
export const FORMAT_HINT = 'WAV, AIFF, MP3, or FLAC'

export type LoadProgress = {
	phase: 'reading' | 'decoding'
	/** 0–1 while reading; null while decoding (indeterminate). */
	ratio: number | null
}

const ALLOWED_EXT = new Set(['wav', 'aif', 'aiff', 'mp3', 'flac'])

function fileExtension(name: string): string {
	const i = name.lastIndexOf('.')
	return i >= 0 ? name.slice(i + 1).toLowerCase() : ''
}

export function validateAudioFile(file: File): void {
	if (file.type.startsWith('video/')) {
		throw new Error(`Video files are not supported. Use ${FORMAT_HINT}.`)
	}
	if (file.size <= 0) {
		throw new Error('File is empty.')
	}
	if (file.size > MAX_AUDIO_BYTES) {
		const mb = Math.round(MAX_AUDIO_BYTES / (1024 * 1024))
		throw new Error(`File is too large (max ${mb} MB).`)
	}
	if (!ALLOWED_EXT.has(fileExtension(file.name))) {
		throw new Error(`Unsupported format. Use ${FORMAT_HINT}.`)
	}
}

export async function readFileWithProgress(
	file: File,
	onProgress: (ratio: number) => void,
): Promise<ArrayBuffer> {
	if (typeof file.stream !== 'function') {
		onProgress(0)
		const data = await file.arrayBuffer()
		onProgress(1)
		return data
	}

	const reader = file.stream().getReader()
	const chunks: Uint8Array[] = []
	let received = 0
	const total = file.size

	for (;;) {
		const { done, value } = await reader.read()
		if (done) break
		chunks.push(value)
		received += value.byteLength
		if (total > 0) onProgress(Math.min(1, received / total))
	}

	onProgress(1)
	const merged = new Uint8Array(received)
	let offset = 0
	for (const chunk of chunks) {
		merged.set(chunk, offset)
		offset += chunk.byteLength
	}
	return merged.buffer
}
