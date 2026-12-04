export const AUDIO_ACCEPT =
	'.wav,.aif,.aiff,.mp3,.flac,audio/wav,audio/x-wav,audio/wave,audio/aiff,audio/x-aiff,audio/mpeg,audio/mp3,audio/flac,audio/x-flac'

export const MAX_AUDIO_BYTES = 250 * 1024 * 1024
export const DECODE_TIMEOUT_MS = 30_000
export const FORMAT_HINT = 'WAV, AIFF, MP3, or FLAC'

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

export function withTimeout<T>(
	promise: Promise<T>,
	ms: number,
	message: string,
): Promise<T> {
	return new Promise((resolve, reject) => {
		const timer = window.setTimeout(() => {
			reject(new Error(message))
		}, ms)
		promise.then(
			(value) => {
				window.clearTimeout(timer)
				resolve(value)
			},
			(err: unknown) => {
				window.clearTimeout(timer)
				reject(err)
			},
		)
	})
}
