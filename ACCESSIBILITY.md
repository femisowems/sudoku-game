# Accessibility

Sudoku aims to be playable by as many people as possible. This page describes
what's in place today, honestly — it is not a formal conformance claim, and
the game has not been audited against WCAG by a third party.

## What's in place

- **Full keyboard play** — arrow keys move around the board, `1`–`9` enters
  digits, `N` toggles notes, `Backspace`/`Delete` erases, `H` hints, `P`
  pauses, and `Ctrl/⌘+Z` / `Ctrl/⌘+Shift+Z` undo and redo. See the README for
  the full list.
- **ARIA grid semantics** — the board is a `grid` of `row`s and `gridcell`s,
  and every cell has a label such as "Row 3, column 5, given 7" or "Row 1,
  column 2, empty, notes 4 9", so a screen reader can describe the whole grid.
- **Visible focus** — the focused cell and controls show a clear focus ring in
  both themes.
- **Large tap targets** — cells, the number pad, and action buttons are sized
  for comfortable touch use, phone-first.
- **Light and dark themes**, following your system preference at first.
- **Reduced motion** — the win celebration respects
  `prefers-reduced-motion` and does not animate when it's set.
- **Mistakes are not colour-only** — an incorrect digit is also announced as
  "incorrect" in its cell label, and the mistake count is shown as text.

## Known limitations

- Colour is still used to distinguish givens from your entries and to
  highlight the selected cell's row, column, and box; the labels above carry
  the same information for screen readers, but low-vision players may find the
  peer highlighting subtle.
- The timer updates every second visually; it is not announced continuously
  (deliberately, to avoid screen-reader chatter), and can be paused at any
  time — pausing also hides the board.
- Notes are read as part of a cell's label; there is no separate "read all
  notes" view.

## Feedback

If something is hard to use with your setup, please open a GitHub issue
describing the barrier — accessibility fixes are treated as bugs, not
enhancements. Including the seed link helps reproduce the exact puzzle.
