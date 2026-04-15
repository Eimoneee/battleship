import {
  Board,
  BOARD_SIZE,
  Cell,
  Coordinate,
  CellStatus,
  Orientation,
  PlacedShip,
  ShipConfig,
  coordKey,
} from './types';

/** Create a fresh 10×10 board with all cells empty */
export function createBoard(): Board {
  const board: Board = [];
  for (let row = 0; row < BOARD_SIZE; row++) {
    const rowCells: Cell[] = [];
    for (let col = 0; col < BOARD_SIZE; col++) {
      rowCells.push({ row, col, status: 'empty', shipName: null });
    }
    board.push(rowCells);
  }
  return board;
}

/** Get all coordinates a ship would occupy */
export function getShipCoordinates(
  start: Coordinate,
  size: number,
  orientation: Orientation
): Coordinate[] {
  const coords: Coordinate[] = [];
  for (let i = 0; i < size; i++) {
    coords.push({
      row: orientation === 'vertical' ? start.row + i : start.row,
      col: orientation === 'horizontal' ? start.col + i : start.col,
    });
  }
  return coords;
}

/** Check if a ship placement is valid (in bounds and no overlap) */
export function isValidPlacement(
  board: Board,
  start: Coordinate,
  size: number,
  orientation: Orientation
): boolean {
  const coords = getShipCoordinates(start, size, orientation);
  return coords.every(
    ({ row, col }) =>
      row >= 0 &&
      row < BOARD_SIZE &&
      col >= 0 &&
      col < BOARD_SIZE &&
      board[row][col].status === 'empty'
  );
}

/** Place a ship on the board. Returns updated board + PlacedShip, or null if invalid. */
export function placeShip(
  board: Board,
  ship: ShipConfig,
  start: Coordinate,
  orientation: Orientation
): { board: Board; placedShip: PlacedShip } | null {
  if (!isValidPlacement(board, start, ship.size, orientation)) {
    return null;
  }

  const newBoard = board.map((row) => row.map((cell) => ({ ...cell })));
  const coords = getShipCoordinates(start, ship.size, orientation);
  for (const { row, col } of coords) {
    newBoard[row][col].status = 'ship';
    newBoard[row][col].shipName = ship.name;
  }

  const placedShip: PlacedShip = {
    name: ship.name,
    size: ship.size,
    label: ship.label,
    orientation,
    start,
    hits: new Set<string>(),
  };

  return { board: newBoard, placedShip };
}

/** Attack a cell. Returns the updated board and the result status. */
export function receiveAttack(
  board: Board,
  ships: PlacedShip[],
  target: Coordinate
): { board: Board; ships: PlacedShip[]; result: CellStatus } {
  const { row, col } = target;

  if (row < 0 || row >= BOARD_SIZE || col < 0 || col >= BOARD_SIZE) {
    throw new RangeError(
      `Attack coordinate (${row}, ${col}) is out of bounds. Must be within 0–${BOARD_SIZE - 1}.`
    );
  }
  const newBoard = board.map((r) => r.map((cell) => ({ ...cell })));
  const cell = newBoard[row][col];

  if (cell.status === 'hit' || cell.status === 'miss') {
    const newShips = ships.map((s) => ({ ...s, hits: new Set(s.hits) }));
    return { board: newBoard, ships: newShips, result: cell.status };
  }

  if (cell.status === 'ship') {
    cell.status = 'hit';
    const newShips = ships.map((s) => ({
      ...s,
      hits: new Set(s.hits),
    }));
    const hitShip = newShips.find((s) => s.name === cell.shipName);
    if (hitShip) {
      hitShip.hits.add(coordKey(row, col));
    }
    return { board: newBoard, ships: newShips, result: 'hit' };
  }

  // empty cell → miss
  cell.status = 'miss';
  const newShipsMiss = ships.map((s) => ({ ...s, hits: new Set(s.hits) }));
  return { board: newBoard, ships: newShipsMiss, result: 'miss' };
}

/** Randomly place all ships on a board (used for AI) */
export function placeShipsRandomly(
  board: Board,
  shipConfigs: ShipConfig[]
): { board: Board; ships: PlacedShip[] } {
  let currentBoard = board.map((row) => row.map((cell) => ({ ...cell })));
  const ships: PlacedShip[] = [];

  for (const config of shipConfigs) {
    let placed = false;
    let attempts = 0;
    while (!placed && attempts < 1000) {
      const orientation: Orientation = Math.random() < 0.5 ? 'horizontal' : 'vertical';
      const row = Math.floor(Math.random() * BOARD_SIZE);
      const col = Math.floor(Math.random() * BOARD_SIZE);
      const result = placeShip(currentBoard, config, { row, col }, orientation);
      if (result) {
        currentBoard = result.board;
        ships.push(result.placedShip);
        placed = true;
      }
      attempts++;
    }
    if (!placed) {
      throw new Error(`Failed to place ship: ${config.name}`);
    }
  }

  return { board: currentBoard, ships };
}

/** Check if all ships are sunk */
export function allShipsSunk(ships: PlacedShip[]): boolean {
  return ships.every((ship) => ship.hits.size >= ship.size);
}

/** Check if a ship is fully sunk */
export function isShipSunk(ship: PlacedShip): boolean {
  return ship.hits.size >= ship.size;
}
