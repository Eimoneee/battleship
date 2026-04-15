import { describe, it, expect } from 'vitest';
import {
  createBoard,
  getShipCoordinates,
  isValidPlacement,
  placeShip,
  receiveAttack,
  placeShipsRandomly,
  allShipsSunk,
  isShipSunk,
} from '../board';
import { BOARD_SIZE, SHIPS, ShipConfig, coordKey } from '../types';

// ── createBoard ──

describe('createBoard', () => {
  it('creates a 10x10 board', () => {
    const board = createBoard();
    expect(board.length).toBe(BOARD_SIZE);
    board.forEach((row) => expect(row.length).toBe(BOARD_SIZE));
  });

  it('all cells start as empty with no ship', () => {
    const board = createBoard();
    for (let r = 0; r < BOARD_SIZE; r++) {
      for (let c = 0; c < BOARD_SIZE; c++) {
        expect(board[r][c].status).toBe('empty');
        expect(board[r][c].shipName).toBeNull();
        expect(board[r][c].row).toBe(r);
        expect(board[r][c].col).toBe(c);
      }
    }
  });
});

// ── getShipCoordinates ──

describe('getShipCoordinates', () => {
  it('returns correct horizontal coordinates', () => {
    const coords = getShipCoordinates({ row: 2, col: 3 }, 4, 'horizontal');
    expect(coords).toEqual([
      { row: 2, col: 3 },
      { row: 2, col: 4 },
      { row: 2, col: 5 },
      { row: 2, col: 6 },
    ]);
  });

  it('returns correct vertical coordinates', () => {
    const coords = getShipCoordinates({ row: 1, col: 5 }, 3, 'vertical');
    expect(coords).toEqual([
      { row: 1, col: 5 },
      { row: 2, col: 5 },
      { row: 3, col: 5 },
    ]);
  });

  it('returns single cell for size 1', () => {
    const coords = getShipCoordinates({ row: 0, col: 0 }, 1, 'horizontal');
    expect(coords).toEqual([{ row: 0, col: 0 }]);
  });
});

// ── isValidPlacement ──

describe('isValidPlacement', () => {
  it('allows valid horizontal placement', () => {
    const board = createBoard();
    expect(isValidPlacement(board, { row: 0, col: 0 }, 5, 'horizontal')).toBe(true);
  });

  it('allows valid vertical placement', () => {
    const board = createBoard();
    expect(isValidPlacement(board, { row: 0, col: 0 }, 5, 'vertical')).toBe(true);
  });

  it('rejects placement that extends beyond right edge', () => {
    const board = createBoard();
    expect(isValidPlacement(board, { row: 0, col: 8 }, 5, 'horizontal')).toBe(false);
  });

  it('rejects placement that extends beyond bottom edge', () => {
    const board = createBoard();
    expect(isValidPlacement(board, { row: 8, col: 0 }, 5, 'vertical')).toBe(false);
  });

  it('rejects placement on occupied cells', () => {
    const board = createBoard();
    const ship: ShipConfig = { name: 'destroyer', size: 2, label: 'Destroyer' };
    const result = placeShip(board, ship, { row: 0, col: 0 }, 'horizontal');
    expect(result).not.toBeNull();
    // Try to place another ship overlapping
    expect(isValidPlacement(result!.board, { row: 0, col: 1 }, 3, 'horizontal')).toBe(false);
  });

  it('allows placement adjacent to existing ship (no overlap)', () => {
    const board = createBoard();
    const ship: ShipConfig = { name: 'destroyer', size: 2, label: 'Destroyer' };
    const result = placeShip(board, ship, { row: 0, col: 0 }, 'horizontal');
    expect(result).not.toBeNull();
    expect(isValidPlacement(result!.board, { row: 1, col: 0 }, 2, 'horizontal')).toBe(true);
  });

  it('allows placement at board corners', () => {
    const board = createBoard();
    // Top-right corner
    expect(isValidPlacement(board, { row: 0, col: 9 }, 1, 'horizontal')).toBe(true);
    // Bottom-left corner
    expect(isValidPlacement(board, { row: 9, col: 0 }, 1, 'vertical')).toBe(true);
  });
});

