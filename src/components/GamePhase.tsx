import { useState, useCallback, useEffect, useRef } from 'react';
import Board from './Board';
import {
  BOARD_SIZE,
  Board as BoardType,
  Coordinate,
  PlacedShip,
  Turn,
  Winner,
  coordKey,
} from '../logic/types';
import { receiveAttack, allShipsSunk } from '../logic/board';
import { AIState, chooseTarget, registerHit } from '../logic/ai';

interface GamePhaseProps {
  playerBoard: BoardType;
  aiBoard: BoardType;
  playerShips: PlacedShip[];
  aiShips: PlacedShip[];
  aiState: AIState;
  onGameOver: (winner: Winner) => void;
}

export default function GamePhase({
  playerBoard: initialPlayerBoard,
  aiBoard: initialAiBoard,
  playerShips: initialPlayerShips,
  aiShips: initialAiShips,
  aiState: initialAiState,
  onGameOver,
}: GamePhaseProps) {
  const [playerBoard, setPlayerBoard] = useState<BoardType>(initialPlayerBoard);
  const [aiBoard, setAiBoard] = useState<BoardType>(initialAiBoard);
  const [playerShips, setPlayerShips] = useState<PlacedShip[]>(initialPlayerShips);
  const [aiShips, setAiShips] = useState<PlacedShip[]>(initialAiShips);
  const [turn, setTurn] = useState<Turn>('player');
  const [aiStateLocal, setAiStateLocal] = useState<AIState>(initialAiState);
  const [playerAttacked, setPlayerAttacked] = useState<Set<string>>(new Set());
  const [message, setMessage] = useState<string>("Your turn — click on the enemy board to fire!");
  const [lastResult, setLastResult] = useState<string>('');
  const aiTimeoutRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  const doAiTurn = useCallback(() => {
    setMessage("AI is thinking...");

    // Small delay to make AI feel natural
    aiTimeoutRef.current = setTimeout(() => {
      const { coord, newState } = chooseTarget(aiStateLocal);
      const { board: newPlayerBoard, ships: newPlayerShips, result } = receiveAttack(
        playerBoard,
        playerShips,
        coord
      );

      let updatedAiState = newState;
      if (result === 'hit') {
        updatedAiState = registerHit(updatedAiState, coord);
      }

      setPlayerBoard(newPlayerBoard);
      setPlayerShips(newPlayerShips);
      setAiStateLocal(updatedAiState);

      const colLabel = String.fromCharCode(65 + coord.col);
      const rowLabel = coord.row + 1;
      setLastResult(`AI fired at ${colLabel}${rowLabel}: ${result === 'hit' ? 'HIT!' : 'miss'}`);

      if (allShipsSunk(newPlayerShips)) {
        onGameOver('ai');
        return;
      }

      setTurn('player');
      setMessage("Your turn — click on the enemy board to fire!");
    }, 600);
  }, [aiStateLocal, playerBoard, playerShips, onGameOver]);

  useEffect(() => {
    if (turn === 'ai') {
      doAiTurn();
    }
    return () => {
      if (aiTimeoutRef.current !== null) {
        clearTimeout(aiTimeoutRef.current);
        aiTimeoutRef.current = null;
      }
    };
  }, [turn, doAiTurn]);

  function handlePlayerAttack(coord: Coordinate) {
    if (turn !== 'player') return;

    if (
      coord.row < 0 || coord.row >= BOARD_SIZE ||
      coord.col < 0 || coord.col >= BOARD_SIZE
    ) return;

    const key = coordKey(coord.row, coord.col);
    if (playerAttacked.has(key)) return;

    const { board: newAiBoard, ships: newAiShips, result } = receiveAttack(
      aiBoard,
      aiShips,
      coord
    );

    setAiBoard(newAiBoard);
    setAiShips(newAiShips);
    setPlayerAttacked((prev) => new Set(prev).add(key));

    const colLabel = String.fromCharCode(65 + coord.col);
    const rowLabel = coord.row + 1;
    setLastResult(`You fired at ${colLabel}${rowLabel}: ${result === 'hit' ? 'HIT!' : 'miss'}`);

    if (allShipsSunk(newAiShips)) {
      onGameOver('player');
      return;
    }

    setTurn('ai');
    setMessage("AI is thinking...");
  }

  // Count remaining ships
  const playerRemaining = playerShips.filter((s) => s.hits.size < s.size).length;
  const aiRemaining = aiShips.filter((s) => s.hits.size < s.size).length;

  return (
    <div className="flex flex-col items-center gap-4">
      <h1 className="text-2xl font-bold text-slate-800">Battle!</h1>

      {/* Status bar */}
      <div className="text-center">
        <p className="text-slate-600 font-medium">{message}</p>
        {lastResult && (
          <p className={`text-sm font-semibold mt-1 ${lastResult.includes('HIT') ? 'text-red-600' : 'text-slate-500'}`}>
            {lastResult}
          </p>
        )}
      </div>

      {/* Ship counters */}
      <div className="flex gap-8 text-sm">
        <span className="text-blue-600 font-medium">Your ships: {playerRemaining}/5</span>
        <span className="text-red-600 font-medium">Enemy ships: {aiRemaining}/5</span>
      </div>

      {/* Boards */}
      <div className="flex flex-wrap gap-8 justify-center">
        <Board
          board={playerBoard}
          ships={playerShips}
          showShips={true}
          label="Your Board"
          disabled={true}
        />
        <Board
          board={aiBoard}
          ships={aiShips}
          onCellClick={handlePlayerAttack}
          showShips={false}
          label="Enemy Board"
          disabled={turn !== 'player'}
        />
      </div>
    </div>
  );
}
