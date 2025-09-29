import { usePlayer } from "../../lib/stores/usePlayer";
import { useGameState } from "../../lib/stores/useGameState";
import { sanitySystem } from "../../lib/gameLogic/sanitySystem";

export default function GameHUD() {
  const { 
    health, 
    sanity, 
    lightOn, 
    selectedClass, 
    inventory,
    isStunned,
    lostLimbs,
    onFire,
    stolenItemsLog
  } = usePlayer();
  const { score, timer } = useGameState();

  const maxHealth = selectedClass?.health || 100;
  const maxSanity = selectedClass?.sanity || 100;
  
  const sanityLevel = sanitySystem.getSanityLevel(sanity, maxSanity);
  const uiGlitchIntensity = sanitySystem.getUIGlitchIntensity();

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
      
      {/* Class penalty status */}
      <div className="mt-2 bg-black/80 border border-gray-600 rounded-lg p-3">
        <div className="text-red-400 text-sm font-bold mb-2">패널티 상태</div>
        <div className="grid grid-cols-2 gap-2 text-xs">
          
          {/* Warrior - Stun */}
          {selectedClass?.id === 'warrior' && (
            <div className={`flex items-center gap-2 ${isStunned ? 'text-red-400' : 'text-gray-500'}`}>
              <span>😵</span>
              <span>{isStunned ? '기절 중' : '정상'}</span>
            </div>
          )}
          
          {/* Rogue - Stolen items */}
          {selectedClass?.id === 'rogue' && (
            <div className="flex items-center gap-2 text-yellow-400">
              <span>🥷</span>
              <span>훔친 아이템: {stolenItemsLog.length}</span>
            </div>
          )}
          
          {/* Mage - Lost limbs */}
          {selectedClass?.id === 'mage' && (
            <div className={`flex items-center gap-2 ${lostLimbs > 0 ? 'text-red-400' : 'text-gray-500'}`}>
              <span>🪄</span>
              <span>팔 상실: {lostLimbs}/2</span>
            </div>
          )}
          
          {/* Priest - Fire */}
          {selectedClass?.id === 'priest' && (
            <div className={`flex items-center gap-2 ${onFire ? 'text-orange-400' : 'text-gray-500'}`}>
              <span>🔥</span>
              <span>{onFire ? '화염 중' : '정상'}</span>
            </div>
          )}
          
        </div>
        
        {/* Recent stolen items log */}
        {selectedClass?.id === 'rogue' && stolenItemsLog.length > 0 && (
          <div className="mt-2 border-t border-gray-600 pt-2">
            <div className="text-yellow-300 text-xs mb-1">최근 절도 기록:</div>
            <div className="max-h-16 overflow-y-auto">
              {stolenItemsLog.slice(-3).map((log, index) => (
                <div key={index} className="text-yellow-400 text-xs">
                  {log}
                </div>
              ))}
            </div>
          </div>
        )}
      </div>
      
      {/* Fire screen effect */}
      {onFire && (
        <div className="absolute inset-0 pointer-events-none">
          <div className="absolute inset-0 bg-orange-600/30 animate-pulse" />
          <div className="absolute bottom-0 left-0 right-0 h-32 bg-gradient-to-t from-red-600/40 to-transparent" />
        </div>
      )}
      
      {/* Stun screen effect */}
      {isStunned && (
        <div className="absolute inset-0 pointer-events-none">
          <div className="absolute inset-0 bg-yellow-400/20 animate-bounce" />
        </div>
      )}
      
      {/* Sanity-based UI effects */}
      {sanityLevel === 'critical' && (
        <div className="absolute inset-0 pointer-events-none">
          <div className="absolute inset-0 bg-red-900/10 animate-pulse" />
          <div className="absolute top-1/2 left-1/2 transform -translate-x-1/2 -translate-y-1/2 text-red-500 text-xl font-bold animate-bounce">
            광기
          </div>
        </div>
      )}
      
      {/* UI Glitch effect */}
      {uiGlitchIntensity > 0 && (
        <div 
          className="absolute inset-0 pointer-events-none"
          style={{
            filter: `hue-rotate(${uiGlitchIntensity * 180}deg) saturate(${1 + uiGlitchIntensity})`,
            transform: `translate(${Math.sin(Date.now() / 100) * uiGlitchIntensity * 5}px, ${Math.cos(Date.now() / 150) * uiGlitchIntensity * 3}px)`
          }}
        >
          <div className="absolute inset-0 bg-purple-500/10 animate-pulse" />
        </div>
      )}
      
      {/* Sanity level indicator */}
      <div className="absolute top-20 right-4 bg-black/80 border border-gray-600 rounded-lg p-3">
        <div className="text-blue-400 text-sm font-bold mb-1">정신 상태</div>
        <div className={`text-xs ${
          sanityLevel === 'critical' ? 'text-red-400 animate-pulse' :
          sanityLevel === 'low' ? 'text-orange-400' :
          sanityLevel === 'medium' ? 'text-yellow-400' :
          'text-green-400'
        }`}>
          {sanityLevel === 'critical' ? '위험' :
           sanityLevel === 'low' ? '불안' :
           sanityLevel === 'medium' ? '긴장' :
           '안정'}
        </div>
        
        {sanityLevel !== 'high' && (
          <div className="text-xs text-gray-400 mt-1">
            {sanityLevel === 'critical' ? '환상이 나타날 수 있습니다' :
             sanityLevel === 'low' ? '이상한 것들이 보입니다' :
             '무언가 이상합니다'}
          </div>
        )}
      </div>
    </div>
  );
}
