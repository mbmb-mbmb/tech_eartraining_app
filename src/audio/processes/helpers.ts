import { dbToLinear } from '../processSettings'

export function peakingEq(
	ctx: AudioContext,
	source: AudioNode,
	freq: number,
	gainDb: number,
	Q: number,
): BiquadFilterNode {
	const eq = ctx.createBiquadFilter()
	eq.type = 'peaking'
	eq.frequency.value = freq
	eq.gain.value = gainDb
	eq.Q.value = Q
	source.connect(eq)
	return eq
}

export function makeGain(
	ctx: AudioContext,
	source: AudioNode,
	gainDb: number,
): GainNode {
	const g = ctx.createGain()
	g.gain.value = dbToLinear(gainDb)
	source.connect(g)
	return g
}

export function stereoPan(
	ctx: AudioContext,
	source: AudioNode,
	pan: number,
): StereoPannerNode {
	const p = ctx.createStereoPanner()
	p.pan.value = pan
	source.connect(p)
	return p
}

/** Delay one channel by `ms`; other channel passes through. */
export function delayChannel(
	ctx: AudioContext,
	source: AudioNode,
	side: 'L' | 'R',
	ms: number,
): ChannelMergerNode {
	const splitter = ctx.createChannelSplitter(2)
	const merger = ctx.createChannelMerger(2)
	const delay = ctx.createDelay(1)
	delay.delayTime.value = ms / 1000

	source.connect(splitter)
	if (side === 'L') {
		splitter.connect(delay, 0)
		delay.connect(merger, 0, 0)
		splitter.connect(merger, 1, 1)
	} else {
		splitter.connect(merger, 0, 0)
		splitter.connect(delay, 1)
		delay.connect(merger, 0, 1)
	}
	return merger
}

/**
 * Ableton-style delay: linear Dry/Wet crossfade, no feedback, no filter.
 * At mix 0.5 → 0.5×dry + 0.5×delayed (not a parallel full-level add).
 */
export function dryWetDelay(
	ctx: AudioContext,
	source: AudioNode,
	ms: number,
	mix: number,
): GainNode {
	const delay = ctx.createDelay(1)
	delay.delayTime.value = ms / 1000
	const dry = ctx.createGain()
	dry.gain.value = 1 - mix
	const wet = ctx.createGain()
	wet.gain.value = mix
	const out = ctx.createGain()

	source.connect(dry)
	dry.connect(out)
	source.connect(delay)
	delay.connect(wet)
	wet.connect(out)
	return out
}

function midSideEncode(
	ctx: AudioContext,
	source: AudioNode,
): { mid: GainNode; side: GainNode } {
	const splitter = ctx.createChannelSplitter(2)
	source.connect(splitter)

	const mid = ctx.createGain()
	const side = ctx.createGain()
	const invR = ctx.createGain()
	invR.gain.value = -1

	// M = (L+R)/2, S = (L-R)/2
	const midScale = ctx.createGain()
	const sideScale = ctx.createGain()
	midScale.gain.value = 0.5
	sideScale.gain.value = 0.5

	splitter.connect(midScale, 0)
	splitter.connect(midScale, 1)
	midScale.connect(mid)

	splitter.connect(sideScale, 0)
	splitter.connect(invR, 1)
	invR.connect(sideScale)
	sideScale.connect(side)

	return { mid, side }
}

/** Side only: S = (L-R)/2 — skips unused mid path. */
function encodeSide(ctx: AudioContext, source: AudioNode): GainNode {
	const splitter = ctx.createChannelSplitter(2)
	source.connect(splitter)

	const side = ctx.createGain()
	const invR = ctx.createGain()
	invR.gain.value = -1
	const sideScale = ctx.createGain()
	sideScale.gain.value = 0.5

	splitter.connect(sideScale, 0)
	splitter.connect(invR, 1)
	invR.connect(sideScale)
	sideScale.connect(side)
	return side
}

function midSideDecode(
	ctx: AudioContext,
	mid: AudioNode,
	side: AudioNode,
): ChannelMergerNode {
	const merger = ctx.createChannelMerger(2)
	const l = ctx.createGain()
	const r = ctx.createGain()
	const sideForR = ctx.createGain()
	sideForR.gain.value = -1

	// L = M+S, R = M-S
	mid.connect(l)
	side.connect(l)
	mid.connect(r)
	side.connect(sideForR)
	sideForR.connect(r)

	l.connect(merger, 0, 0)
	r.connect(merger, 0, 1)
	return merger
}

export function toMono(ctx: AudioContext, source: AudioNode): ChannelMergerNode {
	const splitter = ctx.createChannelSplitter(2)
	const merger = ctx.createChannelMerger(2)
	const sum = ctx.createGain()
	sum.gain.value = 0.5

	source.connect(splitter)
	splitter.connect(sum, 0)
	splitter.connect(sum, 1)
	sum.connect(merger, 0, 0)
	sum.connect(merger, 0, 1)
	return merger
}

/** Side only, same on both speakers. */
export function sideSolo(ctx: AudioContext, source: AudioNode): ChannelMergerNode {
	const side = encodeSide(ctx, source)
	const merger = ctx.createChannelMerger(2)
	side.connect(merger, 0, 0)
	side.connect(merger, 0, 1)
	return merger
}

/** Side as stereo: L=S, R=-S. */
export function sideStereo(ctx: AudioContext, source: AudioNode): ChannelMergerNode {
	const side = encodeSide(ctx, source)
	const merger = ctx.createChannelMerger(2)
	const inv = ctx.createGain()
	inv.gain.value = -1
	side.connect(merger, 0, 0)
	side.connect(inv)
	inv.connect(merger, 0, 1)
	return merger
}

export function trimMid(
	ctx: AudioContext,
	source: AudioNode,
	db: number,
): ChannelMergerNode {
	const { mid, side } = midSideEncode(ctx, source)
	const trim = ctx.createGain()
	trim.gain.value = dbToLinear(db)
	mid.connect(trim)
	return midSideDecode(ctx, trim, side)
}

export function trimSide(
	ctx: AudioContext,
	source: AudioNode,
	db: number,
): ChannelMergerNode {
	const { mid, side } = midSideEncode(ctx, source)
	const trim = ctx.createGain()
	trim.gain.value = dbToLinear(db)
	side.connect(trim)
	return midSideDecode(ctx, mid, trim)
}

/** Output L=Mid, R=Side. */
export function rawMs(ctx: AudioContext, source: AudioNode): ChannelMergerNode {
	const { mid, side } = midSideEncode(ctx, source)
	const merger = ctx.createChannelMerger(2)
	mid.connect(merger, 0, 0)
	side.connect(merger, 0, 1)
	return merger
}

export function polarityFlipR(
	ctx: AudioContext,
	source: AudioNode,
): ChannelMergerNode {
	const splitter = ctx.createChannelSplitter(2)
	const merger = ctx.createChannelMerger(2)
	const inv = ctx.createGain()
	inv.gain.value = -1

	source.connect(splitter)
	splitter.connect(merger, 0, 0)
	splitter.connect(inv, 1)
	inv.connect(merger, 0, 1)
	return merger
}

export function lrSwap(ctx: AudioContext, source: AudioNode): ChannelMergerNode {
	const splitter = ctx.createChannelSplitter(2)
	const merger = ctx.createChannelMerger(2)
	source.connect(splitter)
	splitter.connect(merger, 0, 1)
	splitter.connect(merger, 1, 0)
	return merger
}
