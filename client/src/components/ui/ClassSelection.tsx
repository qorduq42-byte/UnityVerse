import { usePlayer } from "../../lib/stores/usePlayer";
import { useGameState } from "../../lib/stores/useGameState";
import { PlayerClass } from "../../lib/gameLogic/classes";

const classes: PlayerClass[] = [
  {
    id: 'warrior',
    name: '전사',
    description: '방패 돌진으로 적을 밀어내고 문을 부술 수 있습니다.',
    health: 120,
    sanity: 80,
    movementSpeed: 3,
    abilities: ['charge', 'taunt'],
    penalty: '돌진 중 벽에 충돌하면 기절합니다.'
  },
  {
    id: 'rogue',
    name: '도적',
    description: '더 많은 아이템을 소지할 수 있고 빠르게 이동합니다.',
    health: 80,
    sanity: 90,
    movementSpeed: 4,
    abilities: ['stealth', 'lockpick'],
    penalty: '아이템을 버릴 수 없으며 가끔 동료의 아이템을 훔칩니다.'
  },
  {
    id: 'mage',
    name: '마법사',
    description: '파이어볼로 적을 공격하고 길을 밝힐 수 있습니다.',
    health: 70,
    sanity: 100,
    movementSpeed: 2.5,
    abilities: ['fireball', 'light'],
    penalty: '파이어볼 사용 시 팔이 떨어져 나갑니다.'
  },
  {
    id: 'priest',
    name: '사제',
    description: '강력한 치유 기도를 할 수 있습니다.',
    health: 90,
    sanity: 110,
    movementSpeed: 2.8,
    abilities: ['heal', 'bless'],
    penalty: '기도 중에는 움직일 수 없고 주변이 불타오를 수 있습니다.'
  }
];

export default function ClassSelection() {
  const { selectClass } = usePlayer();
  const { startGame } = useGameState();

  const handleClassSelect = (playerClass: PlayerClass) => {
    selectClass(playerClass);
    startGame();
  };

  return (
    <div className="fixed inset-0 bg-gradient-to-b from-gray-900 to-black flex items-center justify-center p-4">
      <div className="max-w-4xl w-full">
        <div className="text-center mb-8">
          <h1 className="text-4xl font-bold text-amber-400 mb-2">시체수거 길드</h1>
          <p className="text-gray-300 text-lg">직업을 선택하여 던전 탐험을 시작하세요</p>
        </div>
        
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
          {classes.map((playerClass) => (
            <div 
              key={playerClass.id}
              onClick={() => handleClassSelect(playerClass)}
              className="bg-gray-800 border-2 border-gray-600 hover:border-amber-400 
                         rounded-lg p-6 cursor-pointer transition-all duration-200 
                         hover:scale-105 hover:bg-gray-700"
            >
              <h3 className="text-xl font-bold text-amber-400 mb-2">{playerClass.name}</h3>
              
              <div className="space-y-2 mb-4">
                <div className="flex justify-between text-sm">
                  <span className="text-gray-400">체력:</span>
                  <span className="text-green-400">{playerClass.health}</span>
                </div>
                <div className="flex justify-between text-sm">
                  <span className="text-gray-400">정신력:</span>
                  <span className="text-blue-400">{playerClass.sanity}</span>
                </div>
                <div className="flex justify-between text-sm">
                  <span className="text-gray-400">이동속도:</span>
                  <span className="text-yellow-400">{playerClass.movementSpeed}</span>
                </div>
              </div>
              
              <p className="text-gray-300 text-sm mb-3">{playerClass.description}</p>
              
              <div className="mb-3">
                <h4 className="text-xs font-semibold text-amber-300 mb-1">능력:</h4>
                <div className="flex flex-wrap gap-1">
                  {playerClass.abilities.map(ability => (
                    <span key={ability} className="bg-amber-600 text-white px-2 py-1 rounded text-xs">
                      {ability}
                    </span>
                  ))}
                </div>
              </div>
              
              <div className="border-t border-gray-600 pt-2">
                <h4 className="text-xs font-semibold text-red-300 mb-1">패널티:</h4>
                <p className="text-red-400 text-xs">{playerClass.penalty}</p>
              </div>
            </div>
          ))}
        </div>
        
        <div className="text-center mt-8">
          <p className="text-gray-400 text-sm">
            각 직업은 고유한 능력과 패널티를 가지고 있습니다. 신중하게 선택하세요!
          </p>
        </div>
      </div>
    </div>
  );
}
