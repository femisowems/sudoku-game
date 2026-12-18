import type { Board as BoardData, Notes } from '../lib/types'
import { peersOf } from '../lib/types'

interface BoardProps {
  board: BoardData
  givens: BoardData
  solution: BoardData
  notes: Notes
  selected: number
  paused: boolean
  onSelect: (index: number) => void
}

export default function Board({
  board,
  givens,
  solution,
  notes,
  selected,
  paused,
  onSelect,
}: BoardProps) {
  const peers = new Set(peersOf(selected))
  const selectedValue = board[selected]

  return (
    <div
      role="grid"
      aria-label="Sudoku board, 9 rows by 9 columns"
      className="grid aspect-square w-full grid-cols-9 overflow-hidden rounded-2xl border-2 border-teal-900/70 bg-white shadow-sm dark:border-teal-100/40 dark:bg-teal-950"
    >
      {Array.from({ length: 9 }, (_, row) => (
        <div key={row} role="row" className="contents">
          {Array.from({ length: 9 }, (_, col) => {
            const index = row * 9 + col
            const value = board[index]
            const given = givens[index] !== 0
            const wrong = value !== 0 && value !== solution[index]
            const isSelected = index === selected
            const sameValue = value !== 0 && value === selectedValue && !isSelected
            const inPeer = peers.has(index)

            const label = given
              ? `Row ${row + 1}, column ${col + 1}, given ${value}`
              : value !== 0
                ? `Row ${row + 1}, column ${col + 1}, ${value}${wrong ? ', incorrect' : ''}`
                : notes[index].length > 0
                  ? `Row ${row + 1}, column ${col + 1}, empty, notes ${notes[index].join(' ')}`
                  : `Row ${row + 1}, column ${col + 1}, empty`

            const background = isSelected
              ? 'bg-teal-300/80 dark:bg-teal-500/50'
              : sameValue
                ? 'bg-teal-200/80 dark:bg-teal-400/30'
                : inPeer
                  ? 'bg-teal-50 dark:bg-teal-900/60'
                  : 'bg-white dark:bg-teal-950'

            const borders = [
              col === 8 ? '' : col % 3 === 2 ? 'border-r-2 border-r-teal-900/60 dark:border-r-teal-100/40' : 'border-r border-r-teal-900/15 dark:border-r-teal-100/15',
              row === 8 ? '' : row % 3 === 2 ? 'border-b-2 border-b-teal-900/60 dark:border-b-teal-100/40' : 'border-b border-b-teal-900/15 dark:border-b-teal-100/15',
            ].join(' ')

            return (
              <button
                key={index}
                type="button"
                role="gridcell"
                aria-selected={isSelected}
                aria-label={label}
                data-cell={index}
                tabIndex={isSelected ? 0 : -1}
                onClick={() => onSelect(index)}
                className={`relative flex aspect-square items-center justify-center text-[clamp(1.15rem,6vw,1.75rem)] leading-none outline-none transition-colors focus-visible:z-10 focus-visible:ring-4 focus-visible:ring-inset focus-visible:ring-teal-600 dark:focus-visible:ring-teal-300 ${background} ${borders} ${
                  given
                    ? 'font-bold text-teal-950 dark:text-teal-50'
                    : wrong
                      ? 'font-semibold text-rose-600 dark:text-rose-400'
                      : 'font-medium text-teal-700 dark:text-teal-300'
                }`}
              >
                {!paused && value !== 0 && <span>{value}</span>}
                {!paused && value === 0 && notes[index].length > 0 && (
                  <span
                    aria-hidden="true"
                    className="grid h-full w-full grid-cols-3 grid-rows-3 p-[8%] text-[clamp(0.5rem,2.4vw,0.7rem)] font-medium text-teal-800/70 dark:text-teal-200/70"
                  >
                    {[1, 2, 3, 4, 5, 6, 7, 8, 9].map((digit) => (
                      <span key={digit} className="flex items-center justify-center">
                        {notes[index].includes(digit) ? digit : ''}
                      </span>
                    ))}
                  </span>
                )}
              </button>
            )
          })}
        </div>
      ))}
    </div>
  )
}

