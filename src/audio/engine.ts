import { engineSettings } from './processSettings'
import type { ProcessDef } from './types'

export async function loadAudioFile(
	file: File,
	ctx: AudioContext,
): Promise<AudioBuffer> {
	const data = await file.arrayBuffer()
	return ctx.decodeAudioData(data.slice(0))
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

	get hasBuffer(): boolean {
		return this.buffer !== null
	}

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

	async loadFile(file: File): Promise<void> {
		const ctx = await this.ensureContext()
		this.stop()
		this.buffer = await loadAudioFile(file, ctx)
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

	async play(): Promise<void> {
		if (!this.buffer) {
			throw new Error('AudioEngine.play: no buffer loaded')
		}

		const ctx = await this.ensureContext()
		this.stop()

		const source = ctx.createBufferSource()
		source.buffer = this.buffer
		source.loop = this.loop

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

		source.start(0)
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
