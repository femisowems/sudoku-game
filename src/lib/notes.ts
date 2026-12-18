import type { Notes } from './types'
import { peersOf } from './types'

/** Toggle a pencil mark in one cell. Returns a new Notes array. */
export function toggleNote(notes: Notes, index: number, digit: number): Notes {
  return notes.map((cell, i) => {
    if (i !== index) return cell
    return cell.includes(digit)
      ? cell.filter((d) => d !== digit)
      : [...cell, digit].sort((a, b) => a - b)
  })
}

/**
 * Smart auto-remove: when a digit is placed, clear it from the pencil
 * marks of every peer cell (same row, column, or box), and clear the
 * placed cell's own notes. Returns a new Notes array.
 */
export function removeDigitFromPeerNotes(notes: Notes, index: number, digit: number): Notes {
  const peers = new Set(peersOf(index))
  return notes.map((cell, i) => {
    if (i === index) return []
    if (peers.has(i) && cell.includes(digit)) return cell.filter((d) => d !== digit)
    return cell
  })
}

export function clearCellNotes(notes: Notes, index: number): Notes {
  return notes.map((cell, i) => (i === index ? [] : cell))
}
