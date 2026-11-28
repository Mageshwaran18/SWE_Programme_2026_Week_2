// OWNED BY YOU. The application adapter: load -> start -> dispatch -> restart.
//
// Supplied boundary you call:
//   connect(GENRE, { dispatch, start, restart, reload })   once, at startup (src/supplied/controls.ts)
//   playable(enabled)                                      enable/disable the action buttons
//   paint(state)                                           show the state you choose (src/supplied/render.ts)
//   text(region, message)                                  "api" | "status" | "result" | "telemetry"
//   identify(runId)                                        show the run ID and point the event link at it
//   newRunId(), recordEvent(event)                         event helper (src/supplied/telemetry.ts)
//
// Message regions are kept separate: transport problems go to "api" (and "telemetry"),
// never to "status", which only describes the game.

import { loadConfig, GameDataError } from "./api.js";
import { GENRE } from "./genre.js";
import type { GameAction, GameState } from "./models.js";
import { evaluate, initialState, isFinished } from "./rules.js";
import type { TreasureConfig } from "./supplied/config.js";
import { connect, playable } from "./supplied/controls.js";
import { identify, paint, text } from "./supplied/render.js";
import { newRunId, recordEvent } from "./supplied/telemetry.js";

// keeping the current game session details here
interface Session {
  readonly runId: string;
  readonly state: GameState;
  readonly sequence: number;
}

let config: TreasureConfig | null = null;
let session: Session | null = null;
let latestLoad = 0;

// this gives the message based on game current status
function describe(state: GameState): string {
  switch (state.status) {
    case "won":
      return `You won with ${state.score} points. Press Restart to play again.`;
    case "lost":
      return "Out of moves: you lost. Press Restart to play again.";
    default:
      return `Playing: ${state.movesRemaining} move(s) left.`;
  }
}

// update the page with latest game state
function show(state: GameState): void {
  paint(state);
  text("status", describe(state));
  playable(!isFinished(state));
}

// load the game board data from API
async function load(): Promise<void> {
  const ticket = ++latestLoad;
  text("api", "Loading game data...");

  try {
    const loaded = await loadConfig();

    // ignore if another load happened after this one
    if (ticket !== latestLoad) return;

    config = loaded;
    text("api", "Game data verified");

    if (!session) text("status", "Ready. Press Start game.");
  } catch (e) {
    if (ticket !== latestLoad) return;

    // show different api error message to user
    text("api", e instanceof GameDataError ? e.message : "Game data could not be loaded");

    if (!config)
      text("status", "No game can start until the game data is verified. Try Reload game data.");
  }
}

// start new game with initial state
function begin(): void {
  if (!config) {
    text("status", "No game can start until the game data is verified. Try Reload game data.");
    return;
  }

  const runId = newRunId();

  session = {
    runId,
    state: initialState(config),
    sequence: 1,
  };

  identify(runId);
  text("result", "No action yet");
  text("telemetry", "No event recorded yet");
  show(session.state);
}

// takes player action and sends it to evaluate()
function dispatch(action: GameAction): void {
  if (!config || !session) {
    text("result", "Press Start game first.");
    return;
  }

  const before = session.state;

  // rules.ts decide if this move can happen or not
  const result = evaluate(config, before, action);

  const { runId, sequence } = session;

  // keeping the new returned state, not changing old state
  session = {
    runId,
    state: result.state,
    sequence: sequence + 1,
  };

  text("result", result.accepted ? `Accepted: ${action.direction}` : `Rejected: ${result.reason}`);
  show(result.state);

  // save the action in local event record
  text("telemetry", "Recording...");

  recordEvent({
    runId,
    sequence,
    action: action.direction,
    accepted: result.accepted,
    before,
    after: result.state,
  })
    .then(() => {
      if (session?.runId === runId) text("telemetry", "Recorded locally");
    })
    .catch(() => {
      // game action should still stay even if recording fails
      if (session?.runId === runId) text("telemetry", "Local recording unavailable");
    });
}

// connecting buttons from page to game functions
connect(GENRE, {
  dispatch,
  start: begin,
  restart: begin,
  reload: () => void load(),
});

// disable game buttons until data is loaded
playable(false);
text("status", "Waiting for game data...");
void load();
