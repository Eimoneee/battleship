import { describe, it, expect } from 'vitest';
import {
  isInBounds,
  isDuplicateShot,
  isPlacementInBounds,
  isPlacementOverlapping,
  countAliveShips,
  getSunkShipNames,
  allShipsPlaced,
} from '../rules';
import { createBoard, placeShip, receiveAttack } from '../board';
import { coordKey, ShipConfig } from '../types';

describe('isInBounds', () => {
  it('returns true for valid coordinates', () => {
    expect(isInBounds({ row: 0, col: 0 })).toBe(true);
    expect(isInBounds({ row: 9, col: 9 })).toBe(true);
    expect(isInBounds({ row: 5, col: 5 })).toBe(true);
  });

  it('returns false for out-of-bounds coordinates', () => {
    expect(isInBounds({ row: -1, col: 0 })).toBe(false);
    expect(isInBounds({ row: 0, col: -1 })).toBe(false);
    expect(isInBounds({ row: 10, col: 0 })).toBe(false);
    expect(isInBounds({ row: 0, col: 10 })).toBe(false);
  });
});

describe('isDuplicateShot', () => {
  it('returns false for a new shot', () => {
    const attacked = new Set<string>();
    expect(isDuplicateShot(attacked, { row: 3, col: 4 })).toBe(false);
  });

  it('returns true for a repeated shot', () => {
    const attacked = new Set([coordKey(3, 4)]);
    expect(isDuplicateShot(attacked, { row: 3, col: 4 })).toBe(true);
  });

  it('distinguishes between different coordinates', () => {
    const attacked = new Set([coordKey(3, 4)]);
    expect(isDuplicateShot(attacked, { row: 4, col: 3 })).toBe(false);
  });
});

describe('isPlacementInBounds', () => {
  it('returns true for placement fully within board', () => {
    expect(isPlacementInBounds({ row: 0, col: 0 }, 5, 'horizontal')).toBe(true);
    expect(isPlacementInBounds({ row: 0, col: 0 }, 5, 'vertical')).toBe(true);
  });

  it('returns false for horizontal placement off right edge', () => {
    expect(isPlacementInBounds({ row: 0, col: 7 }, 5, 'horizontal')).toBe(false);
  });

  it('returns false for vertical placement off bottom edge', () => {
    expect(isPlacementInBounds({ row: 7, col: 0 }, 5, 'vertical')).toBe(false);
  });

  it('returns true for placement at the edge (just fits)', () => {
    expect(isPlacementInBounds({ row: 0, col: 5 }, 5, 'horizontal')).toBe(true);
    expect(isPlacementInBounds({ row: 5, col: 0 }, 5, 'vertical')).toBe(true);
  });
});

describe('isPlacementOverlapping', () => {
  it('returns false on empty board', () => {
    const board = createBoard();
    expect(isPlacementOverlapping(board, { row: 0, col: 0 }, 3, 'horizontal')).toBe(false);
  });

  it('returns true when overlapping existing ship', () => {
    const board = createBoard();
    const ship: ShipConfig = { name: 'destroyer', size: 2, label: 'Destroyer' };
    const result = placeShip(board, ship, { row: 0, col: 0 }, 'horizontal')!;
    expect(isPlacementOverlapping(result.board, { row: 0, col: 1 }, 3, 'horizontal')).toBe(true);
  });

  it('returns false when adjacent but not overlapping', () => {
    const board = createBoard();
    const ship: ShipConfig = { name: 'destroyer', size: 2, label: 'Destroyer' };
    const result = placeShip(board, ship, { row: 0, col: 0 }, 'horizontal')!;
    expect(isPlacementOverlapping(result.board, { row: 1, col: 0 }, 3, 'horizontal')).toBe(false);
  });
});

describe('countAliveShips', () => {
  it('returns total count when no ships are sunk', () => {
    const board = createBoard();
    const ship: ShipConfig = { name: 'destroyer', size: 2, label: 'Destroyer' };
    const sub: ShipConfig = { name: 'submarine', size: 3, label: 'Submarine' };
    const p1 = placeShip(board, ship, { row: 0, col: 0 }, 'horizontal')!;
    const p2 = placeShip(p1.board, sub, { row: 2, col: 0 }, 'horizontal')!;
    expect(countAliveShips([p1.placedShip, p2.placedShip])).toBe(2);
  });

  it('returns reduced count when one ship is sunk', () => {
    const board = createBoard();
    const ship: ShipConfig = { name: 'destroyer', size: 2, label: 'Destroyer' };
    const sub: ShipConfig = { name: 'submarine', size: 3, label: 'Submarine' };
    const p1 = placeShip(board, ship, { row: 0, col: 0 }, 'horizontal')!;
    const p2 = placeShip(p1.board, sub, { row: 2, col: 0 }, 'horizontal')!;
    const ships = [p1.placedShip, p2.placedShip];

    const a1 = receiveAttack(p2.board, ships, { row: 0, col: 0 });
    const a2 = receiveAttack(a1.board, a1.ships, { row: 0, col: 1 });
    expect(countAliveShips(a2.ships)).toBe(1);
  });
});

describe('getSunkShipNames', () => {
  it('returns empty array when no ships are sunk', () => {
    const board = createBoard();
    const ship: ShipConfig = { name: 'destroyer', size: 2, label: 'Destroyer' };
    const result = placeShip(board, ship, { row: 0, col: 0 }, 'horizontal')!;
    expect(getSunkShipNames([result.placedShip])).toEqual([]);
  });

  it('returns sunk ship names', () => {
    const board = createBoard();
    const ship: ShipConfig = { name: 'destroyer', size: 2, label: 'Destroyer' };
    const placed = placeShip(board, ship, { row: 0, col: 0 }, 'horizontal')!;
    const a1 = receiveAttack(placed.board, [placed.placedShip], { row: 0, col: 0 });
    const a2 = receiveAttack(a1.board, a1.ships, { row: 0, col: 1 });
    expect(getSunkShipNames(a2.ships)).toEqual(['Destroyer']);
  });
});

describe('allShipsPlaced', () => {
  it('returns true when count matches', () => {
    const board = createBoard();
    const ship: ShipConfig = { name: 'destroyer', size: 2, label: 'Destroyer' };
    const result = placeShip(board, ship, { row: 0, col: 0 }, 'horizontal')!;
    expect(allShipsPlaced([result.placedShip], 1)).toBe(true);
  });

  it('returns false when count does not match', () => {
    expect(allShipsPlaced([], 5)).toBe(false);
  });
});
