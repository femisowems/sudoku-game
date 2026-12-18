import { useCallback, useEffect, useMemo, useRef, useState } from 'react'
import Board from './Board'
import Controls from './Controls'
import { generatePuzzle } from '../lib/generator'
import { clearCellNotes, removeDigitFromPeerNotes, toggleNote } from '../lib/notes'
import { randomSeed } from '../lib/rng'
import { formatTime, loadStats, saveStats, type Stats } from '../lib/stats'
import type { Board as BoardData, Difficulty, Notes, Puzzle } from '../lib/types'
import { DIFFICULTIES, emptyNotes, isDifficulty } from '../lib/types'

type Status = 'playing' | 'won' | 'lost'

interface Snapshot {
  board: BoardData
  notes: Notes
  mistakes: number
  hints: number
}

const MAX_MISTAKES = 3
const LABELS: Record<Difficulty, string> = {
  easy: 'Easy',
  medium: 'Medium',
  hard: 'Hard',
  expert: 'Expert',
}

function initialGame(): Puzzle {
  const params = new URLSearchParams(window.location.search)
  const difficulty = isDifficulty(params.get('difficulty'))
    ? (params.get('difficulty') as Difficulty)
    : 'easy'
  const seed = params.get('seed')?.trim() || randomSeed()
  return generatePuzzle(difficulty, seed)
}

function syncUrl(difficulty: Difficulty, seed: string) {
  const url = new URL(window.location.href)
  url.searchParams.set('seed', seed)
  url.searchParams.set('difficulty', difficulty)
  window.history.replaceState(null, '', url)
}

