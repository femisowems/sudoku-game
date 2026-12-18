import type { Difficulty } from './types'

export interface DifficultyStats {
  played: number
  won: number
  bestTimeSeconds: number | null
}

export type Stats = Record<Difficulty, DifficultyStats>

const KEY = 'sudoku-stats-v1'

export const emptyStats = (): Stats => ({
  easy: { played: 0, won: 0, bestTimeSeconds: null },
  medium: { played: 0, won: 0, bestTimeSeconds: null },
  hard: { played: 0, won: 0, bestTimeSeconds: null },
  expert: { played: 0, won: 0, bestTimeSeconds: null },
})

export function loadStats(): Stats {
  try {
    const raw = localStorage.getItem(KEY)
    if (!raw) return emptyStats()
    const parsed = JSON.parse(raw) as Partial<Stats>
    const base = emptyStats()
    for (const difficulty of Object.keys(base) as Difficulty[]) {
      const entry = parsed[difficulty]
      if (entry) {
        base[difficulty] = {
          played: entry.played ?? 0,
          won: entry.won ?? 0,
          bestTimeSeconds: entry.bestTimeSeconds ?? null,
        }
      }
    }
    return base
  } catch {
    return emptyStats()
  }
}

export function saveStats(stats: Stats): void {
  try {
    localStorage.setItem(KEY, JSON.stringify(stats))
  } catch {
    // Storage can be unavailable (private mode); stats are best-effort.
  }
}

export function formatTime(totalSeconds: number): string {
  const minutes = Math.floor(totalSeconds / 60)
  const seconds = totalSeconds % 60
  return `${minutes}:${String(seconds).padStart(2, '0')}`
}
