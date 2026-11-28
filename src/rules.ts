

import type { Point, TreasureConfig } from "./supplied/config.js";
import type { GameAction, GameState, RuleResult } from "./models.js";

/* 	initialState builds the start state from the board data -> f01 is passed*/ 
export function initialState(config: TreasureConfig): GameState {
  return {
    position: { x: config.start.x, y: config.start.y },
    movesRemaining: config.initialMoves,
    score: 0,
    collected: [],
    status: "playing",
  };
}


type RejectReason = "GAME_COMPLETE" | "INVALID_ACTION" | "EDGE" | "WALL";


const STEPS: Readonly<Record<GameAction["direction"], Point>> = {
  north: { x: 0, y: -1 },
  south: { x: 0, y: 1 },
  east: { x: 1, y: 0 },
  west: { x: -1, y: 0 },
};

function samePoint(a: Point, b: Point): boolean {
  return a.x === b.x && a.y === b.y;
}

function reject(state: GameState, reason: RejectReason): RuleResult {
  return { accepted: false, reason, state };
}

/* evaluate rejects a move with GAME_COMPLETE, INVALID_ACTION, EDGE or WALL. An accepted move costs one move, collects the treasure once, and checks for a win before a loss. isFinished is also done
Responsible for passing the f02-f11 */

export function evaluate(config: TreasureConfig, state: GameState, action: GameAction): RuleResult {
  if (isFinished(state)) return reject(state, "GAME_COMPLETE");

  if (action.type !== "move" || !Object.hasOwn(STEPS, action.direction)) {
    return reject(state, "INVALID_ACTION");
  }

  const step = STEPS[action.direction];
  const target: Point = { x: state.position.x + step.x, y: state.position.y + step.y };
  if (target.x < 0 || target.y < 0 || target.x >= config.width || target.y >= config.height) {
    return reject(state, "EDGE");
  }
  if (config.walls.some((wall) => samePoint(wall, target))) return reject(state, "WALL");

  const movesRemaining = state.movesRemaining - 1;
  const treasure = config.treasures.find((t) => samePoint(t, target) && !state.collected.includes(t.id));
  const score = treasure ? state.score + treasure.value : state.score;
  const collected = treasure ? [...state.collected, treasure.id] : state.collected;

  const hasAllTreasure = config.treasures.every((t) => collected.includes(t.id));
  const status: GameState["status"] =
    samePoint(target, config.exit) && hasAllTreasure ? "won" : movesRemaining === 0 ? "lost" : "playing";

  return {
    accepted: true,
    reason: null,
    state: { position: target, movesRemaining, score, collected, status },
  };
}


export function isFinished(state: GameState): boolean {
  return state.status !== "playing";
}
