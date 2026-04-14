import {
  Board,
  BOARD_SIZE,
  Coordinate,
  Orientation,
  PlacedShip,
  coordKey,
} from './types';
import { getShipCoordinates, isShipSunk } from './board';

/** Check if a coordinate is within the board bounds */
export function isInBounds(coord: Coordinate): boolean {
  return (
    coord.row >= 0 &&
    coord.row < BOARD_SIZE &&
    coord.col >= 0 &&
    coord.col < BOARD_SIZE
  );
}

/** Check if a shot has already been fired at this coordinate */
export function isDuplicateShot(
  attackedCoords: Set<string>,
  target: Coordinate
): boolean {
  return attackedCoords.has(coordKey(target.row, target.col));
}

/** Check if a placement is within bounds (does not check overlap) */
export function isPlacementInBounds(
  start: Coordinate,
  size: number,
  orientation: Orientation
): boolean {
  const coords = getShipCoordinates(start, size, orientation);
  return coords.every(isInBounds);
}

/** Check if a placement overlaps with existing ships */
export function isPlacementOverlapping(
  board: Board,
  start: Coordinate,
  size: number,
  orientation: Orientation
): boolean {
  const coords = getShipCoordinates(start, size, orientation);
  return coords.some(
    ({ row, col }) => board[row][col].status !== 'empty'
  );
}

/** Count how many ships are still alive (not fully sunk) */
export function countAliveShips(ships: PlacedShip[]): number {
  return ships.filter((s) => !isShipSunk(s)).length;
}

/** Get the names of sunk ships */
export function getSunkShipNames(ships: PlacedShip[]): string[] {
  return ships.filter((s) => isShipSunk(s)).map((s) => s.label);
}

/** Validate that all standard ships are placed on the board */
export function allShipsPlaced(placedShips: PlacedShip[], requiredCount: number): boolean {
  return placedShips.length === requiredCount;
}
