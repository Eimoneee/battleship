import { describe, it, expect } from 'vitest';
import { createAIState, registerHit, chooseTarget } from '../ai';
import { BOARD_SIZE, coordKey } from '../types';

describe('createAIState', () => {
  it('starts with empty attacked coords and target queue', () => {
    const state = createAIState();
    expect(state.attackedCoords.size).toBe(0);
    expect(state.targetQueue.length).toBe(0);
  });
});

describe('registerHit', () => {
  it('adds adjacent cells to the target queue', () => {
    const state = createAIState();
    const updated = registerHit(state, { row: 5, col: 5 });
    // Should add up to 4 adjacent cells
    expect(updated.targetQueue.length).toBe(4);
    const keys = updated.targetQueue.map((c) => coordKey(c.row, c.col));
    expect(keys).toContain(coordKey(4, 5)); // up
    expect(keys).toContain(coordKey(6, 5)); // down
    expect(keys).toContain(coordKey(5, 4)); // left
    expect(keys).toContain(coordKey(5, 6)); // right
  });

  it('does not add out-of-bounds cells (corner hit)', () => {
    const state = createAIState();
    const updated = registerHit(state, { row: 0, col: 0 });
    // Only down and right are valid
    expect(updated.targetQueue.length).toBe(2);
    const keys = updated.targetQueue.map((c) => coordKey(c.row, c.col));
    expect(keys).toContain(coordKey(1, 0));
    expect(keys).toContain(coordKey(0, 1));
  });

  it('does not add cells that are already attacked', () => {
    let state = createAIState();
    state = {
      ...state,
      attackedCoords: new Set([coordKey(4, 5)]),
    };
    const updated = registerHit(state, { row: 5, col: 5 });
    // Should only add 3 (not the already-attacked one)
    expect(updated.targetQueue.length).toBe(3);
    const keys = updated.targetQueue.map((c) => coordKey(c.row, c.col));
    expect(keys).not.toContain(coordKey(4, 5));
  });

  it('does not add duplicate entries to target queue', () => {
    const state = createAIState();
    // Hit at (5,5) then (5,6) — both would try to add (5,5) adj and (5,6) adj
    const after1 = registerHit(state, { row: 5, col: 5 });
    const after2 = registerHit(after1, { row: 5, col: 6 });
    // (5,5) is already in queue from first hit, should not be duplicated
    const count = after2.targetQueue.filter(
      (c) => c.row === 5 && c.col === 5
    ).length;
    expect(count).toBeLessThanOrEqual(1);
  });

  it('does not mutate original state', () => {
    const state = createAIState();
    registerHit(state, { row: 5, col: 5 });
    expect(state.targetQueue.length).toBe(0);
    expect(state.attackedCoords.size).toBe(0);
  });
});

describe('chooseTarget', () => {
  it('returns a valid in-bounds coordinate', () => {
    const state = createAIState();
    const { coord } = chooseTarget(state);
    expect(coord.row).toBeGreaterThanOrEqual(0);
    expect(coord.row).toBeLessThan(BOARD_SIZE);
    expect(coord.col).toBeGreaterThanOrEqual(0);
    expect(coord.col).toBeLessThan(BOARD_SIZE);
  });

  it('never returns an already-attacked coordinate', () => {
    let state = createAIState();
    const attacked = new Set<string>();

    // Fire 20 shots and verify no duplicates
    for (let i = 0; i < 20; i++) {
      const { coord, newState } = chooseTarget(state);
      const key = coordKey(coord.row, coord.col);
      expect(attacked.has(key)).toBe(false);
      attacked.add(key);
      state = newState;
    }
  });

  it('prefers target queue over random hunting', () => {
    let state = createAIState();
    // Simulate a hit at (5,5) — queue adjacent cells
    state = registerHit(state, { row: 5, col: 5 });
    state.attackedCoords.add(coordKey(5, 5));

    const { coord } = chooseTarget(state);

    // Should pick from the target queue (adjacent to 5,5)
    const adjacent = [
      coordKey(4, 5),
      coordKey(6, 5),
      coordKey(5, 4),
      coordKey(5, 6),
    ];
    expect(adjacent).toContain(coordKey(coord.row, coord.col));
  });

  it('can attack all 100 cells without error', () => {
    let state = createAIState();

    for (let i = 0; i < 100; i++) {
      const { newState } = chooseTarget(state);
      state = newState;
    }
    expect(state.attackedCoords.size).toBe(100);
  });

  it('throws a descriptive error when all cells are exhausted', () => {
    let state = createAIState();

    // Attack all 100 cells
    for (let i = 0; i < 100; i++) {
      const { newState } = chooseTarget(state);
      state = newState;
    }

    // The 101st call should throw a descriptive error, not a raw TypeError
    expect(() => chooseTarget(state)).toThrow('No available cells');
  });

  it('marks chosen coordinate as attacked in returned state', () => {
    const state = createAIState();
    const { coord, newState } = chooseTarget(state);
    expect(newState.attackedCoords.has(coordKey(coord.row, coord.col))).toBe(true);
  });
});
