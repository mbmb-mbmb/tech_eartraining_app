import { useEffect, useRef, useState } from 'react'
import { AudioEngine } from './audio/engine'
import { buildPeaks } from './audio/peaks'
import { getProcess } from './audio/processes'
import { getEqQ, setEqQ } from './audio/processSettings'
import type { ProcessId } from './audio/types'
import {
	validateAudioFile,
	type LoadProgress as LoadProgressState,
} from './audio/upload'
import { Category, type CategoryFlags } from './game/categories'
import {
	choicesFromCategories,
	createSession,
	DEFAULT_EXERCISES,
	nextExercise,
	registerGuess,
	type ExerciseCount,
	type Session,
} from './game/session'
import { ChoiceList, type ChoiceFlash } from './ui/ChoiceList'
import { GameChrome } from './ui/GameChrome'
import { Player } from './ui/Player'
import {
	ProgressLeds,
	type LedResult,
} from './ui/ProgressLeds'
import { SetupModal } from './ui/SetupModal'
import { useShortLandscapeAttr } from './ui/useShortLandscape'
import styles from './styles/app.module.css'

type ItemPhase = 'listen' | 'reveal' | 'finished'

const PEAK_BINS = 600
const FLASH_MS = 900

export default function App() {
	const engineRef = useRef<AudioEngine | null>(null)
	const flashTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null)
	const [flags, setFlags] = useState<CategoryFlags>(Category.EQ_BOOSTS)
	const [bypass, setBypass] = useState(true)
	const [playing, setPlaying] = useState(false)
	const [fileName, setFileName] = useState<string | null>(null)
	const [loadProgress, setLoadProgress] = useState<LoadProgressState | null>(
		null,
	)
	const loading = loadProgress !== null
	const [audioReady, setAudioReady] = useState(false)
	const [error, setError] = useState<string | null>(null)
	const [session, setSession] = useState<Session | null>(null)
	const [phase, setPhase] = useState<ItemPhase>('listen')
	const [results, setResults] = useState<LedResult[]>([])
	const [flashes, setFlashes] = useState<
		Partial<Record<ProcessId, ChoiceFlash>>
	>({})
	const [peaks, setPeaks] = useState<Float32Array | null>(null)
	const [duration, setDuration] = useState(0)
	const [loopStart, setLoopStart] = useState(0)
	const [loopEnd, setLoopEnd] = useState(0)
	const [setupOpen, setSetupOpen] = useState(true)
	const [eqQ, setEqQState] = useState(getEqQ)
	const [exerciseCount, setExerciseCount] =
		useState<ExerciseCount>(DEFAULT_EXERCISES)

	useShortLandscapeAttr()

	useEffect(() => {
		return () => {
			if (flashTimerRef.current) clearTimeout(flashTimerRef.current)
		}
	}, [])

	function engine(): AudioEngine {
		if (!engineRef.current) engineRef.current = new AudioEngine()
		return engineRef.current
	}

	function clearFlashTimer() {
		if (flashTimerRef.current) {
			clearTimeout(flashTimerRef.current)
			flashTimerRef.current = null
		}
	}

	function applyCurrentProcess(s: Session) {
		const id = s.exercises[s.currentIndex]
		const def = id ? getProcess(id) : undefined
		if (!def) {
			throw new Error(`No process definition for ${id}`)
		}
		engine().setProcess(def)
		engine().setBypass(true)
		setBypass(true)
	}

	function startRound(
		nextFlags: CategoryFlags = flags,
		count: ExerciseCount = exerciseCount,
	) {
		try {
			clearFlashTimer()
			setFlashes({})
			setError(null)
			setPhase('listen')
			const s = createSession(nextFlags, count)
			setSession(s)
			setResults(Array.from({ length: s.exercises.length }, () => null))
			applyCurrentProcess(s)
		} catch (e) {
			setError(e instanceof Error ? e.message : 'Could not start round')
		}
	}

	function onFlagsChange(next: CategoryFlags) {
		setFlags(next)
		if (next !== 0) startRound(next)
	}

	function onExerciseCountChange(count: ExerciseCount) {
		setExerciseCount(count)
		if (flags !== 0) startRound(flags, count)
	}

	function onEqQChange(q: number) {
		const next = setEqQ(q)
		setEqQState(next)
		if (!session) return
		const id = session.exercises[session.currentIndex]
		const def = id ? getProcess(id) : undefined
		if (def) engine().setProcess(def)
	}

	async function onFile(file: File) {
		setLoadProgress({ phase: 'reading', ratio: 0 })
		setAudioReady(false)
		setError(null)
		setPeaks(null)
		engine().stop()
		setPlaying(false)
		try {
			validateAudioFile(file)
			const eng = engine()
			await eng.loadFile(file, setLoadProgress)
			const region = eng.loopRegion
			const buffer = eng.audioBuffer
			setFileName(file.name)
			setDuration(eng.duration)
			setLoopStart(region.start)
			setLoopEnd(region.end)
			setPeaks(buffer ? buildPeaks(buffer, PEAK_BINS) : null)
			setAudioReady(true)
			if (!session && flags !== 0) startRound(flags)
		} catch (e) {
			setFileName(null)
			setAudioReady(false)
			setPeaks(null)
			setDuration(0)
			setLoopStart(0)
			setLoopEnd(0)
			setError(e instanceof Error ? e.message : 'Failed to load audio')
		} finally {
			setLoadProgress(null)
		}
	}

	function onLoopChange(start: number, end: number) {
		engine().setLoopRegion(start, end)
		const region = engine().loopRegion
		setLoopStart(region.start)
		setLoopEnd(region.end)
	}

	async function onTogglePlay() {
		if (!audioReady || loading) return
		try {
			setError(null)
			if (playing) {
				await engine().pause()
				setPlaying(false)
				return
			}
			if (!session && flags !== 0) startRound(flags)
			await engine().play()
			setPlaying(true)
		} catch (e) {
			setPlaying(false)
			setError(e instanceof Error ? e.message : 'Play failed')
		}
	}

	function onReset() {
		engine().stop()
		setPlaying(false)
		startRound()
	}

	function onSetBypass(next: boolean) {
		if (!audioReady) return
		engine().setBypass(next)
		setBypass(next)
	}

	function onStartGame() {
		if (!audioReady || loading || flags === 0) return
		if (!session) startRound(flags)
		setSetupOpen(false)
	}

	function onGuess(id: ProcessId) {
		if (!session || phase !== 'listen') return
		const result = registerGuess(session, id)
		const index = session.currentIndex

		setResults((prev) => {
			const next = prev.slice()
			next[index] = result.correct
			return next
		})

		const nextFlashes: Partial<Record<ProcessId, ChoiceFlash>> = {
			[result.answer]: 'correct',
		}
		if (!result.correct) nextFlashes[id] = 'wrong'
		setFlashes(nextFlashes)
		setPhase('reveal')

		clearFlashTimer()
		flashTimerRef.current = setTimeout(() => {
			flashTimerRef.current = null
			setFlashes({})

			const advanced = nextExercise(result.session)
			if (!advanced) {
				setSession(result.session)
				setPhase('finished')
				engine().setBypass(true)
				setBypass(true)
				return
			}

			setPhase('listen')
			setSession(advanced)
			applyCurrentProcess(advanced)
		}, FLASH_MS)
	}

	const canPlay = audioReady && !loading
	const canGuess =
		canPlay && session !== null && phase === 'listen' && flags !== 0
	const guessChoices = session ? choicesFromCategories(flags) : []

	return (
		<div className={styles.root}>
			<GameChrome onOpenSetup={() => setSetupOpen(true)} />
			<main className={styles.main}>
				<section className={`${styles.panel} ${styles.controls}`}>
					<Player
						playing={playing}
						bypass={bypass}
						canPlay={canPlay}
						onTogglePlay={onTogglePlay}
						onSetBypass={onSetBypass}
						onReset={onReset}
					/>
				</section>
				{session ? (
					<section
						className={`${styles.panel} ${styles.panelCenter} ${styles.progress}`}
					>
						<ProgressLeds
							total={session.exercises.length}
							currentIndex={session.currentIndex}
							results={results}
							active={phase === 'listen'}
						/>
					</section>
				) : null}
				<section className={`${styles.panel} ${styles.choices}`}>
					<ChoiceList
						choices={guessChoices}
						disabled={!canGuess}
						flashes={flashes}
						onGuess={onGuess}
					/>
				</section>
			</main>
			<SetupModal
				open={setupOpen}
				flags={flags}
				loading={loading}
				loadProgress={loadProgress}
				audioReady={audioReady}
				fileName={fileName}
				error={error}
				peaks={peaks}
				duration={duration}
				loopStart={loopStart}
				loopEnd={loopEnd}
				eqQ={eqQ}
				exerciseCount={exerciseCount}
				onFile={onFile}
				onFlagsChange={onFlagsChange}
				onLoopChange={onLoopChange}
				onEqQChange={onEqQChange}
				onExerciseCountChange={onExerciseCountChange}
				onStart={onStartGame}
			/>
		</div>
	)
}
