// OWNED BY YOU. Request the game data, separate HTTP and JSON failures, and call parseConfig.
//
// Route: GET /api/boards/reference (treasure) or GET /api/ranges/reference (range), same origin.
// Report each failure kind with its own message: network/HTTP failure, malformed JSON, and an
// unexpected definition (parseConfig throws ConfigError). Transport problems are not game status.

import { GENRE } from "./genre.js";
import { ConfigError, parseConfig, type ConfigFor } from "./supplied/config.js";

// selecting API based on selected game
const ROUTE = GENRE === "treasure" ? "/api/boards/reference" : "/api/ranges/reference";

export type LoadFailureKind = "network" | "http" | "malformed" | "unexpected";

// common error type so we can know what kind of api error happened
export class GameDataError extends Error {
  constructor(
    readonly kind: LoadFailureKind,
    message: string,
  ) {
    super(message);
    this.name = "GameDataError";
  }
}

// load and check game data from server
export async function loadConfig(): Promise<ConfigFor<typeof GENRE>> {
  let response: Response;

  try {
    response = await fetch(ROUTE, {
      headers: { Accept: "application/json" },
    });
  } catch {
    // server/network itself could not be reached
    throw new GameDataError(
      "network",
      "Game data request failed: the server could not be reached",
    );
  }

  // request reached server but response is not successful
  if (!response.ok) {
    throw new GameDataError(
      "http",
      `Game data request failed: HTTP ${response.status}`,
    );
  }

  let data: unknown;

  try {
    data = await response.json();
  } catch {
    // response came but it was not proper JSON
    throw new GameDataError(
      "malformed",
      "Game data is malformed: the response is not valid JSON",
    );
  }

  try {
    // final check that received data is correct game definition
    return parseConfig(GENRE, data);
  } catch (e) {
    if (e instanceof ConfigError) {
      throw new GameDataError(
        "unexpected",
        `Game data rejected: ${e.message}`,
      );
    }

    throw e;
  }
}