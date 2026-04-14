import { BOARD_SIZE, Coordinate, coordKey } from './types';

/**
 * AI strategy: Hunt & Target
 *
 * - HUNT mode: pick random cells (checkerboard pattern for efficiency)
 * - TARGET mode: when a hit is found, attack adjacent cells
 */
export interface AIState {
  /** Cells we've already attacked */
  attackedCoords: Set<string>;
  /** Queue of high-priority targets (adjacent to hits) */
  targetQueue: Coordinate[];
}

export function createAIState(): AIState {
  return {
    attackedCoords: new Set<string>(),
    targetQueue: [],
  };
}

/** After a hit, add adjacent cells to the target queue */
export function registerHit(state: AIState, coord: Coordinate): AIState {
  const newState: AIState = {
    attackedCoords: new Set(state.attackedCoords),
    targetQueue: [...state.targetQueue],
  };

  const adjacent: Coordinate[] = [
    { row: coord.row - 1, col: coord.col },
    { row: coord.row + 1, col: coord.col },
    { row: coord.row, col: coord.col - 1 },
    { row: coord.row, col: coord.col + 1 },
  ];

  for (const adj of adjacent) {
    const key = coordKey(adj.row, adj.col);
    if (
      adj.row >= 0 &&
      adj.row < BOARD_SIZE &&
      adj.col >= 0 &&
      adj.col < BOARD_SIZE &&
      !newState.attackedCoords.has(key) &&
      !newState.targetQueue.some((t) => t.row === adj.row && t.col === adj.col)
    ) {
      newState.targetQueue.push(adj);
    }
  }

  return newState;
}

/** Choose the next cell to attack */
export function chooseTarget(state: AIState): { coord: Coordinate; newState: AIState } {
  const newState: AIState = {
    attackedCoords: new Set(state.attackedCoords),
    targetQueue: [...state.targetQueue],
  };

  // TARGET mode: try cells adjacent to previous hits
  while (newState.targetQueue.length > 0) {
    const candidate = newState.targetQueue.shift()!;
    const key = coordKey(candidate.row, candidate.col);
    if (!newState.attackedCoords.has(key)) {
      newState.attackedCoords.add(key);
      return { coord: candidate, newState };
    }
  }

  // HUNT mode: pick a random unattacked cell (checkerboard pattern first)
  const candidates: Coordinate[] = [];
  for (let row = 0; row < BOARD_SIZE; row++) {
    for (let col = 0; col < BOARD_SIZE; col++) {
      if ((row + col) % 2 === 0 && !newState.attackedCoords.has(coordKey(row, col))) {
        candidates.push({ row, col });
      }
    }
  }

  // Fallback: if checkerboard cells exhausted, use all remaining
  if (candidates.length === 0) {
    for (let row = 0; row < BOARD_SIZE; row++) {
      for (let col = 0; col < BOARD_SIZE; col++) {
        if (!newState.attackedCoords.has(coordKey(row, col))) {
          candidates.push({ row, col });
        }
      }
    }
  }

  if (candidates.length === 0) {
    throw new Error('No available cells to attack');
  }

  const idx = Math.floor(Math.random() * candidates.length);
  const chosen = candidates[idx];
  newState.attackedCoords.add(coordKey(chosen.row, chosen.col));
  return { coord: chosen, newState };
}
