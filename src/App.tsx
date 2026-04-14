import { useState, useCallback } from 'react';
import './App.css';
import SetupPhase from './components/SetupPhase';
import GamePhase from './components/GamePhase';
import GameOverModal from './components/GameOverModal';
import {
  Board as BoardType,
  GamePhase as GamePhaseType,
  PlacedShip,
  Winner,
  SHIPS,
} from './logic/types';
import { createBoard, placeShipsRandomly } from './logic/board';
import { createAIState, AIState } from './logic/ai';

function App() {
  const [phase, setPhase] = useState<GamePhaseType>('setup');
  const [playerBoard, setPlayerBoard] = useState<BoardType>(createBoard);
  const [aiBoard, setAiBoard] = useState<BoardType>(createBoard);
  const [playerShips, setPlayerShips] = useState<PlacedShip[]>([]);
  const [aiShips, setAiShips] = useState<PlacedShip[]>([]);
  const [aiState, setAiState] = useState<AIState>(createAIState);
  const [winner, setWinner] = useState<Winner>(null);

  const handleSetupComplete = useCallback((board: BoardType, ships: PlacedShip[]) => {
    setPlayerBoard(board);
    setPlayerShips(ships);

    // AI places ships randomly
    const freshAiBoard = createBoard();
    const { board: aiBoardReady, ships: aiShipsReady } = placeShipsRandomly(freshAiBoard, SHIPS);
    setAiBoard(aiBoardReady);
    setAiShips(aiShipsReady);
    setAiState(createAIState());

    setPhase('playing');
  }, []);

  const handleGameOver = useCallback((w: Winner) => {
    setWinner(w);
    setPhase('gameOver');
  }, []);

  const handlePlayAgain = useCallback(() => {
    setPhase('setup');
    setPlayerBoard(createBoard());
    setAiBoard(createBoard());
    setPlayerShips([]);
    setAiShips([]);
    setAiState(createAIState());
    setWinner(null);
  }, []);

  return (
    <div className="min-h-screen bg-gradient-to-b from-sky-50 to-blue-100 py-8 px-4">
      {/* Header */}
      <div className="text-center mb-6">
        <h1 className="text-4xl font-extrabold text-slate-800 tracking-tight">
          Battleship
        </h1>
        <p className="text-slate-500 text-sm mt-1">Sink the enemy fleet before they sink yours</p>
      </div>

      {/* Game phases */}
      {phase === 'setup' && (
        <SetupPhase onSetupComplete={handleSetupComplete} />
      )}

      {phase === 'playing' && (
        <GamePhase
          playerBoard={playerBoard}
          aiBoard={aiBoard}
          playerShips={playerShips}
          aiShips={aiShips}
          aiState={aiState}
          onGameOver={handleGameOver}
        />
      )}

      {/* Game over overlay */}
      {phase === 'gameOver' && (
        <GameOverModal winner={winner} onPlayAgain={handlePlayAgain} />
      )}
    </div>
  );
}

export default App;
