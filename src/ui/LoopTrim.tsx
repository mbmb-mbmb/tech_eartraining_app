import { useEffect, useRef, useState } from 'react'
import styles from '../styles/loopTrim.module.css'

const MIN_LOOP = 0.05

type LoopTrimProps = {
	peaks: Float32Array | null
	fileName?: string | null
	duration: number
	start: number
	end: number
	disabled?: boolean
	onChange: (start: number, end: number) => void
}

type DragTarget = 'start' | 'end'

export function LoopTrim({
	peaks,
	fileName = null,
	duration,
	start,
	end,
	disabled = false,
	onChange,
}: LoopTrimProps) {
	const canvasRef = useRef<HTMLCanvasElement>(null)
	const faceRef = useRef<HTMLDivElement>(null)
	const startRef = useRef(start)
	const endRef = useRef(end)
	const durationRef = useRef(duration)
	const onChangeRef = useRef(onChange)
	const [dragging, setDragging] = useState<DragTarget | null>(null)
	const ready = Boolean(peaks && duration > 0) && !disabled

	startRef.current = start
	endRef.current = end
	durationRef.current = duration
	onChangeRef.current = onChange

	useEffect(() => {
		const canvas = canvasRef.current
		const face = faceRef.current
		if (!canvas || !face || !peaks || duration <= 0) return

		const draw = () => {
			const cssW = face.clientWidth
			const cssH = face.clientHeight
			if (cssW <= 0 || cssH <= 0) return

			const dpr = window.devicePixelRatio || 1
			canvas.width = Math.floor(cssW * dpr)
			canvas.height = Math.floor(cssH * dpr)
			canvas.style.width = `${cssW}px`
			canvas.style.height = `${cssH}px`

			const ctx = canvas.getContext('2d')
			if (!ctx) return
			ctx.setTransform(dpr, 0, 0, dpr, 0, 0)
			ctx.clearRect(0, 0, cssW, cssH)

			const mid = cssH / 2
			const bins = peaks.length
			const barW = cssW / bins
			const startX = (start / duration) * cssW
			const endX = (end / duration) * cssW

			ctx.fillStyle = 'rgba(0, 0, 0, 0.28)'
			ctx.fillRect(0, 0, startX, cssH)
			ctx.fillRect(endX, 0, cssW - endX, cssH)

			ctx.fillStyle = 'rgba(202, 226, 253, 0.16)'
			ctx.fillRect(startX, 0, Math.max(0, endX - startX), cssH)

			ctx.fillStyle = '#1d1d1d'
			for (let i = 0; i < bins; i++) {
				const amp = peaks[i] ?? 0
				const h = Math.max(1, amp * (cssH * 0.78))
				const x = i * barW
				ctx.fillRect(x, mid - h / 2, Math.max(1, barW * 0.85), h)
			}
		}

		draw()
		const ro = new ResizeObserver(draw)
		ro.observe(face)
		return () => ro.disconnect()
	}, [peaks, duration, start, end])

	useEffect(() => {
		if (!dragging || !ready) return

		function onMove(e: PointerEvent) {
			const face = faceRef.current
			const dur = durationRef.current
			if (!face || dur <= 0) return
			const rect = face.getBoundingClientRect()
			const ratio = clamp((e.clientX - rect.left) / rect.width, 0, 1)
			const t = ratio * dur
			const curStart = startRef.current
			const curEnd = endRef.current

			if (dragging === 'start') {
				onChangeRef.current(Math.min(t, curEnd - MIN_LOOP), curEnd)
			} else {
				onChangeRef.current(curStart, Math.max(t, curStart + MIN_LOOP))
			}
		}

		function onUp() {
			setDragging(null)
		}

		window.addEventListener('pointermove', onMove)
		window.addEventListener('pointerup', onUp)
		window.addEventListener('pointercancel', onUp)
		return () => {
			window.removeEventListener('pointermove', onMove)
			window.removeEventListener('pointerup', onUp)
			window.removeEventListener('pointercancel', onUp)
		}
	}, [dragging, ready])

	const startPct = duration > 0 ? (start / duration) * 100 : 0
	const endPct = duration > 0 ? (end / duration) * 100 : 100

	return (
		<div className={styles.shell}>
			<div
				ref={faceRef}
				className={styles.face}
				data-disabled={!ready}
			>
				{peaks && duration > 0 ? (
					<>
						<canvas ref={canvasRef} className={styles.canvas} />
						{fileName ? (
							<div className={styles.fileName} title={fileName}>
								{fileName}
							</div>
						) : null}
						<button
							type="button"
							className={styles.handle}
							style={{ left: `${startPct}%` }}
							aria-label="Loop start"
							disabled={!ready}
							onPointerDown={(e) => {
								e.preventDefault()
								setDragging('start')
							}}
						/>
						<button
							type="button"
							className={styles.handle}
							style={{ left: `${endPct}%` }}
							aria-label="Loop end"
							disabled={!ready}
							onPointerDown={(e) => {
								e.preventDefault()
								setDragging('end')
							}}
						/>
					</>
				) : (
					<div className={styles.empty}>Upload audio</div>
				)}
			</div>
		</div>
	)
}

function clamp(n: number, min: number, max: number): number {
	return Math.min(max, Math.max(min, n))
}
