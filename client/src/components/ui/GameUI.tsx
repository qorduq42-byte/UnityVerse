import { useGameState } from "../../lib/stores/useGameState";
import GameHUD from "./GameHUD";

export default function GameUI() {
  const { gamePhase } = useGameState();

  if (gamePhase !== 'playing' && gamePhase !== 'ended') {
    return null;
  }

  return (
    <div className="fixed inset-0 pointer-events-none z-10">
      <GameHUD />
      
      {/* Instructions overlay */}
      <div className="absolute top-4 left-4 pointer-events-auto">
        <div className="bg-black/70 text-white p-4 rounded-lg border border-gray-600 max-w-xs">
          <h3 className="text-lg font-bold mb-2 text-amber-400">시체수거 길드</h3>
          <div className="text-sm space-y-1">
            <p><span className="text-amber-300">WASD:</span> 이동</p>
            <p><span className="text-amber-300">마우스:</span> 시점</p>
            <p><span className="text-amber-300">F:</span> 횃불 on/off</p>
            <p><span className="text-amber-300">Space:</span> 직업 능력</p>
            <p><span className="text-amber-300">Shift:</span> 달리기</p>
            <p><span className="text-amber-300">E:</span> 상호작용</p>
          </div>
        </div>
      </div>

      {/* Game ended overlay */}
      {gamePhase === 'ended' && (
        <div className="absolute inset-0 bg-black/80 flex items-center justify-center pointer-events-auto">
          <div className="bg-gray-900 border-2 border-red-600 p-8 rounded-lg text-center max-w-md">
            <h2 className="text-2xl font-bold text-red-400 mb-4">게임 종료</h2>
            <p className="text-gray-300 mb-6">당신의 임무가 완료되었습니다.</p>
            <button 
              onClick={() => window.location.reload()}
              className="bg-red-600 hover:bg-red-700 text-white px-6 py-2 rounded transition-colors"
            >
              다시 시작
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
