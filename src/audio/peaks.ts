/** Downsample channel 0 to peak magnitudes for a lightweight waveform draw. */
export function buildPeaks(buffer: AudioBuffer, bins: number): Float32Array {
	const count = Math.max(1, Math.floor(bins))
	const data = buffer.getChannelData(0)
	const peaks = new Float32Array(count)
	const block = Math.max(1, Math.floor(data.length / count))

	for (let i = 0; i < count; i++) {
		const start = i * block
		const end = Math.min(data.length, start + block)
		let max = 0
		for (let j = start; j < end; j++) {
			const v = Math.abs(data[j] ?? 0)
			if (v > max) max = v
		}
		peaks[i] = max
	}

	return peaks
}
