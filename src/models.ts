// OWNED BY YOU. Precise state and action types, and the invariants they must keep.
//
// These are deliberately EMPTY, compilable shapes so the page can boot before you start.
// Replace them with precise types for your chosen route (see GAME-CONTRACT.md), for example
// field names, literal unions for the permitted actions and statuses, and readonly fields.
// Write each invariant as a comment beside the field it protects.


/** The game state your rules return and the page paints. TODO: name every field. */
// this holds the current state of treasure game

export interface GameState {
  readonly position: { readonly x: number; readonly y: number };

  // invariant: moves remaining should never go below 0
  readonly movesRemaining: number;

  readonly score: number;

  // ids of treasures already collected
  readonly collected: readonly string[];

  readonly status: "playing" | "won" | "lost";
}

// action allowed from player
export interface GameAction {
  readonly type: "move";
  readonly direction: "east" | "west" | "north" | "south";
}

// result coming back everytime evaluate() is called
export interface RuleResult {
  readonly accepted: boolean;
  readonly reason: string | null;
  readonly state: GameState;
}
