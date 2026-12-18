import type { Board } from './types'
import { boxOf, colOf, rowOf } from './types'

/**
 * Backtracking solver with minimum-remaining-values cell selection and
 * bitmask candidate tracking. Fast enough to run inside the generator's
 * uniqueness check (count solutions, capped at 2) for every dug hole.
 */

const FULL_MASK = 0x1ff // bits for digits 1..9

interface State {
  grid: Board
  rows: number[]
  cols: number[]
  boxes: number[]
}

function initState(board: Board): State | null {
  const state: State = {
    grid: [...board],
    rows: new Array(9).fill(0),
    cols: new Array(9).fill(0),
    boxes: new Array(9).fill(0),
  }
  for (let i = 0; i < 81; i++) {
    const digit = board[i]
    if (digit === 0) continue
    const bit = 1 << (digit - 1)
    const r = rowOf(i)
    const c = colOf(i)
    const b = boxOf(i)
    if (state.rows[r] & bit || state.cols[c] & bit || state.boxes[b] & bit) return null
    state.rows[r] |= bit
    state.cols[c] |= bit
    state.boxes[b] |= bit
  }
  return state
}

function candidatesMask(state: State, index: number): number {
  return (
    FULL_MASK &
    ~(state.rows[rowOf(index)] | state.cols[colOf(index)] | state.boxes[boxOf(index)])
  )
}

/** Index of the empty cell with the fewest candidates, or -1 if none/dead. */
function pickCell(state: State): { index: number; mask: number } {
  let best = -1
  let bestMask = 0
  let bestCount = 10
  for (let i = 0; i < 81; i++) {
    if (state.grid[i] !== 0) continue
    const mask = candidatesMask(state, i)
    let count = 0
    let m = mask
    while (m) {
      m &= m - 1
      count++
    }
    if (count === 0) return { index: i, mask: 0 }
    if (count < bestCount) {
      best = i
      bestMask = mask
      bestCount = count
      if (count === 1) break
    }
  }
  return { index: best, mask: bestMask }
}

function place(state: State, index: number, digit: number): void {
  const bit = 1 << (digit - 1)
  state.grid[index] = digit
  state.rows[rowOf(index)] |= bit
  state.cols[colOf(index)] |= bit
  state.boxes[boxOf(index)] |= bit
}

function unplace(state: State, index: number, digit: number): void {
  const bit = ~(1 << (digit - 1))
  state.grid[index] = 0
  state.rows[rowOf(index)] &= bit
  state.cols[colOf(index)] &= bit
  state.boxes[boxOf(index)] &= bit
}

/** Count solutions of `board`, stopping early once `cap` is reached. */
export function countSolutions(board: Board, cap = 2): number {
  const state = initState(board)
  if (!state) return 0
  let found = 0
  const search = (): void => {
    if (found >= cap) return
    const { index, mask } = pickCell(state)
    if (index === -1) {
      found++
      return
    }
    for (let digit = 1; digit <= 9; digit++) {
      if (!(mask & (1 << (digit - 1)))) continue
      place(state, index, digit)
      search()
      unplace(state, index, digit)
      if (found >= cap) return
    }
  }
  search()
  return found
}

/** The first solution of `board`, or null if there is none. */
export function solve(board: Board): Board | null {
  const state = initState(board)
  if (!state) return null
  const search = (): boolean => {
    const { index, mask } = pickCell(state)
    if (index === -1) return true
    for (let digit = 1; digit <= 9; digit++) {
      if (!(mask & (1 << (digit - 1)))) continue
      place(state, index, digit)
      if (search()) return true
      unplace(state, index, digit)
    }
    return false
  }
  return search() ? [...state.grid] : null
}

/** True when every cell is filled and each row/column/box holds 1-9. */
export function isSolved(board: Board): boolean {
  if (board.some((d) => d === 0)) return false
  return initState(board) !== null
}
