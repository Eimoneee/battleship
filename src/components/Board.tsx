import { Board as BoardType, CellStatus, Coordinate, PlacedShip } from '../logic/types';
import { isShipSunk } from '../logic/board';

interface BoardProps {
  board: BoardType;
  ships: PlacedShip[];
  onCellClick?: (coord: Coordinate) => void;
  showShips: boolean;
  label: string;
  disabled?: boolean;
}

function getCellColor(status: CellStatus, showShips: boolean): string {
  switch (status) {
    case 'hit':
      return 'bg-red-500';
    case 'miss':
      return 'bg-gray-400';
    case 'ship':
      return showShips ? 'bg-blue-500' : 'bg-sky-100';
    case 'empty':
    default:
      return 'bg-sky-100';
  }
}

function getCellHoverClass(status: CellStatus, disabled: boolean): string {
  if (disabled) return '';
  if (status === 'hit' || status === 'miss') return '';
  return 'hover:bg-sky-300 cursor-crosshair';
}

const COL_LABELS = ['A', 'B', 'C', 'D', 'E', 'F', 'G', 'H', 'I', 'J'];

export default function Board({ board, ships, onCellClick, showShips, label, disabled = false }: BoardProps) {
  // Build a set of coords belonging to sunk ships for special styling
  const sunkCoords = new Set<string>();
  for (const ship of ships) {
    if (isShipSunk(ship)) {
      // Mark all cells of a sunk ship
      for (let i = 0; i < ship.size; i++) {
        const r = ship.orientation === 'vertical' ? ship.start.row + i : ship.start.row;
        const c = ship.orientation === 'horizontal' ? ship.start.col + i : ship.start.col;
        sunkCoords.add(`${r},${c}`);
      }
    }
  }

  return (
    <div className="flex flex-col items-center">
      <h2 className="text-lg font-bold mb-2 text-slate-700">{label}</h2>
      {/* Column headers */}
      <div className="flex">
        <div className="w-8 h-8" /> {/* spacer for row labels */}
        {COL_LABELS.map((letter) => (
          <div key={letter} className="w-8 h-8 flex items-center justify-center text-xs font-semibold text-slate-500">
            {letter}
          </div>
        ))}
      </div>
      {/* Grid rows */}
      {board.map((row, rowIdx) => (
        <div key={rowIdx} className="flex">
          {/* Row label */}
          <div className="w-8 h-8 flex items-center justify-center text-xs font-semibold text-slate-500">
            {rowIdx + 1}
          </div>
          {row.map((cell) => {
            const isSunk = sunkCoords.has(`${cell.row},${cell.col}`);
            const baseColor = isSunk && cell.status === 'hit'
              ? 'bg-red-700'
              : getCellColor(cell.status, showShips);
            const hoverClass = getCellHoverClass(cell.status, disabled);

            return (
              <button
                key={`${cell.row}-${cell.col}`}
                className={`w-8 h-8 border border-sky-200 ${baseColor} ${hoverClass} transition-colors duration-150`}
                onClick={() => onCellClick?.({ row: cell.row, col: cell.col })}
                disabled={disabled}
                aria-label={`Cell ${COL_LABELS[cell.col]}${cell.row + 1}`}
              >
                {cell.status === 'hit' && (
                  <span className="text-white text-sm font-bold">X</span>
                )}
                {cell.status === 'miss' && (
                  <span className="text-white text-xs">•</span>
                )}
              </button>
            );
          })}
        </div>
      ))}
    </div>
  );
}
