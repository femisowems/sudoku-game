# Sudoku

![Version](https://img.shields.io/badge/version-v1.0.0-0f766e)
![License: MIT](https://img.shields.io/badge/license-MIT-0f766e)
![React](https://img.shields.io/badge/React-19-0f766e)
![TypeScript](https://img.shields.io/badge/TypeScript-6-0f766e)
![Tailwind CSS](https://img.shields.io/badge/Tailwind_CSS-4-0f766e)

**▶ Play live: [sudoku.starterdev.com](https://sudoku.starterdev.com)**

**Sudoku** is a calm, classic Sudoku game for the browser: fresh puzzles in four
difficulties, every one generated on the spot with a **guaranteed unique
solution**, shareable seed links, notes, hints, undo/redo, and local stats.
No accounts, no ads, nothing leaves your device — and it installs as a PWA and
works offline.

**One family, two games.** Sudoku is the classic half of a companion pair by
**StarterDev**; its sibling,
[**Killer Sudoku**](https://ksudoku.ssowemimo.com), trades
givens for dashed cages and target sums. Same calm design language, same care
for a fair puzzle — Sudoku wears the teal, Killer keeps the cages.


## Features

- **Guaranteed unique solutions** — puzzles are dug hole by hole, and a removal
  is kept only while a solver proves exactly one solution remains
  (solution counting, capped at 2).
- **Four difficulties** — Easy (40 givens), Medium (32), Hard (28), and
  Expert (24), all procedurally generated.
- **Shareable seed links** — every game has a seed. The same
  `?seed=…&difficulty=…` link always rebuilds the exact same puzzle, so you can
  challenge a friend on the identical grid. Use **Copy seed link** in game.
- **Full gameplay** — three mistakes ends the game (restart the same seed or
  start fresh), undo/redo, hints, erase, a timer with pause, and a calm
  CSS-only win celebration.
- **Smart notes** — pencil marks with auto-remove: placing a digit clears it
  from the notes of every cell in its row, column, and box.
- **Local stats** — games played/won and best time per difficulty, stored only
  in your browser's `localStorage`. No account, ever.
- **Light and dark themes** — follows your system at first, remembers your
  toggle.
- **Phone-first** — a single column with large tap targets; equally at home on
  desktop.
- **Keyboard play and ARIA grid semantics** — see the shortcuts below.
- **PWA / offline** — installable, with a hand-written service worker caching
  the app shell after your first visit.

## How to play

Fill every row, column, and 3×3 box with the digits 1–9, each exactly once.
Tap a cell, then tap a digit (or type it). Wrong digits count as mistakes —
three and the game is over. Turn on **Notes** to pencil in candidates, use
**Hint** when you're stuck, and pause the timer any time (the board hides
while paused).

### Keyboard shortcuts

| Key | Action |
| --- | --- |
| Arrow keys | Move around the board |
| `1`–`9` | Enter a digit (or toggle a note in notes mode) |
| `N` | Toggle notes mode |
| `Backspace` / `Delete` | Erase the selected cell |
| `H` | Use a hint |
| `P` | Pause / resume |
| `Ctrl/⌘+Z` | Undo |
| `Ctrl/⌘+Shift+Z` or `Ctrl+Y` | Redo |

## Seed links

Every puzzle is derived deterministically from its seed and difficulty:

```
https://your-deployment.example/?seed=welcome&difficulty=easy
```

Open that link anywhere and you get the identical grid. **New game** rolls a
fresh random seed; **Restart** replays the current one; **Copy seed link**
puts the shareable URL on your clipboard.

## Local development

Requires Node.js 20+ (developed on Node 24).

```bash
npm install     # install dependencies
npm run dev     # start the dev server
npm test        # run the Vitest suite (generator, solver, notes)
npm run typecheck
npm run lint
npm run build   # typecheck + production build into dist/
npm run preview # preview the production build
```

The game logic lives in `src/lib/` (`generator.ts`, `solver.ts`, `rng.ts`,
`notes.ts`, `stats.ts`, `types.ts`) with tests alongside it in
`src/lib/*.test.ts`. The UI is React 19 + TypeScript + Tailwind CSS 4, with no
runtime dependencies beyond React itself.

## The family

- **Sudoku** (this repo) — the classic grid.
- [**Killer Sudoku**](https://ksudoku.ssowemimo.com) — play the companion:
  no givens, just dashed cages whose digits must sum to the clue in the corner.
  ([GitHub repo](https://github.com/femisowems/killer-sudoku-project))

Built by **StarterDev**.

## Licence

[MIT](LICENSE) © 2026 Femi Sowemimo. See also
[ACCESSIBILITY.md](ACCESSIBILITY.md), [CONTRIBUTING.md](CONTRIBUTING.md),
[SECURITY.md](SECURITY.md), [SUPPORT.md](SUPPORT.md), and the
[Code of Conduct](CODE_OF_CONDUCT.md).
