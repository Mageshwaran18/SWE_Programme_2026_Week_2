# Playable TypeScript Game

A small treasure hunt game in TypeScript that runs in the browser. You move around a grid (North, East, South, West) with a limited number of moves, pick up treasure to score points, and win when you reach the goal. The game loads its board from a local game-data API and records each event locally, so you can review them in the event view.

## Requirements

- Node.js 22 or newer
- npm

## Quick start

```bash
npm install
npx playwright install   # needed once, only for the browser tests
npm start
```

Then open **http://127.0.0.1:4182/** in your browser.

To use a different port, set `PORT` before starting (for example `PORT=5000 npm start`).

## Useful commands

| Command | What it does |
| --- | --- |
| `npm start` | Builds the project and starts the local server |
| `npm run build` | Compiles TypeScript into `dist/` |
| `npm run check:boot` | Builds the project and checks that the app boots |
| `npm run check:rules` | Runs the game-rule and fixture tests |
| `npm run check:browser` | Runs the Playwright browser tests |
| `npm test` | Runs the rule tests and the browser tests |

## How to play

1. Wait for **Game data verified**, then press **Start game**.
2. Use **North / East / South / West** to move. Each move uses one of your remaining moves.
3. Step on a treasure tile to collect it and add to your score.
4. Reach the goal to win. Press **Restart** to play again.

## Screenshots

**Game start**

![Game start](docs/images/start.png)

**Playing: treasure collected**

![Playing](docs/images/playing.png)

**Game won**

![Game won](docs/images/won.png)

## Project structure

```
src/        TypeScript game code (rules, models, API client, app)
server/     Local server and game-data API
fixtures/   Board data used by the tests
tests/      Rule tests and Playwright browser tests
tools/      Helper scripts (boot check)
```