export default function SudokuGame() {
  const [game, setGame] = useState<Puzzle>(initialGame)
  const [board, setBoard] = useState<BoardData>(() => [...game.puzzle])
  const [notes, setNotes] = useState<Notes>(emptyNotes)
  const [selected, setSelected] = useState(() => {
    const first = game.puzzle.indexOf(0)
    return first === -1 ? 0 : first
  })
  const [mistakes, setMistakes] = useState(0)
  const [hints, setHints] = useState(0)
  const [seconds, setSeconds] = useState(0)
  const [paused, setPaused] = useState(false)
  const [status, setStatus] = useState<Status>('playing')
  const [notesMode, setNotesMode] = useState(false)
  const [past, setPast] = useState<Snapshot[]>([])
  const [future, setFuture] = useState<Snapshot[]>([])
  const [stats, setStats] = useState<Stats>(loadStats)
  const [copied, setCopied] = useState(false)
  const [helpOpen, setHelpOpen] = useState(false)
  const countedRef = useRef(false)
  const finishedRef = useRef(false)

  // Keep the address bar shareable from the first load.
  useEffect(() => {
    syncUrl(game.difficulty, game.seed)
    // Only on mount; newGame syncs afterwards.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])

  useEffect(() => {
    if (status !== 'playing' || paused) return
    const id = window.setInterval(() => setSeconds((s) => s + 1), 1000)
    return () => window.clearInterval(id)
  }, [status, paused])

  const remaining = useMemo(() => {
    const counts = new Array(10).fill(9)
    board.forEach((digit, i) => {
      if (digit !== 0 && digit === game.solution[i]) counts[digit]--
    })
    return counts
  }, [board, game.solution])

  const markPlayed = useCallback(() => {
    if (countedRef.current) return
    countedRef.current = true
    setStats((prev) => {
      const next = {
        ...prev,
        [game.difficulty]: {
          ...prev[game.difficulty],
          played: prev[game.difficulty].played + 1,
        },
      }
      saveStats(next)
      return next
    })
  }, [game.difficulty])

  const finishWin = useCallback(
    (finalSeconds: number) => {
      if (finishedRef.current) return
      finishedRef.current = true
      setStatus('won')
      setStats((prev) => {
        const current = prev[game.difficulty]
        const next = {
          ...prev,
          [game.difficulty]: {
            ...current,
            won: current.won + 1,
            bestTimeSeconds:
              current.bestTimeSeconds === null
                ? finalSeconds
                : Math.min(current.bestTimeSeconds, finalSeconds),
          },
        }
        saveStats(next)
        return next
      })
    },
    [game.difficulty],
  )

  const snapshot = useCallback(
    (): Snapshot => ({ board, notes, mistakes, hints }),
    [board, notes, mistakes, hints],
  )

  const pushHistory = useCallback(() => {
    setPast((p) => [...p.slice(-99), snapshot()])
    setFuture([])
  }, [snapshot])

  const startGame = useCallback((difficulty: Difficulty, seed: string) => {
    const next = generatePuzzle(difficulty, seed)
    setGame(next)
    setBoard([...next.puzzle])
    setNotes(emptyNotes())
    const first = next.puzzle.indexOf(0)
    setSelected(first === -1 ? 0 : first)
    setMistakes(0)
    setHints(0)
    setSeconds(0)
    setPaused(false)
    setStatus('playing')
    setNotesMode(false)
    setPast([])
    setFuture([])
    setCopied(false)
    countedRef.current = false
    finishedRef.current = false
    syncUrl(difficulty, seed)
  }, [])

  const restart = useCallback(() => {
    setBoard([...game.puzzle])
    setNotes(emptyNotes())
    const first = game.puzzle.indexOf(0)
    setSelected(first === -1 ? 0 : first)
    setMistakes(0)
    setHints(0)
    setSeconds(0)
    setPaused(false)
    setStatus('playing')
    setPast([])
    setFuture([])
    finishedRef.current = false
    // A restart of a game already counted as played is not counted twice.
  }, [game.puzzle])

  const placeDigit = useCallback(
    (digit: number) => {
      if (status !== 'playing' || paused) return
      if (game.puzzle[selected] !== 0) return

      if (notesMode) {
        if (board[selected] !== 0) return
        markPlayed()
        pushHistory()
        setNotes((n) => toggleNote(n, selected, digit))
        return
      }

      if (board[selected] === digit) return
      markPlayed()
      pushHistory()
      const nextBoard = [...board]
      nextBoard[selected] = digit
      setBoard(nextBoard)
      setNotes((n) => removeDigitFromPeerNotes(n, selected, digit))

      if (digit !== game.solution[selected]) {
        const nextMistakes = mistakes + 1
        setMistakes(nextMistakes)
        if (nextMistakes >= MAX_MISTAKES) setStatus('lost')
        return
      }
      if (nextBoard.every((value, i) => value === game.solution[i])) finishWin(seconds)
    },
    [board, finishWin, game, markPlayed, mistakes, notesMode, paused, pushHistory, seconds, selected, status],
  )

  const erase = useCallback(() => {
    if (status !== 'playing' || paused) return
    if (game.puzzle[selected] !== 0) return
    if (board[selected] === 0 && notes[selected].length === 0) return
    pushHistory()
    setBoard((b) => b.map((value, i) => (i === selected ? 0 : value)))
    setNotes((n) => clearCellNotes(n, selected))
  }, [board, game.puzzle, notes, paused, pushHistory, selected, status])

  const hint = useCallback(() => {
    if (status !== 'playing' || paused) return
    const target =
      game.puzzle[selected] === 0 && board[selected] !== game.solution[selected]
        ? selected
        : board.findIndex((value, i) => value !== game.solution[i])
    if (target === -1) return
    markPlayed()
    pushHistory()
    const digit = game.solution[target]
    const nextBoard = [...board]
    nextBoard[target] = digit
    setBoard(nextBoard)
    setNotes((n) => removeDigitFromPeerNotes(n, target, digit))
    setHints((h) => h + 1)
    setSelected(target)
    if (nextBoard.every((value, i) => value === game.solution[i])) finishWin(seconds)
  }, [board, finishWin, game, markPlayed, paused, pushHistory, seconds, selected, status])

  const undo = useCallback(() => {
    if (paused || past.length === 0) return
    const previous = past[past.length - 1]
    setFuture((f) => [snapshot(), ...f])
    setPast((p) => p.slice(0, -1))
    setBoard(previous.board)
    setNotes(previous.notes)
    setMistakes(previous.mistakes)
    setHints(previous.hints)
    if (status === 'lost') setStatus('playing')
  }, [past, paused, snapshot, status])

  const redo = useCallback(() => {
    if (paused || status !== 'playing' || future.length === 0) return
    const next = future[0]
    setPast((p) => [...p, snapshot()])
    setFuture((f) => f.slice(1))
    setBoard(next.board)
    setNotes(next.notes)
    setMistakes(next.mistakes)
    setHints(next.hints)
  }, [future, paused, snapshot, status])

  const moveSelection = useCallback(
    (dRow: number, dCol: number) => {
      const row = Math.min(8, Math.max(0, Math.floor(selected / 9) + dRow))
      const col = Math.min(8, Math.max(0, (selected % 9) + dCol))
      const next = row * 9 + col
      setSelected(next)
      document.querySelector<HTMLElement>(`[data-cell="${next}"]`)?.focus()
    },
    [selected],
  )

  useEffect(() => {
    const onKeyDown = (event: KeyboardEvent) => {
      const target = event.target as HTMLElement | null
      if (target && (target.tagName === 'INPUT' || target.tagName === 'TEXTAREA')) return

      if ((event.ctrlKey || event.metaKey) && event.key.toLowerCase() === 'z') {
        event.preventDefault()
        if (event.shiftKey) redo()
        else undo()
        return
      }
      if ((event.ctrlKey || event.metaKey) && event.key.toLowerCase() === 'y') {
        event.preventDefault()
        redo()
        return
      }
      if (event.ctrlKey || event.metaKey || event.altKey) return

      switch (event.key) {
        case 'ArrowUp':
          event.preventDefault()
          moveSelection(-1, 0)
          break
        case 'ArrowDown':
          event.preventDefault()
          moveSelection(1, 0)
          break
        case 'ArrowLeft':
          event.preventDefault()
          moveSelection(0, -1)
          break
        case 'ArrowRight':
          event.preventDefault()
          moveSelection(0, 1)
          break
        case 'Backspace':
        case 'Delete':
          event.preventDefault()
          erase()
          break
        case 'n':
        case 'N':
          setNotesMode((m) => !m)
          break
        case 'p':
        case 'P':
          if (status === 'playing') setPaused((p) => !p)
          break
        case 'h':
        case 'H':
          hint()
          break
        default:
          if (/^[1-9]$/.test(event.key)) placeDigit(Number(event.key))
      }
    }
    window.addEventListener('keydown', onKeyDown)
    return () => window.removeEventListener('keydown', onKeyDown)
  }, [erase, hint, moveSelection, placeDigit, redo, status, undo])

  const copySeedLink = useCallback(async () => {
    const url = new URL(window.location.href)
    url.searchParams.set('seed', game.seed)
    url.searchParams.set('difficulty', game.difficulty)
    try {
      await navigator.clipboard.writeText(url.toString())
      setCopied(true)
      window.setTimeout(() => setCopied(false), 2000)
    } catch {
      window.prompt('Copy this seed link:', url.toString())
    }
  }, [game.difficulty, game.seed])

  const playing = status === 'playing'

  return (
    <section aria-label="Sudoku game" className="w-full">
      <div
        className="grid grid-cols-4 gap-1 rounded-2xl bg-teal-700/5 p-1 dark:bg-teal-100/5"
        role="group"
        aria-label="Difficulty"
      >
        {DIFFICULTIES.map((difficulty) => (
          <button
            key={difficulty}
            type="button"
            aria-pressed={game.difficulty === difficulty}
            onClick={() => {
              if (difficulty !== game.difficulty) startGame(difficulty, randomSeed())
            }}
            className={`min-h-11 rounded-xl px-2 text-sm font-semibold transition focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-teal-600 dark:focus-visible:ring-teal-300 ${
              game.difficulty === difficulty
                ? 'bg-teal-600 text-white shadow-sm dark:bg-teal-500 dark:text-teal-950'
                : 'text-teal-900 hover:bg-teal-700/10 dark:text-teal-100 dark:hover:bg-teal-100/10'
            }`}
          >
            {LABELS[difficulty]}
          </button>
        ))}
      </div>

      <div className="mt-4 flex items-center justify-between gap-3 text-sm font-medium text-teal-950 dark:text-teal-50">
        <p aria-label={`Mistakes ${mistakes} of ${MAX_MISTAKES}`}>
          Mistakes{' '}
          <span aria-hidden="true" className="tracking-widest text-rose-500">
            {'●'.repeat(mistakes)}
            <span className="text-teal-900/25 dark:text-teal-100/25">
              {'●'.repeat(MAX_MISTAKES - mistakes)}
            </span>
          </span>{' '}
          <span className="text-teal-800/70 dark:text-teal-200/70">
            {mistakes}/{MAX_MISTAKES}
          </span>
        </p>
        <p className="text-teal-800/70 dark:text-teal-200/70">Hints {hints}</p>
        <div className="flex items-center gap-2">
          <span aria-label={`Elapsed time ${formatTime(seconds)}`} className="tabular-nums">
            {formatTime(seconds)}
          </span>
          <button
            type="button"
            onClick={() => setPaused((p) => !p)}
            disabled={!playing}
            aria-pressed={paused}
            aria-label={paused ? 'Resume timer' : 'Pause timer'}
            className="flex min-h-11 min-w-11 items-center justify-center rounded-xl bg-teal-700/5 text-base text-teal-900 transition hover:bg-teal-700/10 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-teal-600 disabled:opacity-35 dark:bg-teal-100/5 dark:text-teal-100 dark:hover:bg-teal-100/10 dark:focus-visible:ring-teal-300"
          >
            <span aria-hidden="true">{paused ? '▶' : '❚❚'}</span>
          </button>
        </div>
      </div>

      <div className="relative mt-3">
        <Board
          board={board}
          givens={game.puzzle}
          solution={game.solution}
          notes={notes}
          selected={selected}
          paused={paused}
          onSelect={setSelected}
        />

        {paused && playing && (
          <div className="absolute inset-0 flex flex-col items-center justify-center gap-3 rounded-2xl bg-teal-50/85 backdrop-blur-sm dark:bg-teal-950/85">
            <p className="text-xl font-bold text-teal-950 dark:text-teal-50">Paused</p>
            <button
              type="button"
              onClick={() => setPaused(false)}
              className="min-h-12 rounded-xl bg-teal-600 px-6 font-semibold text-white transition hover:bg-teal-700 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-teal-600 focus-visible:ring-offset-2 dark:bg-teal-500 dark:text-teal-950 dark:hover:bg-teal-400"
            >
              Resume
            </button>
          </div>
        )}

        {status === 'won' && (
          <div
            role="status"
            className="absolute inset-0 flex flex-col items-center justify-center gap-2 overflow-hidden rounded-2xl bg-teal-50/90 px-6 text-center backdrop-blur-sm dark:bg-teal-950/90"
          >
            {[
              { left: '12%', size: 10, delay: '0s', color: '#14b8a6' },
              { left: '28%', size: 7, delay: '0.4s', color: '#2dd4bf' },
              { left: '46%', size: 12, delay: '0.2s', color: '#0d9488' },
              { left: '63%', size: 8, delay: '0.7s', color: '#5eead4' },
              { left: '78%', size: 10, delay: '0.1s', color: '#14b8a6' },
              { left: '89%', size: 6, delay: '0.55s', color: '#99f6e4' },
            ].map((dot, i) => (
              <span
                key={i}
                aria-hidden="true"
                className="celebration-dot"
                style={{
                  left: dot.left,
                  width: dot.size,
                  height: dot.size,
                  backgroundColor: dot.color,
                  animationDelay: dot.delay,
                }}
              />
            ))}
            <div className="pop-in flex flex-col items-center gap-2">
              <p className="text-3xl font-bold text-teal-950 dark:text-teal-50">Solved!</p>
              <p className="text-sm text-teal-900/80 dark:text-teal-100/80">
                {LABELS[game.difficulty]} in {formatTime(seconds)} · {mistakes}{' '}
                {mistakes === 1 ? 'mistake' : 'mistakes'} · {hints}{' '}
                {hints === 1 ? 'hint' : 'hints'}
              </p>
              <button
                type="button"
                onClick={() => startGame(game.difficulty, randomSeed())}
                className="mt-2 min-h-12 rounded-xl bg-teal-600 px-6 font-semibold text-white transition hover:bg-teal-700 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-teal-600 focus-visible:ring-offset-2 dark:bg-teal-500 dark:text-teal-950 dark:hover:bg-teal-400"
              >
                New game
              </button>
            </div>
          </div>
        )}

        {status === 'lost' && (
          <div
            role="alert"
            className="absolute inset-0 flex flex-col items-center justify-center gap-2 rounded-2xl bg-teal-50/90 px-6 text-center backdrop-blur-sm dark:bg-teal-950/90"
          >
            <div className="pop-in flex flex-col items-center gap-2">
              <p className="text-3xl font-bold text-teal-950 dark:text-teal-50">Game over</p>
              <p className="text-sm text-teal-900/80 dark:text-teal-100/80">
                Three mistakes on this {LABELS[game.difficulty].toLowerCase()} puzzle. The same
                seed is ready when you are.
              </p>
              <div className="mt-2 flex flex-wrap justify-center gap-2">
                <button
                  type="button"
                  onClick={restart}
                  className="min-h-12 rounded-xl bg-teal-600 px-6 font-semibold text-white transition hover:bg-teal-700 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-teal-600 focus-visible:ring-offset-2 dark:bg-teal-500 dark:text-teal-950 dark:hover:bg-teal-400"
                >
                  Restart puzzle
                </button>
                <button
                  type="button"
                  onClick={() => startGame(game.difficulty, randomSeed())}
                  className="min-h-12 rounded-xl bg-white px-6 font-semibold text-teal-800 ring-1 ring-teal-900/15 transition hover:bg-teal-50 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-teal-600 dark:bg-teal-900 dark:text-teal-100 dark:ring-teal-100/20 dark:hover:bg-teal-800"
                >
                  New game
                </button>
              </div>
            </div>
          </div>
        )}
      </div>

      <div className="mt-4">
        <Controls
          notesMode={notesMode}
          canUndo={past.length > 0}
          canRedo={future.length > 0}
          disabled={!playing || paused}
          remaining={remaining}
          onDigit={placeDigit}
          onToggleNotes={() => setNotesMode((m) => !m)}
          onErase={erase}
          onUndo={undo}
          onRedo={redo}
          onHint={hint}
        />
      </div>

      <div className="mt-4 flex flex-wrap items-center gap-2">
        <button
          type="button"
          onClick={() => startGame(game.difficulty, randomSeed())}
          className="min-h-12 flex-1 rounded-xl bg-teal-600 px-4 font-semibold text-white transition hover:bg-teal-700 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-teal-600 focus-visible:ring-offset-2 dark:bg-teal-500 dark:text-teal-950 dark:hover:bg-teal-400"
        >
          New game
        </button>
        <button
          type="button"
          onClick={restart}
          className="min-h-12 flex-1 rounded-xl bg-white px-4 font-semibold text-teal-800 ring-1 ring-teal-900/15 transition hover:bg-teal-50 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-teal-600 dark:bg-teal-900/70 dark:text-teal-100 dark:ring-teal-100/20 dark:hover:bg-teal-900"
        >
          Restart
        </button>
        <button
          type="button"
          onClick={copySeedLink}
          aria-live="polite"
          className="min-h-12 flex-1 whitespace-nowrap rounded-xl bg-white px-2 text-[15px] font-semibold text-teal-800 ring-1 ring-teal-900/15 transition hover:bg-teal-50 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-teal-600 dark:bg-teal-900/70 dark:text-teal-100 dark:ring-teal-100/20 dark:hover:bg-teal-900"
        >
          {copied ? 'Link copied ✓' : 'Copy seed link'}
        </button>
      </div>
      <p className="mt-2 text-center text-xs text-teal-800/70 dark:text-teal-200/70">
        Seed <span className="font-mono font-semibold">{game.seed}</span> · {LABELS[game.difficulty]} ·{' '}
        {game.givens} givens · one unique solution, guaranteed
      </p>

      <section
        aria-label="Your local stats"
        className="mt-8 rounded-2xl bg-white p-4 shadow-sm ring-1 ring-teal-900/10 dark:bg-teal-900/50 dark:ring-teal-100/10"
      >
        <h2 className="text-base font-bold text-teal-950 dark:text-teal-50">Your stats</h2>
        <p className="mt-0.5 text-xs text-teal-800/70 dark:text-teal-200/70">
          Kept only in this browser — no account, nothing leaves your device.
        </p>
        <div className="mt-3 grid grid-cols-4 gap-2 text-center">
          {DIFFICULTIES.map((difficulty) => {
            const entry = stats[difficulty]
            return (
              <div
                key={difficulty}
                className={`rounded-xl px-1 py-2 ${
                  difficulty === game.difficulty
                    ? 'bg-teal-600/10 ring-1 ring-teal-600/30 dark:bg-teal-400/10 dark:ring-teal-300/30'
                    : 'bg-teal-700/5 dark:bg-teal-100/5'
                }`}
              >
                <p className="text-xs font-semibold text-teal-900 dark:text-teal-100">
                  {LABELS[difficulty]}
                </p>
                <p className="mt-1 text-lg font-bold leading-none text-teal-950 dark:text-teal-50">
                  {entry.won}
                  <span className="text-xs font-medium text-teal-800/60 dark:text-teal-200/60">
                    /{entry.played} won
                  </span>
                </p>
                <p className="mt-1 text-[0.65rem] text-teal-800/70 dark:text-teal-200/70">
                  Best {entry.bestTimeSeconds === null ? '—' : formatTime(entry.bestTimeSeconds)}
                </p>
              </div>
            )
          })}
        </div>
      </section>

      <div className="mt-4 overflow-hidden rounded-2xl bg-white shadow-sm ring-1 ring-teal-900/10 dark:bg-teal-900/50 dark:ring-teal-100/10">
        <h2>
          <button
            type="button"
            id="how-to-play-toggle"
            aria-expanded={helpOpen}
            aria-controls="how-to-play-panel"
            onClick={() => setHelpOpen((open) => !open)}
            className="flex min-h-14 w-full cursor-pointer items-center justify-between gap-3 px-4 py-3 text-left transition-colors hover:bg-teal-50 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-teal-600 dark:hover:bg-teal-100/10"
          >
            <span>
              <span className="block text-base font-bold text-teal-950 dark:text-teal-50">
                How to play &amp; keyboard shortcuts
              </span>
              <span className="mt-0.5 block text-xs font-medium text-teal-800/60 dark:text-teal-200/60">
                {helpOpen ? 'Tap to collapse' : 'Tap to expand'}
              </span>
            </span>
            <span
              aria-hidden="true"
              className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-teal-100 text-teal-800 ring-1 ring-teal-900/10 dark:bg-teal-100/10 dark:text-teal-100 dark:ring-teal-100/10"
            >
              <svg
                viewBox="0 0 20 20"
                fill="none"
                stroke="currentColor"
                strokeWidth="2"
                strokeLinecap="round"
                strokeLinejoin="round"
                className={`h-5 w-5 transition-transform duration-300 motion-reduce:transition-none ${helpOpen ? 'rotate-180' : ''}`}
              >
                <path d="m5 7.5 5 5 5-5" />
              </svg>
            </span>
          </button>
        </h2>
        <div
          id="how-to-play-panel"
          role="region"
          aria-labelledby="how-to-play-toggle"
          className={`grid transition-all duration-300 motion-reduce:transition-none ${helpOpen ? 'visible grid-rows-[1fr] opacity-100' : 'invisible grid-rows-[0fr] opacity-0'}`}
        >
          <div className="overflow-hidden">
            <div className="space-y-5 px-4 pb-4 pt-1 text-sm leading-relaxed text-teal-900/90 dark:text-teal-100/90">
          <section aria-labelledby="how-goal">
            <h3 id="how-goal" className="font-bold text-teal-950 dark:text-teal-50">
              The goal
            </h3>
            <p className="mt-1">
              Fill every row, column, and 3×3 box with the digits 1–9, each exactly once. The
              bold digits already on the board are the givens — they never change. Every puzzle
              is generated fresh and checked to have <strong>exactly one solution</strong>, so
              you never have to guess between two valid answers: there is always a logical next
              step.
            </p>
          </section>

          <section aria-labelledby="how-difficulty">
            <h3 id="how-difficulty" className="font-bold text-teal-950 dark:text-teal-50">
              Choosing a difficulty
            </h3>
            <p className="mt-1">
              Tap <strong>Easy</strong>, <strong>Medium</strong>, <strong>Hard</strong>, or{' '}
              <strong>Expert</strong> at the top to start a fresh puzzle at that level. Fewer
              givens means a harder solve — roughly 40 givens on Easy, 32 on Medium, 28 on
              Hard, and 24 on Expert. Switching difficulty starts a new game, so finish (or
              abandon) the current one first.
            </p>
          </section>

          <section aria-labelledby="how-moves">
            <h3 id="how-moves" className="font-bold text-teal-950 dark:text-teal-50">
              Making moves
            </h3>
            <ul className="mt-1 list-disc space-y-1 pl-5">
              <li>
                Tap or click a cell to select it — its row, column, and box light up, along with
                any matching digits elsewhere on the board.
              </li>
              <li>
                Tap a digit on the number pad (or type it) to place it. The small number under
                each pad digit shows how many of that digit are still left to place; a tick
                means it is complete.
              </li>
              <li>
                <strong>Erase</strong> clears your digit or notes from the selected cell. Givens
                cannot be erased or overwritten.
              </li>
              <li>
                Made a mess? <strong>Undo</strong> steps back through your moves and{' '}
                <strong>Redo</strong> replays them. <strong>Restart</strong> clears the board
                back to the givens of the same puzzle; <strong>New game</strong> deals a fresh
                one.
              </li>
            </ul>
          </section>

          <section aria-labelledby="how-notes">
            <h3 id="how-notes" className="font-bold text-teal-950 dark:text-teal-50">
              Notes (pencil marks)
            </h3>
            <p className="mt-1">
              Turn on <strong>Notes</strong>, then tap digits to pencil small candidates into
              the selected cell; tap a candidate again to remove it. Notes are smart: when you
              place a digit for real, that digit is automatically cleared from the notes of
              every cell in its row, column, and box — no manual tidying. Turn Notes off to go
              back to placing answers.
            </p>
          </section>

          <section aria-labelledby="how-mistakes">
            <h3 id="how-mistakes" className="font-bold text-teal-950 dark:text-teal-50">
              Mistakes, hints, and the timer
            </h3>
            <ul className="mt-1 list-disc space-y-1 pl-5">
              <li>
                A wrong digit shows in red and counts as a mistake. <strong>Three mistakes
                ends the game</strong> — you can restart the same puzzle or start a new one.
                (Undo can take back the move that cost you, even after game over.)
              </li>
              <li>
                <strong>Hint</strong> fills in the correct digit for the selected cell, or the
                first wrong or empty cell if the selected one is already right. Hints are
                counted, but there is no limit.
              </li>
              <li>
                The timer runs while you play. <strong>Pause</strong> stops the clock and hides
                the board, so there is no peeking while the timer is stopped; resume when you
                are ready.
              </li>
            </ul>
          </section>

          <section aria-labelledby="how-seeds">
            <h3 id="how-seeds" className="font-bold text-teal-950 dark:text-teal-50">
              Seed links — share the exact puzzle
            </h3>
            <p className="mt-1">
              Every puzzle has a seed, shown under the board, and the address bar always carries
              it. <strong>Copy seed link</strong> puts a shareable link on your clipboard: the
              same seed at the same difficulty always rebuilds the identical grid, so you can
              challenge a friend on the exact puzzle you just played — or bookmark a tough one
              to retry later.
            </p>
          </section>

          <section aria-labelledby="how-stats">
            <h3 id="how-stats" className="font-bold text-teal-950 dark:text-teal-50">
              Your stats, kept private
            </h3>
            <p className="mt-1">
              Games played, games won, and your best time are tracked separately for each
              difficulty in the <strong>Your stats</strong> card above. There is no account and
              nothing is sent anywhere — stats live only in this browser&apos;s local storage,
              so they stay on this device.
            </p>
          </section>

          <section aria-labelledby="how-keys">
            <h3 id="how-keys" className="font-bold text-teal-950 dark:text-teal-50">
              Keyboard shortcuts
            </h3>
            <ul className="mt-1 list-disc space-y-1 pl-5">
              <li>
                <kbd className="font-mono font-semibold">↑ ↓ ← →</kbd> move around the board;{' '}
                <kbd className="font-mono font-semibold">1</kbd>–
                <kbd className="font-mono font-semibold">9</kbd> places a digit (or toggles a
                note while Notes is on).
              </li>
              <li>
                <kbd className="font-mono font-semibold">N</kbd> toggles notes mode.
              </li>
              <li>
                <kbd className="font-mono font-semibold">Backspace</kbd> or{' '}
                <kbd className="font-mono font-semibold">Delete</kbd> erases the selected cell.
              </li>
              <li>
                <kbd className="font-mono font-semibold">H</kbd> uses a hint;{' '}
                <kbd className="font-mono font-semibold">P</kbd> pauses or resumes.
              </li>
              <li>
                <kbd className="font-mono font-semibold">Ctrl/⌘+Z</kbd> undoes;{' '}
                <kbd className="font-mono font-semibold">Ctrl/⌘+Shift+Z</kbd> or{' '}
                <kbd className="font-mono font-semibold">Ctrl+Y</kbd> redoes.
              </li>
            </ul>
          </section>

          <section aria-labelledby="how-access">
            <h3 id="how-access" className="font-bold text-teal-950 dark:text-teal-50">
              Touch, mouse, and accessibility
            </h3>
            <p className="mt-1">
              Everything works by touch or mouse with large tap targets, and the whole game is
              playable by keyboard alone. The board uses proper grid semantics for assistive
              technology — each cell announces its row, column, and contents, including notes
              and incorrect digits — and light and dark themes are available from the toggle at
              the top. The game also installs as an app and works offline after your first
              visit.
            </p>
          </section>
            </div>
          </div>
        </div>
      </div>
    </section>
  )
}
