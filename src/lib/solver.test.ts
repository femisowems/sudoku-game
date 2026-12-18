import { describe, expect, it } from 'vitest'
import { countSolutions, isSolved, solve } from './solver'

const parse = (s: string): number[] => [...s.replace(/\s/g, '')].map((ch) => Number(ch) || 0)

// A well-known puzzle with a unique solution.
const PUZZLE = parse(
  '530070000 600195000 098000060 800060003 400803001 700020006 060000280 000419005 000080079',
)
const SOLUTION = parse(
  '534678912 672195348 198342567 859761423 426853791 713924856 961537284 287419635 345286179',
)

describe('solver', () => {
  it('solves a known puzzle', () => {
    expect(solve(PUZZLE)).toEqual(SOLUTION)
  })

  it('counts exactly one solution for a unique puzzle', () => {
    expect(countSolutions(PUZZLE, 2)).toBe(1)
  })

  it('caps counting at 2 for an empty board', () => {
    expect(countSolutions(new Array(81).fill(0), 2)).toBe(2)
  })

  it('returns 0 / null for a contradictory board', () => {
    const bad = [...PUZZLE]
    bad[2] = 5 // duplicates the given 5 in row 1
    expect(countSolutions(bad, 2)).toBe(0)
    expect(solve(bad)).toBeNull()
  })

  it('does not mutate its input', () => {
    const copy = [...PUZZLE]
    solve(PUZZLE)
    countSolutions(PUZZLE, 2)
    expect(PUZZLE).toEqual(copy)
  })

  it('recognises a solved board', () => {
    expect(isSolved(SOLUTION)).toBe(true)
    expect(isSolved(PUZZLE)).toBe(false)
    const wrong = [...SOLUTION]
    ;[wrong[0], wrong[1]] = [wrong[1], wrong[0]]
    expect(isSolved(wrong)).toBe(false)
  })
})
