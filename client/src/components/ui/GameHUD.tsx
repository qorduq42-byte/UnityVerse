import { usePlayer } from "../../lib/stores/usePlayer";
import { useGameState } from "../../lib/stores/useGameState";

export default function GameHUD() {
  const { health, sanity, lightOn, selectedClass, inventory } = usePlayer();
  const { score, timer } = useGameState();

  const maxHealth = selectedClass?.health || 100;
  const maxSanity = selectedClass?.sanity || 100;

  const formatTime = (seconds: number): string => {
    const mins = Math.floor(seconds / 60);
    const secs = Math.floor(seconds % 60);
    return `${mins.toString().padStart(2, '0')}:${secs.toString().padStart(2, '0')}`;
  };

  return (
    <div className="absolute bottom-4 left-4 right-4 pointer-events-none">
      {/* Bottom HUD */}
      <div className="bg-black/80 border border-gray-600 rounded-lg p-4">
        <div className="grid grid-cols-12 gap-4 items-center">
          
          {/* Class Info */}
          <div className="col-span-2">
            <div className="text-amber-400 font-bold text-sm">{selectedClass?.name}</div>
            <div className="text-gray-400 text-xs">직업</div>
          </div>
          
          {/* Health Bar */}
          <div className="col-span-3">
            <div className="flex items-center gap-2">
              <span className="text-red-400 text-sm">❤️</span>
              <div className="flex-1 bg-gray-700 rounded-full h-4 border border-gray-500">
                <div 
                  className="bg-red-500 h-full rounded-full transition-all duration-300"
                  style={{ width: `${(health / maxHealth) * 100}%` }}
                />
              </div>
              <span className="text-red-400 text-sm font-mono min-w-12">{health}/{maxHealth}</span>
            </div>
          </div>
          
          {/* Sanity Bar */}
          <div className="col-span-3">
            <div className="flex items-center gap-2">
              <span className="text-blue-400 text-sm">🧠</span>
              <div className="flex-1 bg-gray-700 rounded-full h-4 border border-gray-500">
                <div 
                  className="bg-blue-500 h-full rounded-full transition-all duration-300"
                  style={{ width: `${(sanity / maxSanity) * 100}%` }}
                />
              </div>
              <span className="text-blue-400 text-sm font-mono min-w-12">{sanity}/{maxSanity}</span>
            </div>
          </div>
          
          {/* Light Status */}
          <div className="col-span-2">
            <div className="flex items-center gap-2">
              <span className={`text-sm ${lightOn ? 'text-yellow-400' : 'text-gray-500'}`}>
                🔦
              </span>
              <span className={`text-sm ${lightOn ? 'text-yellow-400' : 'text-gray-400'}`}>
                {lightOn ? '켜짐' : '꺼짐'}
              </span>
            </div>
          </div>
          
          {/* Score and Timer */}
          <div className="col-span-2 text-right">
            <div className="text-amber-400 font-bold text-sm">점수: {score}</div>
            <div className="text-gray-400 text-xs">시간: {formatTime(timer)}</div>
          </div>
        </div>
      </div>
      
      {/* Inventory Preview */}
      {inventory.length > 0 && (
        <div className="mt-2 bg-black/80 border border-gray-600 rounded-lg p-3">
          <div className="text-amber-400 text-sm font-bold mb-2">인벤토리 ({inventory.length})</div>
          <div className="flex gap-2 flex-wrap">
            {inventory.map((item, index) => (
              <div 
                key={`${item.id}-${index}`}
                className="bg-gray-700 border border-gray-500 rounded px-2 py-1 text-xs"
              >
                <span className="text-gray-300">{item.type}</span>
                <span className="text-amber-400 ml-1">+{item.value}</span>
              </div>
            ))}
          </div>
        </div>
      )}
      
      {/* Low health warning */}
      {health < maxHealth * 0.3 && (
        <div className="absolute inset-0 pointer-events-none">
          <div className="absolute inset-0 border-4 border-red-500 rounded-lg animate-pulse" />
        </div>
      )}
      
      {/* Low sanity effects */}
      {sanity < maxSanity * 0.3 && (
        <div className="absolute inset-0 pointer-events-none">
          <div className="absolute inset-0 bg-purple-900/20 animate-pulse" />
        </div>
      )}
    </div>
  );
}