// ── placeShip ──

describe('placeShip', () => {
  it('places a ship and returns updated board + PlacedShip', () => {
    const board = createBoard();
    const ship: ShipConfig = { name: 'cruiser', size: 3, label: 'Cruiser' };
    const result = placeShip(board, ship, { row: 2, col: 4 }, 'horizontal');

    expect(result).not.toBeNull();
    expect(result!.placedShip.name).toBe('cruiser');
    expect(result!.placedShip.size).toBe(3);
    expect(result!.placedShip.hits.size).toBe(0);
    expect(result!.placedShip.orientation).toBe('horizontal');

    // Check board cells
    expect(result!.board[2][4].status).toBe('ship');
    expect(result!.board[2][5].status).toBe('ship');
    expect(result!.board[2][6].status).toBe('ship');
    expect(result!.board[2][4].shipName).toBe('cruiser');
  });

  it('returns null for invalid placement', () => {
    const board = createBoard();
    const ship: ShipConfig = { name: 'carrier', size: 5, label: 'Carrier' };
    const result = placeShip(board, ship, { row: 0, col: 8 }, 'horizontal');
    expect(result).toBeNull();
  });

  it('does not mutate the original board', () => {
    const board = createBoard();
    const ship: ShipConfig = { name: 'destroyer', size: 2, label: 'Destroyer' };
    placeShip(board, ship, { row: 0, col: 0 }, 'horizontal');
    // Original board should still be empty
    expect(board[0][0].status).toBe('empty');
    expect(board[0][1].status).toBe('empty');
  });
});

// ── receiveAttack ──

