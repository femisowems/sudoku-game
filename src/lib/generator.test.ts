import { describe, expect, it } from 'vitest'
import { generatePuzzle, TARGET_GIVENS } from './generator'
import { countSolutions, isSolved, solve } from './solver'
import { DIFFICULTIES } from './types'

describe('generator', () => {
  for (const difficulty of DIFFICULTIES) {
    it(`generates a ${difficulty} puzzle with a guaranteed unique solution`, () => {
      const { puzzle, solution, givens } = generatePuzzle(difficulty, 'test-seed')
      expect(countSolutions(puzzle, 2)).toBe(1)
      expect(solve(puzzle)).toEqual(solution)
      expect(isSolved(solution)).toBe(true)
      // Givens agree with the solution and land near the target.
      puzzle.forEach((digit, i) => {
        if (digit !== 0) expect(digit).toBe(solution[i])
      })
      expect(givens).toBe(puzzle.filter((d) => d !== 0).length)
      expect(givens).toBeGreaterThanOrEqual(TARGET_GIVENS[difficulty] - 2)
      expect(givens).toBeLessThanOrEqual(TARGET_GIVENS[difficulty] + 4)
    })
  }

  it('is reproducible from the same seed', () => {
    const a = generatePuzzle('hard', 'share-me')
    const b = generatePuzzle('hard', 'share-me')
    expect(a.puzzle).toEqual(b.puzzle)
    expect(a.solution).toEqual(b.solution)
  })

  it('produces different puzzles for different seeds', () => {
    const a = generatePuzzle('medium', 'seed-one')
    const b = generatePuzzle('medium', 'seed-two')
    expect(a.puzzle).not.toEqual(b.puzzle)
  })

  it('produces different puzzles for the same seed at different difficulties', () => {
    const a = generatePuzzle('easy', 'same-seed')
    const b = generatePuzzle('expert', 'same-seed')
    expect(a.puzzle).not.toEqual(b.puzzle)
    expect(a.givens).toBeGreaterThan(b.givens)
  })
})
