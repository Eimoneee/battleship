import { Winner } from '../logic/types';

interface GameOverModalProps {
  winner: Winner;
  onPlayAgain: () => void;
}

export default function GameOverModal({ winner, onPlayAgain }: GameOverModalProps) {
  if (!winner) return null;

  const isPlayerWin = winner === 'player';

  return (
    <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50">
      <div className="bg-white rounded-xl shadow-2xl p-8 max-w-sm w-full mx-4 text-center">
        <div className="text-5xl mb-4">
          {isPlayerWin ? '🎉' : '💥'}
        </div>
        <h2 className={`text-2xl font-bold mb-2 ${isPlayerWin ? 'text-green-600' : 'text-red-600'}`}>
          {isPlayerWin ? 'You Win!' : 'You Lose!'}
        </h2>
        <p className="text-slate-600 mb-6">
          {isPlayerWin
            ? 'You sunk all enemy ships. Admiral-level performance!'
            : 'The AI sunk all your ships. Better luck next time!'}
        </p>
        <button
          onClick={onPlayAgain}
          className="px-6 py-3 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors font-semibold"
        >
          Play Again
        </button>
      </div>
    </div>
  );
}
