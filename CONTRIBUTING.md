# Contributing to Sudoku

Thanks for your interest in Sudoku — the classic companion to
[Killer Sudoku](https://github.com/femisowems/killer-sudoku-project), built by
StarterDev. Small, focused contributions are very welcome.

## Getting set up

Requires Node.js 20+ (developed on Node 24).

```bash
npm install
npm run dev     # dev server
npm test        # Vitest suite
npm run typecheck
npm run lint
npm run build
```

The pure game logic lives in `src/lib/` with tests next to it
(`src/lib/*.test.ts`); the UI is in `src/App.tsx` and `src/components/`.
Keep dependencies minimal — the only runtime dependencies are React and
ReactDOM, and it should stay that way unless there's a strong reason.

## Ground rules

- **Unique solutions are non-negotiable.** Any change to generation must keep
  the guarantee that every puzzle has exactly one solution, and the tests in
  `src/lib/generator.test.ts` must keep proving it for every difficulty.
- **Seeds stay reproducible.** The same seed + difficulty must always produce
  the same puzzle, or shared seed links break. If you change the RNG or
  generator, call it out explicitly in your pull request.
- **No accounts, no tracking.** Stats live in `localStorage` only.
- **Accessibility matters.** Keep the ARIA grid semantics, visible focus, and
  full keyboard play working — see [ACCESSIBILITY.md](ACCESSIBILITY.md).
- **Calm by default.** Phone-first, large tap targets, quiet teal identity.

## Branch and pull request flow

1. Fork the repo (or, with write access, branch from `main`).
2. Use a short-lived branch named `feature/<slug>`, `fix/<slug>`, or
   `docs/<slug>` — one branch per pull request.
3. Make your change, add or update tests for logic changes, and make sure
   `npm test`, `npm run typecheck`, `npm run lint`, and `npm run build` all
   pass locally.
4. Open a pull request describing what changed and why. CI runs typecheck,
   tests, and the build on every PR.
5. Branches are deleted once their PR merges — no long-lived feature branches.

Commit messages should be short and descriptive. When a commit is co-authored
with an AI assistant, include the standard trailer, e.g.:

```
Co-authored-by: Copilot <copilot@github.com>
```

## Reporting bugs and ideas

Open a GitHub issue with what you expected, what happened, and — for puzzle
bugs — the seed link, which reproduces the exact grid. For security issues,
please report privately instead: see [SECURITY.md](SECURITY.md).
