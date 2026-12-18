export type Difficulty = 'easy' | 'medium' | 'hard' | 'expert'

export const DIFFICULTIES: Difficulty[] = ['easy', 'medium', 'hard', 'expert']

/** A board is 81 cells in row-major order. 0 means empty, 1-9 are digits. */
export type Board = number[]

/** Pencil marks per cell: sorted arrays of candidate digits. */
export type Notes = number[][]

export interface Puzzle {
  difficulty: Difficulty
  seed: string
  /** The starting grid; non-zero cells are givens. */
  puzzle: Board
  /** The one and only solution. */
  solution: Board
  givens: number
}

export function isDifficulty(value: string | null): value is Difficulty {
  return value === 'easy' || value === 'medium' || value === 'hard' || value === 'expert'
}

export const rowOf = (index: number): number => Math.floor(index / 9)
export const colOf = (index: number): number => index % 9
export const boxOf = (index: number): number =>
  Math.floor(rowOf(index) / 3) * 3 + Math.floor(colOf(index) / 3)

/** All 20 cells that share a row, column, or 3x3 box with `index`. */
export function peersOf(index: number): number[] {
  const row = rowOf(index)
  const col = colOf(index)
  const peers = new Set<number>()
  for (let i = 0; i < 9; i++) {
    peers.add(row * 9 + i)
    peers.add(i * 9 + col)
  }
  const boxRow = Math.floor(row / 3) * 3
  const boxCol = Math.floor(col / 3) * 3
  for (let r = boxRow; r < boxRow + 3; r++) {
    for (let c = boxCol; c < boxCol + 3; c++) peers.add(r * 9 + c)
  }
  peers.delete(index)
  return [...peers]
}

export const emptyNotes = (): Notes => Array.from({ length: 81 }, () => [])
