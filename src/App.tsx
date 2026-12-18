import { useEffect, useState } from 'react'
import SudokuGame from './components/SudokuGame'

function GridMark({ className }: { className: string }) {
  return (
    <svg aria-hidden="true" viewBox="0 0 48 48" className={className}>
      <rect x="2" y="2" width="44" height="44" rx="10" fill="#0f766e" />
      <path
        d="M16.7 6v36M31.3 6v36M6 16.7h36M6 31.3h36"
        stroke="#ccfbf1"
        strokeWidth="2.4"
        strokeLinecap="round"
        opacity="0.85"
      />
      <text x="11.3" y="15.5" textAnchor="middle" fontSize="10" fontWeight="700" fill="#ffffff">
        5
      </text>
      <text x="24" y="30" textAnchor="middle" fontSize="10" fontWeight="700" fill="#5eead4">
        3
      </text>
      <text x="36.7" y="44.5" textAnchor="middle" fontSize="10" fontWeight="700" fill="#ffffff">
        9
      </text>
    </svg>
  )
}

export default function App() {
  const [dark, setDark] = useState(
    () =>
      typeof document !== 'undefined' && document.documentElement.classList.contains('dark'),
  )

  useEffect(() => {
    document.documentElement.classList.toggle('dark', dark)
    try {
      localStorage.setItem('sudoku-theme', dark ? 'dark' : 'light')
    } catch {
      // Theme persistence is best-effort.
    }
  }, [dark])

  return (
    <div className="min-h-screen bg-teal-50 font-sans text-teal-950 transition-colors dark:bg-teal-950 dark:text-teal-50">
      <div className="mx-auto flex w-full max-w-xl flex-col px-4 pb-10 pt-5 sm:px-6">
        <header className="flex items-center justify-between gap-3">
          <div className="flex items-center gap-3">
            <GridMark className="h-11 w-11 shrink-0" />
            <div>
              <h1 className="text-2xl font-bold leading-tight tracking-tight">Sudoku</h1>
              <p className="text-sm text-teal-800/80 dark:text-teal-200/80">
                The classic grid, calm and unhurried.
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={() => setDark((d) => !d)}
            aria-pressed={dark}
            aria-label={dark ? 'Switch to light theme' : 'Switch to dark theme'}
            className="flex min-h-11 min-w-11 items-center justify-center rounded-xl bg-white text-lg shadow-sm ring-1 ring-teal-900/10 transition hover:bg-teal-50 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-teal-600 dark:bg-teal-900/70 dark:ring-teal-100/15 dark:hover:bg-teal-900 dark:focus-visible:ring-teal-300"
          >
            <span aria-hidden="true">{dark ? '☀' : '☾'}</span>
          </button>
        </header>

        <main className="mt-6">
          <SudokuGame />
        </main>

        <section
          aria-labelledby="family-heading"
          className="mt-8 rounded-2xl bg-white p-5 shadow-sm ring-1 ring-teal-900/10 dark:bg-teal-900/50 dark:ring-teal-100/10"
        >
          <h2 id="family-heading" className="text-lg font-bold">
            One family, two games
          </h2>
          <p className="mt-1 text-sm leading-relaxed text-teal-900/85 dark:text-teal-100/85">
            Two takes on the 9×9 grid, one calm design language. Sudoku and Killer Sudoku are
            companion games by StarterDev — pick the classic rules here, or step up to cages,
            sums, and no givens next door.
          </p>
          <div className="mt-4 grid gap-3 sm:grid-cols-2">
            <div className="rounded-xl bg-teal-600/10 p-4 ring-1 ring-teal-600/30 dark:bg-teal-400/10 dark:ring-teal-300/30">
              <p className="font-bold text-teal-800 dark:text-teal-200">Sudoku</p>
              <p className="mt-1 text-sm text-teal-900/85 dark:text-teal-100/85">
                The classic, sharpened: fresh unique-solution puzzles, three-strike pressure,
                smart notes, and a seed link that shares your exact grid.
              </p>
              <p className="mt-2 text-xs font-semibold uppercase tracking-wide text-teal-700 dark:text-teal-300">
                You are here
              </p>
            </div>
            <a
              href="https://github.com/femisowems/killer-sudoku-project"
              target="_blank"
              rel="noreferrer"
              className="block rounded-xl bg-teal-700/5 p-4 ring-1 ring-teal-900/10 transition hover:bg-teal-700/10 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-teal-600 dark:bg-teal-100/5 dark:ring-teal-100/15 dark:hover:bg-teal-100/10 dark:focus-visible:ring-teal-300"
            >
              <p className="font-bold text-teal-800 dark:text-teal-200">Killer Sudoku ↗</p>
              <p className="mt-1 text-sm text-teal-900/85 dark:text-teal-100/85">
                The caged cousin: no givens at all — just dashed cages, target sums, and pure
                logic, with accounts and cloud-synced stats.
              </p>
              <p className="mt-2 text-xs font-semibold uppercase tracking-wide text-teal-700 dark:text-teal-300">
                Play the companion
              </p>
            </a>
          </div>
          <p className="mt-4 text-sm text-teal-900/85 dark:text-teal-100/85">
            Built by StarterDev.
          </p>
        </section>

        <footer className="mt-8 flex flex-wrap items-center justify-between gap-2 text-sm text-teal-800/75 dark:text-teal-200/75">
          <p>Built by StarterDev · MIT licence</p>
          <p className="flex gap-4">
            <a
              className="underline-offset-4 hover:underline focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-teal-600 dark:focus-visible:ring-teal-300"
              href="https://github.com/femisowems/sudoku-game"
              target="_blank"
              rel="noreferrer"
            >
              Sudoku on GitHub
            </a>
            <a
              className="underline-offset-4 hover:underline focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-teal-600 dark:focus-visible:ring-teal-300"
              href="https://github.com/femisowems/killer-sudoku-project"
              target="_blank"
              rel="noreferrer"
            >
              Killer Sudoku
            </a>
          </p>
        </footer>
      </div>
    </div>
  )
}
