import { useRef, useState } from 'react'
import { AudioEngine } from './audio/engine'
import { getProcess } from './audio/processes'
import type { ProcessId } from './audio/types'
import { Category, type CategoryFlags } from './game/categories'
import {
	choicesFromCategories,
	createSession,
	nextExercise,
	registerGuess,
	type Session,
} from './game/session'
import { CategoryPicker } from './ui/CategoryPicker'
import { ChoiceList } from './ui/ChoiceList'
import { ControlShell } from './ui/ControlShell'
import { LoopTrim } from './ui/LoopTrim'
import { Player } from './ui/Player'
import { Upload } from './ui/Upload'
import styles from './styles/app.module.css'

type ItemPhase = 'listen' | 'finished'

export default function App() {
	const engineRef = useRef<AudioEngine | null>(null)
	const [flags, setFlags] = useState<CategoryFlags>(Category.EQ_BOOSTS)
	const [bypass, setBypass] = useState(true)
	const [playing, setPlaying] = useState(false)
	const [fileName, setFileName] = useState<string | null>(null)
	const [loading, setLoading] = useState(false)
	const [audioReady, setAudioReady] = useState(false)
	const [error, setError] = useState<string | null>(null)
	const [session, setSession] = useState<Session | null>(null)
	const [phase, setPhase] = useState<ItemPhase>('listen')
	const [feedback, setFeedback] = useState<string | null>(null)
	const [duration, setDuration] = useState(0)
	const [loopStart, setLoopStart] = useState(0)
	const [loopEnd, setLoopEnd] = useState(0)

	function engine(): AudioEngine {
		if (!engineRef.current) engineRef.current = new AudioEngine()
		return engineRef.current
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

	function startRound(nextFlags: CategoryFlags = flags) {
		try {
			setError(null)
			setFeedback(null)
			setPhase('listen')
			const s = createSession(nextFlags)
			setSession(s)
			applyCurrentProcess(s)
		} catch (e) {
			setError(e instanceof Error ? e.message : 'Could not start round')
		}
	}

	function onFlagsChange(next: CategoryFlags) {
		setFlags(next)
		if (next !== 0) startRound(next)
	}

	async function onFile(file: File) {
		setLoading(true)
		setAudioReady(false)
		setError(null)
		engine().stop()
		setPlaying(false)
		try {
			const eng = engine()
			await eng.loadFile(file)
			const region = eng.loopRegion
			setFileName(file.name)
			setDuration(eng.duration)
			setLoopStart(region.start)
			setLoopEnd(region.end)
			setAudioReady(true)
			if (!session && flags !== 0) startRound(flags)
		} catch (e) {
			setFileName(null)
			setAudioReady(false)
			setDuration(0)
			setLoopStart(0)
			setLoopEnd(0)
			setError(e instanceof Error ? e.message : 'Failed to load audio')
		} finally {
			setLoading(false)
		}
	}

	function onLoopChange(start: number, end: number) {
		engine().setLoopRegion(start, end)
		const region = engine().loopRegion
		setLoopStart(region.start)
		setLoopEnd(region.end)
	}

	async function onPlay() {
		if (!audioReady || loading) return
		try {
			setError(null)
			if (!session && flags !== 0) startRound(flags)
			await engine().play()
			setPlaying(true)
		} catch (e) {
			setPlaying(false)
			setError(e instanceof Error ? e.message : 'Play failed')
		}
	}

	function onStop() {
		engine().stop()
		setPlaying(false)
	}

	function onSetBypass(next: boolean) {
		if (!audioReady) return
		engine().setBypass(next)
		setBypass(next)
	}

	function onGuess(id: ProcessId) {
		if (!session || phase !== 'listen') return
		const result = registerGuess(session, id)
		const line = result.correct
			? `Correct — ${result.answer}`
			: `Wrong — it was ${result.answer}`

		const advanced = nextExercise(result.session)
		if (!advanced) {
			setSession(result.session)
			setPhase('finished')
			setFeedback(
				`${line}. Session done — score ${result.session.score}/${result.session.exercises.length}`,
			)
			engine().setBypass(true)
			setBypass(true)
			return
		}

		setFeedback(line)
		setPhase('listen')
		setSession(advanced)
		applyCurrentProcess(advanced)
	}

	const canPlay = audioReady && !loading
	const canGuess =
		canPlay && session !== null && phase === 'listen' && flags !== 0
	const guessChoices = session ? choicesFromCategories(flags) : []

	return (
		<div className={styles.root}>
			<h1 className={styles.title}>TST — Technical Ear Training</h1>
			<main className={styles.main}>
				<section className={styles.panel}>
					<Upload disabled={loading} onFile={onFile} />
					{loading ? <p>Decoding audio…</p> : null}
					{!loading && fileName ? <p>Loaded: {fileName}</p> : null}
					{error ? <p>{error}</p> : null}
				</section>
				<section className={styles.panel}>
					<CategoryPicker flags={flags} onChange={onFlagsChange} />
					<ControlShell>
						<button type="button" onClick={() => startRound()}>
							New round
						</button>
					</ControlShell>
					{session ? (
						<p className={styles.score}>
							Item {session.currentIndex + 1}/
							{session.exercises.length} · score {session.score}
						</p>
					) : null}
				</section>
				<section className={styles.panel}>
					<Player
						playing={playing}
						bypass={bypass}
						canPlay={canPlay}
						onPlay={onPlay}
						onStop={onStop}
						onSetBypass={onSetBypass}
					/>
					<LoopTrim
						duration={duration}
						start={loopStart}
						end={loopEnd}
						disabled={!audioReady || loading}
						onChange={onLoopChange}
					/>
					<p>
						{!audioReady
							? 'Upload a file to enable playback'
							: bypass
								? 'Dry — switch to wet, then guess'
								: 'Wet (processed) — compare, then guess'}
					</p>
				</section>
				<section className={styles.panel}>
					<ChoiceList
						choices={guessChoices}
						disabled={!canGuess}
						onGuess={onGuess}
					/>
					{feedback ? <p>{feedback}</p> : null}
					{phase === 'finished' ? (
						<ControlShell>
							<button type="button" onClick={() => startRound()}>
								Play again
							</button>
						</ControlShell>
					) : null}
				</section>
			</main>
		</div>
	)
}