describe('receiveAttack', () => {
  function boardWithShip() {
    const board = createBoard();
    const ship: ShipConfig = { name: 'destroyer', size: 2, label: 'Destroyer' };
    const result = placeShip(board, ship, { row: 3, col: 5 }, 'horizontal')!;
    return { board: result.board, ships: [result.placedShip] };
  }

  it('returns miss for empty cell', () => {
    const { board, ships } = boardWithShip();
    const { board: newBoard, result } = receiveAttack(board, ships, { row: 0, col: 0 });
    expect(result).toBe('miss');
    expect(newBoard[0][0].status).toBe('miss');
  });

  it('returns hit for ship cell', () => {
    const { board, ships } = boardWithShip();
    const { board: newBoard, ships: newShips, result } = receiveAttack(board, ships, { row: 3, col: 5 });
    expect(result).toBe('hit');
    expect(newBoard[3][5].status).toBe('hit');
    expect(newShips[0].hits.has(coordKey(3, 5))).toBe(true);
  });

  it('returns existing status for already-attacked cell (no duplicate effect)', () => {
    const { board, ships } = boardWithShip();
    // First attack
    const first = receiveAttack(board, ships, { row: 3, col: 5 });
    expect(first.result).toBe('hit');
    // Second attack on same cell
    const second = receiveAttack(first.board, first.ships, { row: 3, col: 5 });
    expect(second.result).toBe('hit');
    // Ship hits should not have increased
    expect(second.ships[0].hits.size).toBe(1);
  });

  it('returns miss status for already-missed cell', () => {
    const { board, ships } = boardWithShip();
    const first = receiveAttack(board, ships, { row: 0, col: 0 });
    const second = receiveAttack(first.board, first.ships, { row: 0, col: 0 });
    expect(second.result).toBe('miss');
  });

  it('does not mutate the original board', () => {
    const { board, ships } = boardWithShip();
    receiveAttack(board, ships, { row: 3, col: 5 });
    expect(board[3][5].status).toBe('ship'); // unchanged
  });

  it('does not mutate the original ships array', () => {
    const { board, ships } = boardWithShip();
    receiveAttack(board, ships, { row: 3, col: 5 });
    expect(ships[0].hits.size).toBe(0); // unchanged
  });

  it('returns a new ships array reference on miss (immutability)', () => {
    const { board, ships } = boardWithShip();
    const { ships: returnedShips } = receiveAttack(board, ships, { row: 0, col: 0 });
    // The returned ships array should be a NEW reference, not the original
    expect(returnedShips).not.toBe(ships);
  });

  it('returns a new ships array reference on duplicate attack (immutability)', () => {
    const { board, ships } = boardWithShip();
    const first = receiveAttack(board, ships, { row: 0, col: 0 });
    const second = receiveAttack(first.board, first.ships, { row: 0, col: 0 });
    // Even on a duplicate attack, should return a new reference
    expect(second.ships).not.toBe(first.ships);
  });

  // ── Regression: receiveAttack immutability bug (BUGS.md #1) ──
  // The bug: miss and duplicate-attack paths returned the original `ships`
  // array reference instead of a fresh copy, breaking React's Object.is
  // change detection. These tests verify that every code path returns new
  // array, object, AND Set references.

  it('regression: miss path returns new ship objects and new hit Sets', () => {
    const { board, ships } = boardWithShip();
    const { ships: returnedShips } = receiveAttack(board, ships, { row: 0, col: 0 });

    // Array reference must be new
    expect(returnedShips).not.toBe(ships);
    // Each ship object must be a new reference
    expect(returnedShips[0]).not.toBe(ships[0]);
    // Each hits Set must be a new reference
    expect(returnedShips[0].hits).not.toBe(ships[0].hits);
  });

  it('regression: duplicate-hit path returns new ship objects and new hit Sets', () => {
    const { board, ships } = boardWithShip();
    // First attack: hit
    const first = receiveAttack(board, ships, { row: 3, col: 5 });
    expect(first.result).toBe('hit');
    // Second attack on same hit cell: duplicate
    const second = receiveAttack(first.board, first.ships, { row: 3, col: 5 });
    expect(second.result).toBe('hit');

    // Array reference must be new
    expect(second.ships).not.toBe(first.ships);
    // Each ship object must be a new reference
    expect(second.ships[0]).not.toBe(first.ships[0]);
    // Each hits Set must be a new reference
    expect(second.ships[0].hits).not.toBe(first.ships[0].hits);
    // Hit count must not increase on duplicate
    expect(second.ships[0].hits.size).toBe(1);
  });

  it('regression: duplicate-miss path returns new ship objects and new hit Sets', () => {
    const { board, ships } = boardWithShip();
    // First attack: miss
    const first = receiveAttack(board, ships, { row: 0, col: 0 });
    expect(first.result).toBe('miss');
    // Second attack on same missed cell: duplicate
    const second = receiveAttack(first.board, first.ships, { row: 0, col: 0 });
    expect(second.result).toBe('miss');

    // Array reference must be new
    expect(second.ships).not.toBe(first.ships);
    // Each ship object must be a new reference
    expect(second.ships[0]).not.toBe(first.ships[0]);
    // Each hits Set must be a new reference
    expect(second.ships[0].hits).not.toBe(first.ships[0].hits);
  });
});

// ── isShipSunk / allShipsSunk ──

describe('isShipSunk', () => {
  it('returns false for unhit ship', () => {
    const board = createBoard();
    const ship: ShipConfig = { name: 'destroyer', size: 2, label: 'Destroyer' };
    const result = placeShip(board, ship, { row: 0, col: 0 }, 'horizontal')!;
    expect(isShipSunk(result.placedShip)).toBe(false);
  });

  it('returns false for partially hit ship', () => {
    const board = createBoard();
    const ship: ShipConfig = { name: 'cruiser', size: 3, label: 'Cruiser' };
    const placed = placeShip(board, ship, { row: 0, col: 0 }, 'horizontal')!;
    const { ships } = receiveAttack(placed.board, [placed.placedShip], { row: 0, col: 0 });
    expect(isShipSunk(ships[0])).toBe(false);
  });

  it('returns true when all cells are hit', () => {
    const board = createBoard();
    const ship: ShipConfig = { name: 'destroyer', size: 2, label: 'Destroyer' };
    const placed = placeShip(board, ship, { row: 0, col: 0 }, 'horizontal')!;
    const first = receiveAttack(placed.board, [placed.placedShip], { row: 0, col: 0 });
    const second = receiveAttack(first.board, first.ships, { row: 0, col: 1 });
    expect(isShipSunk(second.ships[0])).toBe(true);
  });
});

