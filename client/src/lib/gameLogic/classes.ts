export interface PlayerClass {
  id: string;
  name: string;
  description: string;
  health: number;
  sanity: number;
  movementSpeed: number;
  abilities: string[];
  penalty: string;
}

export const PLAYER_CLASSES: { [key: string]: PlayerClass } = {
  warrior: {
    id: 'warrior',
    name: '전사',
    description: '방패 돌진으로 적을 밀어내고 문을 부술 수 있습니다.',
    health: 120,
    sanity: 80,
    movementSpeed: 3,
    abilities: ['charge', 'taunt'],
    penalty: '돌진 중 벽에 충돌하면 기절합니다.'
  },
  rogue: {
    id: 'rogue',
    name: '도적',
    description: '더 많은 아이템을 소지할 수 있고 빠르게 이동합니다.',
    health: 80,
    sanity: 90,
    movementSpeed: 4,
    abilities: ['stealth', 'lockpick'],
    penalty: '아이템을 버릴 수 없으며 가끔 동료의 아이템을 훔칩니다.'
  },
  mage: {
    id: 'mage',
    name: '마법사',
    description: '파이어볼로 적을 공격하고 길을 밝힐 수 있습니다.',
    health: 70,
    sanity: 100,
    movementSpeed: 2.5,
    abilities: ['fireball', 'light'],
    penalty: '파이어볼 사용 시 팔이 떨어져 나갑니다.'
  },
  priest: {
    id: 'priest',
    name: '사제',
    description: '강력한 치유 기도를 할 수 있습니다.',
    health: 90,
    sanity: 110,
    movementSpeed: 2.8,
    abilities: ['heal', 'bless'],
    penalty: '기도 중에는 움직일 수 없고 주변이 불타오를 수 있습니다.'
  }
};

export function getClassById(id: string): PlayerClass | null {
  return PLAYER_CLASSES[id] || null;
}

export function getAllClasses(): PlayerClass[] {
  return Object.values(PLAYER_CLASSES);
}
