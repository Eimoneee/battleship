# Bugs Found and Fixed

Three bugs discovered through code audit and unit test reproduction. All fixed and verified with 63 passing tests.

---

## 1. `receiveAttack` violates immutability on miss/duplicate

**Severity:** Medium

**Symptom:** `receiveAttack()` returned the original `ships` array reference (not a copy) on miss and duplicate-attack paths, while correctly returning a new array on hit. This breaks React's `Object.is` change detection and violates the function's immutability contract.

**Reproduction:** Two unit tests confirm the bug:
```
FAIL  returns a new ships array reference on miss (immutability)
FAIL  returns a new ships array reference on duplicate attack (immutability)
```

**Root cause** (`board.ts`):
```typescript
// Miss path returned original reference:
return { board: newBoard, ships, result: 'miss' };

// Duplicate path returned original reference:
return { board: newBoard, ships, result: cell.status };
```

**Fix:** Always return a new ships array with copied hit Sets on all code paths:
```typescript
const newShips = ships.map((s) => ({ ...s, hits: new Set(s.hits) }));
return { board: newBoard, ships: newShips, result: 'miss' };
```

---

## 2. Missing `useEffect` cleanup for AI turn `setTimeout`

**Severity:** Medium

**Symptom:** The AI turn starts a 600ms `setTimeout`, but the `useEffect` that triggers it has no cleanup function. If the component unmounts during the delay (e.g., AI sinks the last player ship), the timeout fires `setState` on an unmounted component -- a memory leak. The app also uses `<StrictMode>`, which double-invokes effects in development, making uncleared timeouts riskier.

**Root cause** (`GamePhase.tsx`):
```typescript
// No cleanup -- timeout can't be cancelled
useEffect(() => {
  if (turn === 'ai') doAiTurn();
}, [turn, doAiTurn]);
```

**Fix:** Store the timeout ID in a `useRef` and clear it on cleanup:
```typescript
const aiTimeoutRef = useRef<ReturnType<typeof setTimeout> | null>(null);

// Inside doAiTurn:
aiTimeoutRef.current = setTimeout(() => { /* ... */ }, 600);

// In useEffect:
useEffect(() => {
  if (turn === 'ai') doAiTurn();
  return () => {
    if (aiTimeoutRef.current !== null) {
      clearTimeout(aiTimeoutRef.current);
      aiTimeoutRef.current = null;
    }
  };
}, [turn, doAiTurn]);
```

---

## 3. `chooseTarget` crashes with raw TypeError on exhausted board

**Severity:** Low

**Symptom:** When all 100 board cells are attacked, `chooseTarget` indexes into an empty array and crashes with `TypeError: Cannot read properties of undefined (reading 'row')` instead of a descriptive error.

**Reproduction:**
```
FAIL  throws a descriptive error when all cells are exhausted
  Expected: "No available cells"
  Received: "Cannot read properties of undefined (reading 'row')"
```

**Root cause** (`ai.ts`):
```typescript
// No guard for empty candidates
const idx = Math.floor(Math.random() * candidates.length); // 0
const chosen = candidates[idx]; // undefined
```

**Fix:** Add a guard before indexing:
```typescript
if (candidates.length === 0) {
  throw new Error('No available cells to attack');
}
```

This edge case can't occur in normal gameplay (the game ends before all cells are attacked), but the function should fail gracefully regardless.
