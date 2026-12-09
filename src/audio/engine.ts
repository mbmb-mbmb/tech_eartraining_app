import { clamp } from '../util/math'
import { engineSettings } from './processSettings'
import type { ProcessDef } from './types'
import {
	FORMAT_HINT,
	readFileWithProgress,
	type LoadProgress,
} from './upload'

export async function loadAudioFile(
	file: File,
	ctx: AudioContext,
	onProgress?: (progress: LoadProgress) => void,
): Promise<AudioBuffer> {
	onProgress?.({ phase: 'reading', ratio: 0 })
	const data = await readFileWithProgress(file, (ratio) => {
		onProgress?.({ phase: 'reading', ratio })
	})

	onProgress?.({ phase: 'decoding', ratio: null })
	// Let the loading UI paint before native decode starts.
	await new Promise<void>((resolve) => {
		requestAnimationFrame(() => resolve())
	})

	try {
		return await ctx.decodeAudioData(data.slice(0))
	} catch {
		throw new Error(`Could not decode this file. Use ${FORMAT_HINT}.`)
	}
}

/**
 * Playback engine: decode upload, loop play, A/B dry/wet via gain crossfade.
 * Process chain can hot-swap while the source keeps looping.
 */
export class AudioEngine {
	private ctx: AudioContext | null = null
	private buffer: AudioBuffer | null = null
	private source: AudioBufferSourceNode | null = null
	private dryGain: GainNode | null = null
	private wetGain: GainNode | null = null
	/** Stable tap from source into the rebuildable wet chain. */
	private wetEntry: GainNode | null = null
	private process: ProcessDef | null = null
	private bypass = true
	private loop = true
	private loopStart = 0
	private loopEnd = 0

	get hasBuffer(): boolean {
		return this.buffer !== null
	}

	get audioBuffer(): AudioBuffer | null {
		return this.buffer
	}

	get duration(): number {
		return this.buffer?.duration ?? 0
	}

	get loopRegion(): { start: number; end: number } {
		return { start: this.loopStart, end: this.loopEnd }
	}

	/** True while a source node exists (playing or paused). */
	get isPlaying(): boolean {
		return this.source !== null
	}

	get isBypass(): boolean {
		return this.bypass
	}

	get currentProcess(): ProcessDef | null {
		return this.process
	}

	private async ensureContext(): Promise<AudioContext> {
		if (!this.ctx) {
			this.ctx = new AudioContext()
		}
		if (this.ctx.state === 'suspended') {
			await this.ctx.resume()
		}
		return this.ctx
	}

	async loadFile(
		file: File,
		onProgress?: (progress: LoadProgress) => void,
	): Promise<void> {
		const ctx = await this.ensureContext()
		this.stop()
		this.buffer = await loadAudioFile(file, ctx, onProgress)
		this.loopStart = 0
		this.loopEnd = this.buffer.duration
	}

	setProcess(process: ProcessDef | null): void {
		this.process = process
		if (this.isPlaying) this.rebuildWetChain()
	}

	setBypass(bypass: boolean): void {
		this.bypass = bypass
		this.applyBypassGains(false)
	}

	setLoop(loop: boolean): void {
		this.loop = loop
		if (this.source) this.source.loop = loop
	}

	/** Loop region in seconds; clamps to buffer and restarts if playing. */
	setLoopRegion(start: number, end: number): void {
		const dur = this.duration
		if (!dur) return

		const s = clamp(start, 0, dur)
		let e = clamp(end, 0, dur)
		if (e <= s) e = Math.min(dur, s + 0.01)

		this.loopStart = s
		this.loopEnd = e

		if (this.source) {
			const wasPaused = this.ctx?.state === 'suspended'
			void this.play(true).then(() => {
				if (wasPaused) return this.pause()
			})
		}
	}

	/**
	 * Start playback, or resume if paused.
	 * Pass restart=true to force a fresh source (e.g. loop region change).
	 */
	async play(restart = false): Promise<void> {
		if (!this.buffer) {
			throw new Error('AudioEngine.play: no buffer loaded')
		}

		if (this.source && !restart) {
			await this.ensureContext()
			return
		}

		const ctx = await this.ensureContext()
		this.stop()

		const source = ctx.createBufferSource()
		source.buffer = this.buffer
		source.loop = this.loop
		source.loopStart = this.loopStart
		source.loopEnd = this.loopEnd

		const dryGain = ctx.createGain()
		const wetGain = ctx.createGain()
		const wetEntry = ctx.createGain()
		dryGain.connect(ctx.destination)
		wetGain.connect(ctx.destination)

		source.connect(dryGain)
		source.connect(wetEntry)

		this.source = source
		this.dryGain = dryGain
		this.wetGain = wetGain
		this.wetEntry = wetEntry
		this.rebuildWetChain()

		source.onended = () => {
			if (this.source === source) {
				this.source = null
				this.dryGain = null
				this.wetGain = null
				this.wetEntry = null
			}
		}

		source.start(0, this.loopStart)
	}

	/** Pause without tearing down the graph (AudioContext.suspend). */
	async pause(): Promise<void> {
		if (!this.ctx || !this.source) return
		if (this.ctx.state === 'running') {
			await this.ctx.suspend()
		}
	}

	stop(): void {
		if (this.source) {
			try {
				this.source.onended = null
				this.source.stop()
			} catch {
				/* already stopped */
			}
			this.source.disconnect()
			this.source = null
		}
		this.wetEntry?.disconnect()
		this.dryGain?.disconnect()
		this.wetGain?.disconnect()
		this.dryGain = null
		this.wetGain = null
		this.wetEntry = null
	}

	/** Swap wet processing without restarting the looping source. */
	private rebuildWetChain(): void {
		if (!this.ctx || !this.wetEntry || !this.wetGain) return

		this.wetEntry.disconnect()
		this.wetGain.disconnect()
		this.wetGain.connect(this.ctx.destination)

		if (this.process) {
			const wetOut = this.process.apply(this.ctx, this.wetEntry)
			wetOut.connect(this.wetGain)
		} else {
			this.wetEntry.connect(this.wetGain)
		}
		this.applyBypassGains(true)
	}

	/** @param immediate skip crossfade (graph setup / process swap) */
	private applyBypassGains(immediate = false): void {
		if (!this.ctx || !this.dryGain || !this.wetGain) return

		const dry = this.bypass ? 1 : 0
		const wet = this.bypass ? 0 : 1

		if (immediate) {
			this.dryGain.gain.cancelScheduledValues(this.ctx.currentTime)
			this.wetGain.gain.cancelScheduledValues(this.ctx.currentTime)
			this.dryGain.gain.value = dry
			this.wetGain.gain.value = wet
			return
		}

		const now = this.ctx.currentTime
		const t = Math.max(0.001, engineSettings.crossfadeMs / 1000)

		this.dryGain.gain.cancelScheduledValues(now)
		this.wetGain.gain.cancelScheduledValues(now)
		this.dryGain.gain.setValueAtTime(this.dryGain.gain.value, now)
		this.wetGain.gain.setValueAtTime(this.wetGain.gain.value, now)
		this.dryGain.gain.linearRampToValueAtTime(dry, now + t)
		this.wetGain.gain.linearRampToValueAtTime(wet, now + t)
	}
}
