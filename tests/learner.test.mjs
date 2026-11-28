// OWNED BY YOU. Your changed-input regression with an INDEPENDENT expected value.
//
// Choose an input the contract fixtures do not already cover (a changed invalid or completion input
// from your brief), work out the expected result by hand from the rules BEFORE running it, and assert
// the whole result: accepted, reason and every state field. Also check the input was not mutated.
// Keep the test that failed before your repair; do not weaken it to get a green result.
//
// Run with: npm run check:rules   (it builds first, then imports the compiled rules from dist/)

import { test } from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { parseConfig } from "../dist/supplied/config.js";
import { evaluate } from "../dist/rules.js";

// loading same reference treasure board used by the game
const board = JSON.parse(
  readFileSync(
    new URL("../fixtures/board-reference.json", import.meta.url),
    "utf8",
  ),
);

const config = parseConfig("treasure", board);

// checking final move wall case
test("learner regression: a wall bump on the final move is rejected and does not lose the game", () => {

  // player have only 1 move left and standing above wall
  const state = Object.freeze({
    position: Object.freeze({ x: 1, y: 0 }),
    movesRemaining: 1,
    score: 0,
    collected: Object.freeze([]),
    status: "playing",
  });

  // keeping copy so I can check evaluate did not change input
  const before = JSON.stringify(state);

  // south will hit the wall from this position
  const result = evaluate(
    config,
    state,
    Object.freeze({
      type: "move",
      direction: "south",
    }),
  );

  // rejected move should not use last move or lose the game
  assert.deepStrictEqual(result, {
    accepted: false,
    reason: "WALL",
    state: {
      position: { x: 1, y: 0 },
      movesRemaining: 1,
      score: 0,
      collected: [],
      status: "playing",
    },
  });

  // also checking original input state stayed same
  assert.equal(
    JSON.stringify(state),
    before,
    "evaluate() must not mutate its input state",
  );
});