# Security Policy

Sudoku is a fully client-side game: no accounts, no server, no analytics, and
no data leaves your device (stats and theme live in `localStorage`). The
attack surface is small, but reports are still welcome.

## Reporting a vulnerability

Please report security issues **privately** rather than opening a public
issue:

- Use GitHub's private vulnerability reporting on this repository
  (**Security → Report a vulnerability**), which opens a private advisory
  visible only to you and the maintainer.

Please include what you found, how to reproduce it, and the impact you believe
it has. You can expect an acknowledgement within a few days. Once a fix is
ready, it will be released and the advisory published with credit to the
reporter (unless you'd rather stay anonymous).

## Scope

In scope: the Sudoku web app in this repository, including the service worker
and seed-link handling. Out of scope: vulnerabilities in third-party
dependencies without a demonstrated impact on this app (those are better
reported upstream, though a heads-up is appreciated), and anything requiring
physical access to a player's device.
