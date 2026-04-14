import { useState } from 'react';
import Board from './Board';
import {
  Board as BoardType,
  Coordinate,
  Orientation,
  ShipConfig,
  PlacedShip,
  SHIPS,
} from '../logic/types';
import { createBoard, placeShip, placeShipsRandomly } from '../logic/board';

interface SetupPhaseProps {
  onSetupComplete: (board: BoardType, ships: PlacedShip[]) => void;
}

export default function SetupPhase({ onSetupComplete }: SetupPhaseProps) {
  const [board, setBoard] = useState<BoardType>(createBoard);
  const [placedShips, setPlacedShips] = useState<PlacedShip[]>([]);
  const [currentShipIndex, setCurrentShipIndex] = useState(0);
  const [orientation, setOrientation] = useState<Orientation>('horizontal');

  const allPlaced = currentShipIndex >= SHIPS.length;
  const currentShip: ShipConfig | undefined = SHIPS[currentShipIndex];

  function handleCellClick(coord: Coordinate) {
    if (allPlaced || !currentShip) return;

    const result = placeShip(board, currentShip, coord, orientation);
    if (result) {
      setBoard(result.board);
      setPlacedShips((prev) => [...prev, result.placedShip]);
      setCurrentShipIndex((prev) => prev + 1);
    }
  }

  function handleRotate() {
    setOrientation((prev) => (prev === 'horizontal' ? 'vertical' : 'horizontal'));
  }

  function handleRandomize() {
    const freshBoard = createBoard();
    const { board: randomBoard, ships } = placeShipsRandomly(freshBoard, SHIPS);
    setBoard(randomBoard);
    setPlacedShips(ships);
    setCurrentShipIndex(SHIPS.length);
  }

  function handleReset() {
    setBoard(createBoard());
    setPlacedShips([]);
    setCurrentShipIndex(0);
    setOrientation('horizontal');
  }

  function handleStartGame() {
    if (allPlaced) {
      onSetupComplete(board, placedShips);
    }
  }

  return (
    <div className="flex flex-col items-center gap-6">
      <h1 className="text-2xl font-bold text-slate-800">Place Your Ships</h1>

      {!allPlaced && currentShip && (
        <div className="text-center">
          <p className="text-slate-600">
            Placing: <span className="font-semibold">{currentShip.label}</span> (size {currentShip.size})
          </p>
          <p className="text-sm text-slate-500">
            Orientation: <span className="font-medium">{orientation}</span>
          </p>
        </div>
      )}

      {allPlaced && (
        <p className="text-green-600 font-semibold">All ships placed! Ready to start.</p>
      )}

      <Board
        board={board}
        ships={placedShips}
        onCellClick={handleCellClick}
        showShips={true}
        label="Your Board"
        disabled={allPlaced}
      />

      <div className="flex gap-3">
        {!allPlaced && (
          <button
            onClick={handleRotate}
            className="px-4 py-2 bg-slate-600 text-white rounded hover:bg-slate-700 transition-colors text-sm"
          >
            Rotate ({orientation === 'horizontal' ? '→' : '↓'})
          </button>
        )}
        <button
          onClick={handleRandomize}
          className="px-4 py-2 bg-amber-500 text-white rounded hover:bg-amber-600 transition-colors text-sm"
        >
          Randomize
        </button>
        <button
          onClick={handleReset}
          className="px-4 py-2 bg-slate-400 text-white rounded hover:bg-slate-500 transition-colors text-sm"
        >
          Reset
        </button>
        {allPlaced && (
          <button
            onClick={handleStartGame}
            className="px-6 py-2 bg-green-600 text-white rounded hover:bg-green-700 transition-colors text-sm font-semibold"
          >
            Start Game
          </button>
        )}
      </div>

      {/* Ship roster */}
      <div className="flex gap-4 flex-wrap justify-center">
        {SHIPS.map((ship, idx) => (
          <div
            key={ship.name}
            className={`px-3 py-1 rounded text-sm ${
              idx < currentShipIndex
                ? 'bg-blue-100 text-blue-700 line-through'
                : idx === currentShipIndex
                ? 'bg-blue-500 text-white font-semibold'
                : 'bg-slate-100 text-slate-400'
            }`}
          >
            {ship.label} ({ship.size})
          </div>
        ))}
      </div>
    </div>
  );
}
