# Project 2 evidence: playable TypeScript game

Owned by you. Write, speak, annotate or record each response; a pair shares the artifact but gives two
individual responses. Record observations you actually made, not what you expected to see.

Learner id (synthetic, e.g. `learner-01`): ______  Pair/team id (e.g. `p2-team-a`): ______
Genre route chosen in `src/genre.ts` (`treasure` / `range`) and the game identity kept from your brief: Treasure

## 1. Plan check (Thursday PM, minute 0-20)
- Brief, minimum slice and acceptance examples brought from W2.10:I chose the Treasure Hunt route. The minimum playable slice is to start the game, move around the board, reject invalid moves, collect the treasure, reach the exit and finish the game. Acceptance examples cover the initial state, accepted/rejected moves, progress such as collecting treasure, and winning the game.

- The seven outcomes and which owned file delivers each:
    Typed models → src/models.ts
    Core logic → src/rules.ts and tests/learner.test.mjs
    Browser lifecycle → src/app.ts / browser integration
    API loading and failures → src/api.ts
    Debugging → src/rules.ts and tests/learner.test.mjs
    Event → telemetry/event helper and /events.html
    Release → build/release/run process

## 2. Typed models (acceptance 1)
- Field names, permitted actions and one invariant (quote `src/models.ts`):
* Fields: position, movesRemaining, score, collected, status.
* Permitted action: move in north, south, east or west direction.
Invariant: movesRemaining must never be negative.

- Incompatible value you tried, the compiler diagnostic (code + message), and the restored valid source:

What I did : I added an invariant saying movesRemaining should never be negative. Then I intentionally changed its type from number to String to test TypeScript.

What Happened : TypeScript caught the mistake and gave TS2322, because the game was providing a number, but I had told it to expect a String. Then I changed it back to number.


Intentional incompatible type: `readonly movesRemaining: String;`

Compiler diagnostic:
TS2322: Type 'number' is not assignable to type 'String'.

Restored valid source:
`readonly movesRemaining: number; // Invariant: must never be negative.`

## 3. Core logic (acceptance 2)
- `npm run check:rules` result (first red run, then green): First run: pass 0, fail 14, skipped 6.
Final run: pass 14, fail 0, skipped 6.

- Your changed-input regression: before-state, action, expected result worked out by hand **before** running:

    Before-state: player has one move remaining and is next  to a wall.

    Action: player attempts to move into the wall.
    Expected: action is rejected, state stays unchanged, one move remains, and the game stays playing.

- Evidence that inputs are unchanged and invalid/completed actions are rejected: F03 and F04 confirm wall/edge moves are rejected with unchanged state. F09A and F09B confirm actions after win/loss are rejected. F10A and F10B confirm invalid actions are rejected.

    First run (before starting) -> In the original starter code, all Treasure Hunt tests failed because the game rules were not implemented yet.

    Last run (after completion) -> My test checks what happens when the player has only one move left and tries to move into a wall. The move should be rejected, so the remaining move should not be used and the player should not lose the game. The test passed.

## 4. Checkpoints
- Minute 120: start / accepted / rejected checks you can show: Initial state works; valid moves are accepted, and invalid moves such as hitting a wall or board edge are rejected correctly.
- Minute 180: one browser action rendered from returned state; the remaining handoff:A player move is processed through evaluate() and the returned state can be rendered in the browser. Remaining work: complete the browser/UI integration.
- Minute 270 (midpoint, about 60%): what is complete, what remains, support requested:Game state, movement, treasure collection, scoring, win/loss rules, and rule tests are complete. 14 tests pass, 0 fail. Remaining: finish browser integration and final checks. Support requested: help validating the UI/handoff requirements.

## 5. Browser lifecycle (acceptance 3)

Public start → progress → finish → fresh restart: Started the game in the browser. The initial state was (0,0) with 6 moves remaining. I moved East and the page updated to (1,0) with 5 moves remaining and status playing. 

In short :
 Start: (0,0), 6 moves, score 0, status playing.
 Progress: Played East → East → South → South.
 Finish: Reached (2,2), collected t1, score 10, 2 moves remaining, status won.
 Fresh restart: State reset to (0,0), 6 moves, score 0, no treasure, status playing.


## 6. API loading and failure (acceptance 4)
- Loading observed before response (how): Ran npm start -- --fault=slow. The API response was delayed by about 1.5 seconds (1508 ms), allowing the loading state to be observed.
- Success message: Game data verified
- HTTP failure: npm start -- --fault=http → Game data request failed: HTTP 503
- Malformed JSON :npm start -- --fault=malformed → Game data is malformed: the response is not valid JSON
- Unexpected definition : npm start -- --fault=unexpected → Game data rejected: Unexpected game definition: this package supports only the fixed reference definition
- Failed reload kept the last confirmed session (state before and after): 
 Before: (1,0), 5 moves, score 0, no treasure, status playing.
 Started the server using npm start -- --fault=http and selected Reload game data. The page displayed Game data request failed: HTTP 503.
 After: state remained (1,0), 5 moves, score 0, no treasure, status playing.

