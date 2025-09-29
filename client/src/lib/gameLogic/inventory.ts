export interface InventoryItem {
  id: string;
  type: 'corpse' | 'treasure' | 'key' | 'artifact';
  name?: string;
  value: number;
  description?: string;
  rarity?: 'common' | 'rare' | 'legendary';
}

export function createInventoryItem(
  id: string,
  type: InventoryItem['type'],
  value: number,
  options?: Partial<InventoryItem>
): InventoryItem {
  return {
    id,
    type,
    value,
    name: options?.name || getDefaultName(type),
    description: options?.description || getDefaultDescription(type),
    rarity: options?.rarity || 'common',
    ...options
  };
}

function getDefaultName(type: InventoryItem['type']): string {
  switch (type) {
    case 'corpse':
      return '모험가의 시신';
    case 'treasure':
      return '보물 상자';
    case 'key':
      return '고대 열쇠';
    case 'artifact':
      return '신비한 유물';
    default:
      return '알 수 없는 아이템';
  }
}

function getDefaultDescription(type: InventoryItem['type']): string {
  switch (type) {
    case 'corpse':
      return '던전에서 발견된 모험가의 유해입니다.';
    case 'treasure':
      return '귀중한 보물이 들어있는 상자입니다.';
    case 'key':
      return '어딘가의 문을 열 수 있을 것 같습니다.';
    case 'artifact':
      return '강력한 마법이 깃든 고대 유물입니다.';
    default:
      return '설명이 없습니다.';
  }
}

export function calculateInventoryValue(inventory: InventoryItem[]): number {
  return inventory.reduce((total, item) => total + item.value, 0);
}

export function sortInventoryByValue(inventory: InventoryItem[]): InventoryItem[] {
  return [...inventory].sort((a, b) => b.value - a.value);
}

export function filterInventoryByType(
  inventory: InventoryItem[], 
  type: InventoryItem['type']
): InventoryItem[] {
  return inventory.filter(item => item.type === type);
}
