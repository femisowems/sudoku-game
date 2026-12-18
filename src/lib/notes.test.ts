import { describe, expect, it } from 'vitest'
import { clearCellNotes, removeDigitFromPeerNotes, toggleNote } from './notes'
import { emptyNotes, peersOf } from './types'

describe('notes', () => {
  it('toggles a pencil mark on and off, kept sorted', () => {
    let notes = emptyNotes()
    notes = toggleNote(notes, 0, 7)
    notes = toggleNote(notes, 0, 3)
    expect(notes[0]).toEqual([3, 7])
    notes = toggleNote(notes, 0, 7)
    expect(notes[0]).toEqual([3])
  })

  it('auto-removes a placed digit from all peer notes only', () => {
    let notes = emptyNotes()
    const index = 40 // centre cell, row 5 col 5
    for (const peer of peersOf(index)) notes = toggleNote(notes, peer, 5)
    notes = toggleNote(notes, index, 5)
    notes = toggleNote(notes, 0, 5) // not a peer of the centre
    notes = toggleNote(notes, peersOf(index)[0], 9) // other digit on a peer

    const next = removeDigitFromPeerNotes(notes, index, 5)
    expect(next[index]).toEqual([])
    for (const peer of peersOf(index)) expect(next[peer]).not.toContain(5)
    expect(next[0]).toContain(5)
    expect(next[peersOf(index)[0]]).toContain(9)
    // Original is untouched.
    expect(notes[index]).toEqual([5])
  })

  it('clears one cell without touching others', () => {
    let notes = toggleNote(emptyNotes(), 10, 2)
    notes = toggleNote(notes, 11, 2)
    const next = clearCellNotes(notes, 10)
    expect(next[10]).toEqual([])
    expect(next[11]).toEqual([2])
  })

  it('every cell has exactly 20 peers', () => {
    for (let i = 0; i < 81; i++) expect(peersOf(i)).toHaveLength(20)
  })
})