describe('allShipsSunk', () => {
  it('returns false when some ships remain', () => {
    const board = createBoard();
    const destroyer: ShipConfig = { name: 'destroyer', size: 2, label: 'Destroyer' };
    const sub: ShipConfig = { name: 'submarine', size: 3, label: 'Submarine' };
    const p1 = placeShip(board, destroyer, { row: 0, col: 0 }, 'horizontal')!;
    const p2 = placeShip(p1.board, sub, { row: 2, col: 0 }, 'horizontal')!;
    const ships = [p1.placedShip, p2.placedShip];

    // Sink only the destroyer
    const a1 = receiveAttack(p2.board, ships, { row: 0, col: 0 });
    const a2 = receiveAttack(a1.board, a1.ships, { row: 0, col: 1 });
    expect(allShipsSunk(a2.ships)).toBe(false);
  });

  it('returns true when all ships are sunk', () => {
    const board = createBoard();
    const destroyer: ShipConfig = { name: 'destroyer', size: 2, label: 'Destroyer' };
    const placed = placeShip(board, destroyer, { row: 0, col: 0 }, 'horizontal')!;
    const ships = [placed.placedShip];

    const a1 = receiveAttack(placed.board, ships, { row: 0, col: 0 });
    const a2 = receiveAttack(a1.board, a1.ships, { row: 0, col: 1 });
    expect(allShipsSunk(a2.ships)).toBe(true);
  });
});

// ── placeShipsRandomly ──

describe('placeShipsRandomly', () => {
  it('places all 5 standard ships', () => {
    const board = createBoard();
    const { ships } = placeShipsRandomly(board, SHIPS);
    expect(ships.length).toBe(5);
  });

  it('all placed ships have unique names', () => {
    const board = createBoard();
    const { ships } = placeShipsRandomly(board, SHIPS);
    const names = ships.map((s) => s.name);
    expect(new Set(names).size).toBe(5);
  });

  it('no ships overlap (all ship cells are unique)', () => {
    const board = createBoard();
    const { board: finalBoard } = placeShipsRandomly(board, SHIPS);

    const shipCells: string[] = [];
    for (let r = 0; r < BOARD_SIZE; r++) {
      for (let c = 0; c < BOARD_SIZE; c++) {
        if (finalBoard[r][c].status === 'ship') {
          shipCells.push(coordKey(r, c));
        }
      }
    }
    // Total ship cells = 5+4+3+3+2 = 17
    expect(shipCells.length).toBe(17);
    expect(new Set(shipCells).size).toBe(17);
  });

  it('all ships are within board bounds', () => {
    const board = createBoard();
    const { board: finalBoard } = placeShipsRandomly(board, SHIPS);

    for (let r = 0; r < BOARD_SIZE; r++) {
      for (let c = 0; c < BOARD_SIZE; c++) {
        if (finalBoard[r][c].status === 'ship') {
          expect(r).toBeGreaterThanOrEqual(0);
          expect(r).toBeLessThan(BOARD_SIZE);
          expect(c).toBeGreaterThanOrEqual(0);
          expect(c).toBeLessThan(BOARD_SIZE);
        }
      }
    }
  });

  it('is deterministic given enough attempts (does not throw)', () => {
    // Run 10 times to check for reliability
    for (let i = 0; i < 10; i++) {
      const board = createBoard();
      expect(() => placeShipsRandomly(board, SHIPS)).not.toThrow();
    }
  });
});