## 7. Debugging (acceptance 5)
- Reproducible failing behaviour (input and observed result): Before implementation, npm run check:rules gave 0 passed, 14 failed because initialState() and evaluate() were not implemented and the learner regression test was not written.

- Responsible boundary and the narrow correction: Implemented the Treasure Hunt game state and rules in rules.ts, including movement validation, walls/edges, treasure collection, scoring and win/loss handling.

- Same regression failing before / passing after (paste both runs):

    Before: the supplied learner regression placeholder failed because the changed-input regression had not yet been written.

    After: learner regression: a wall bump on the final move is rejected and does not lose the game

- Diagnostic variant requested? (yes/no; when; in which preserved copy): No 

## 8. Event (acceptance 6)
- Displayed run ID, sequence, action, acceptance: run-63282f4e | 1 | east | accepted

- Saved event-view row (paste the row text before stopping theC:\Program Files\nodejs\node.exe collector):
'''
2026-11-27T14:50:31.084Z
run-63282f4e
1
east
accepted
{"position":{"x":0,"y":0},"movesRemaining":6,"score":0,"collected":[],"status":"playing"}
{"position":{"x":1,"y":0},"movesRemaining":5,"score":0,"collected":[],"status":"playing"}
'''

- Comparison of the row's before/after with the page: The event matches the browser state. Before the action the player was at (0,0) with 6 moves. After East, the player was at (1,0) with 5 moves, score 0, no treasure collected, and status playing.


## 9. Release (acceptance 7)
- `npm test` result: Passed successfully. Rule tests: 14 passed, 0 failed, 6 skipped. Browser tests: 10 passed, 0 failed.

- Release name, `pack` and `verify` output, `release.json` retained at:
 Release name: playable-01
 Pack: Packed release playable-01 (treasure): 47 files
 Verify: Release playable-01 verified: 47 files match release.json (SHA-256)
 release.json: D:\Learnings\SWE\Week_2\starter\releases\playable-01\release.json

- `P2_URL=http://127.0.0.1:4182 npm run check:browser` result against the running release: 10 browser tests passed, 0 failed (6.0s). This verified lifecycle, rejected actions, API failures, event recording, collector failure and failed-reload state preservation against the running release.

- Source vs artifact vs process: what each was in your run, and the accurate scope label (local only):Source:

    Working TypeScript project in starter\starter.
    Artifact: Named local release playable-01, including compiled browser code, supplied API/game data and release.json.
    Process: python ../releases/playable-01/serve.py, running as P2 (playable-01) on port 4182.
    Scope: Local release only, not a container, Kubernetes, cloud or BP deployment.

## 10. Individual responses
- Changed invalid or completion input: prediction from the brief, execution, actual result: 

    Prediction: With one move remaining, attempting to move into a wall should be rejected. The move should not be consumed and the game should remain playing.

    Execution: I added a learner regression test for a wall bump on the final move and ran npm run check:rules.
    
    Actual result: The test passed. The wall move was rejected, the state remained unchanged, one move remained, and the player did not lose.

- Public-start trace and one bounded change you made yourself:

    Public-start trace: Started at (0,0) with 6 moves, score 0 and status playing. Played East → East → South → South, reached (2,2), collected t1, scored 10 and finished with status won. Restart returned the state to (0,0), 6 moves, score 0 and status playing.
    
    Bounded change: I implemented and tested the specific rule that a rejected wall move does not consume the player's final move or cause a loss.

## 11. Assistance and status
- Supplied examples/hints/checkpoints reused (name them):

    Used the supplied GAME-CONTRACT.md/reference fixtures, starter project, tests/fixtures.test.mjs, browser acceptance tests, supplied --fault modes, local /events.html event view, and supplied tools/release.py release workflow.

- AI assistance used:

    - README.md: created with the help of an AI tool.
    - evidence.md: an AI tool was used to format the content. The observations, results and responses recorded here are my own.

- Status per outcome: demonstrated independently / demonstrated with a prompt / completed with guided support / not yet demonstrated:

    - Typed models → demonstrated independently
    - Core logic → demonstrated independently
    - Browser lifecycle → demonstrated independently
    - API loading/failure → demonstrated independently
    - Debugging/regression → completed with guided support
    - Event evidence → completed with guided support
    - Local release → demonstrated independently

- Environment blocked (separately, with what was blocked):
Initially, npm test could not run the browser tests because the Playwright Chromium executable was missing. After installing Chromium with npx playwright install chromium, the environment issue was resolved. Final browser result: 10 passed, 0 failed.

- Next in-class revisit:
Revisit how models.ts, rules.ts, api.ts, browser rendering, tests and event telemetry connect together, so I can explain the complete flow independently without guided support.