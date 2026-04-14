# Battleship

A browser-based Battleship game built with React, TypeScript, and Tailwind CSS. Play against an AI opponent that uses a Hunt & Target strategy.

**Live demo:** https://battleship-game-app-7cwvx6ia.devinapps.com

## Features

- **Ship placement** -- place 5 ships manually (click to place, rotate with button) or randomize
- **AI opponent** -- Hunt & Target strategy: random checkerboard hunting, then targets adjacent cells on hit
- **Visual feedback** -- hit (red), miss (gray), sunk (dark red), with ship counters for both sides
- **Full game loop** -- setup, battle, win/lose, play again

## Project Structure

```
src/
  logic/                 # Pure game logic (zero React imports)
    types.ts             # Types, constants, ship configs
    board.ts             # Board ops: create, place, attack, sunk detection
    ai.ts                # AI strategy: hunt & target mode
    rules.ts             # Validation: bounds, duplicates, counters
    __tests__/           # 63 unit tests (vitest)
  components/
    Board.tsx            # 10x10 grid with hit/miss/sunk styling
    SetupPhase.tsx       # Ship placement UI
    GamePhase.tsx        # Battle UI with turn management
    GameOverModal.tsx    # Win/lose overlay
  App.tsx                # Game state machine (setup -> playing -> gameOver)
  main.tsx               # Entry point
```

**Architecture:** Three layers -- pure logic functions, UI components, App controller. All game logic lives in `logic/` with no framework dependencies, making it independently testable.

## Getting Started

### Prerequisites

- Node.js 18+
- npm

### Install and Run

```bash
npm install
npm run dev
```

Open http://localhost:5173 in your browser.

### Commands

| Command           | Description                    |
| ----------------- | ------------------------------ |
| `npm run dev`     | Start dev server               |
| `npm run build`   | Type-check + production build  |
| `npm run lint`    | Run ESLint                     |
| `npm test`        | Run unit tests (vitest)        |
| `npm run preview` | Preview production build       |

## Deployment

This is a static single-page app with no backend. To deploy:

```bash
npm run build
```

Upload the `dist/` folder to any static host (Netlify, Vercel, GitHub Pages, S3, etc.).

## Design Decisions

- **No backend** -- all game state lives in React state; the AI runs client-side
- **Immutable logic** -- every function in `logic/` returns new objects, never mutates inputs
- **AI delay** -- 600ms setTimeout gives a natural turn-taking feel
- **Tailwind only** -- no arbitrary CSS values; all styling via utility classes

## Tech Stack

- React 18 + TypeScript
- Vite
- Tailwind CSS
- Vitest (testing)
