// ── Ship definitions ──

export type ShipName = 'carrier' | 'battleship' | 'cruiser' | 'submarine' | 'destroyer';

export interface ShipConfig {
  name: ShipName;
  size: number;
  label: string;
}

export const SHIPS: ShipConfig[] = [
  { name: 'carrier', size: 5, label: 'Carrier' },
  { name: 'battleship', size: 4, label: 'Battleship' },
  { name: 'cruiser', size: 3, label: 'Cruiser' },
  { name: 'submarine', size: 3, label: 'Submarine' },
  { name: 'destroyer', size: 2, label: 'Destroyer' },
];

// ── Board types ──

export const BOARD_SIZE = 10;

export type Orientation = 'horizontal' | 'vertical';

export interface Coordinate {
  row: number;
  col: number;
}

/** A ship that has been placed on a board */
export interface PlacedShip {
  name: ShipName;
  size: number;
  label: string;
  orientation: Orientation;
  start: Coordinate;
  hits: Set<string>; // stringified coords e.g. "3,4"
}

export type CellStatus = 'empty' | 'ship' | 'hit' | 'miss';

export interface Cell {
  row: number;
  col: number;
  status: CellStatus;
  shipName: ShipName | null;
}

export type Board = Cell[][];

// ── Game state ──

export type GamePhase = 'setup' | 'playing' | 'gameOver';
export type Turn = 'player' | 'ai';
export type Winner = 'player' | 'ai' | null;

export interface GameState {
  phase: GamePhase;
  turn: Turn;
  winner: Winner;
  playerBoard: Board;
  aiBoard: Board;
  playerShips: PlacedShip[];
  aiShips: PlacedShip[];
  /** Coordinates the AI has already attacked */
  aiAttackedCoords: Set<string>;
  /** Coordinates the player has already attacked */
  playerAttackedCoords: Set<string>;
}

// ── Helpers ──

export function coordKey(row: number, col: number): string {
  return `${row},${col}`;
}
