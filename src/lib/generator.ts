import { seededRng, shuffle, type Rng } from './rng'
import { countSolutions } from './solver'
import type { Board, Difficulty, Puzzle } from './types'
import { boxOf, colOf, rowOf } from './types'

/** Target number of givens per difficulty. */
export const TARGET_GIVENS: Record<Difficulty, number> = {
  easy: 40,
  medium: 32,
  hard: 28,
  expert: 24,
}

/** A complete, valid grid, filled in a seed-dependent order. */
export function generateSolution(rng: Rng): Board {
  const grid: Board = new Array(81).fill(0)
  const rows = new Array(9).fill(0)
  const cols = new Array(9).fill(0)
  const boxes = new Array(9).fill(0)

  const fill = (pos: number): boolean => {
    if (pos === 81) return true
    const r = rowOf(pos)
    const c = colOf(pos)
    const b = boxOf(pos)
    const used = rows[r] | cols[c] | boxes[b]
    for (const digit of shuffle([1, 2, 3, 4, 5, 6, 7, 8, 9], rng)) {
      const bit = 1 << (digit - 1)
      if (used & bit) continue
      grid[pos] = digit
      rows[r] |= bit
      cols[c] |= bit
      boxes[b] |= bit
      if (fill(pos + 1)) return true
      grid[pos] = 0
      rows[r] &= ~bit
      cols[c] &= ~bit
      boxes[b] &= ~bit
    }
    return false
  }

  fill(0)
  return grid
}

/**
 * Dig holes in a full solution, keeping a removal only while the puzzle
 * still has exactly one solution. Stops at the difficulty's target givens.
 */
function dig(solution: Board, targetGivens: number, rng: Rng): Board {
  const puzzle = [...solution]
  let givens = 81
  for (const index of shuffle(
    Array.from({ length: 81 }, (_, i) => i),
    rng,
  )) {
    if (givens <= targetGivens) break
    const removed = puzzle[index]
    puzzle[index] = 0
    if (countSolutions(puzzle, 2) === 1) {
      givens--
    } else {
      puzzle[index] = removed
    }
  }
  return puzzle
}

/**
 * Generate a puzzle with a guaranteed unique solution. The same
 * (difficulty, seed) pair always produces the same puzzle, which is what
 * makes seed links shareable.
 */
export function generatePuzzle(difficulty: Difficulty, seed: string): Puzzle {
  const rng = seededRng(`${difficulty}:${seed}`)
  const target = TARGET_GIVENS[difficulty]
  let best: Puzzle | null = null

  // One dig usually reaches the target; if it stalls a few givens short
  // (most likely on Expert), retry from a fresh solution drawn from the
  // same seeded stream and keep the closest attempt.
  for (let attempt = 0; attempt < 24; attempt++) {
    const solution = generateSolution(rng)
    const puzzle = dig(solution, target, rng)
    const givens = puzzle.filter((d) => d !== 0).length
    const candidate: Puzzle = { difficulty, seed, puzzle, solution, givens }
    if (!best || givens < best.givens) best = candidate
    if (givens <= target) break
  }

  return best as Puzzle
}
