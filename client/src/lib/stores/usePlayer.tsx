import { create } from "zustand";
import * as THREE from "three";
import { PlayerClass } from "../gameLogic/classes";
import { InventoryItem } from "../gameLogic/inventory";

interface PlayerState {
  position: THREE.Vector3;
  health: number;
  sanity: number;
  lightOn: boolean;
  selectedClass: PlayerClass | null;
  inventory: InventoryItem[];
  abilityOnCooldown: boolean;
  
  // Class-specific penalty states
  isStunned: boolean; // Warrior penalty
  stolenItemsLog: string[]; // Rogue penalty
  lostLimbs: number; // Mage penalty (0-2 arms)
  onFire: boolean; // Priest penalty
  fireIntensity: number; // Priest fire effect intensity
  
  // Actions
  movePlayer: (newPosition: THREE.Vector3) => void;
  takeDamage: (amount: number) => void;
  loseSanity: (amount: number) => void;
  restoreSanity: (amount: number) => void;
  toggleLight: () => void;
  selectClass: (playerClass: PlayerClass) => void;
  addToInventory: (item: InventoryItem) => void;
  useAbility: () => void;
  heal: (amount: number) => void;
  
  // Penalty actions
  stunPlayer: (duration: number) => void;
  stealItem: () => void;
  loseLimb: () => void;
  setOnFire: (intensity: number) => void;
  extinguishFire: () => void;
}

export const usePlayer = create<PlayerState>((set, get) => ({
  position: new THREE.Vector3(0, 0, 0),
  health: 100,
  sanity: 100,
  lightOn: false,
  selectedClass: null,
  inventory: [],
  abilityOnCooldown: false,
  
  // Class-specific penalty states
  isStunned: false,
  stolenItemsLog: [],
  lostLimbs: 0,
  onFire: false,
  fireIntensity: 0,
  
  movePlayer: (newPosition: THREE.Vector3) => {
    set({ position: newPosition.clone() });
  },
  
  takeDamage: (amount: number) => {
    set((state) => ({
      health: Math.max(0, state.health - amount),
      sanity: Math.max(0, state.sanity - amount * 0.5) // Taking damage also affects sanity
    }));
  },
  
  loseSanity: (amount: number) => {
    set((state) => ({
      sanity: Math.max(0, state.sanity - amount)
    }));
  },
  
  restoreSanity: (amount: number) => {
    const state = get();
    const maxSanity = state.selectedClass?.sanity || 100;
    set({ sanity: Math.min(maxSanity, state.sanity + amount) });
  },
  
  toggleLight: () => {
    const state = get();
    if (!state.abilityOnCooldown) {
      set({ 
        lightOn: !state.lightOn,
        abilityOnCooldown: true
      });
      
      // Light toggle cooldown
      setTimeout(() => {
        set({ abilityOnCooldown: false });
      }, 500);
    }
  },
  
  selectClass: (playerClass: PlayerClass) => {
    set({
      selectedClass: playerClass,
      health: playerClass.health,
      sanity: playerClass.sanity
    });
  },
  
  addToInventory: (item: InventoryItem) => {
    set((state) => ({
      inventory: [...state.inventory, item]
    }));
  },
  
  useAbility: () => {
    const state = get();
    if (state.abilityOnCooldown || !state.selectedClass) return;
    
    switch (state.selectedClass.id) {
      case 'warrior':
        // Warrior charge ability
        console.log("전사 돌진!");
        break;
      case 'rogue':
        // Rogue stealth ability
        console.log("도적 은신!");
        break;
      case 'mage':
        // Mage fireball ability
        console.log("마법사 파이어볼!");
        break;
      case 'priest':
        // Priest heal ability
        console.log("사제 치유 기도!");
        get().heal(20);
        get().restoreSanity(10);
        break;
    }
    
    set({ abilityOnCooldown: true });
    setTimeout(() => {
      set({ abilityOnCooldown: false });
    }, 3000); // 3 second cooldown
  },
  
  heal: (amount: number) => {
    const state = get();
    const maxHealth = state.selectedClass?.health || 100;
    set({ health: Math.min(maxHealth, state.health + amount) });
  },
  
  // Penalty actions
  stunPlayer: (duration: number) => {
    set({ isStunned: true });
    console.log("전사가 벽에 충돌하여 기절했습니다!");
    setTimeout(() => {
      set({ isStunned: false });
      console.log("전사가 정신을 차렸습니다.");
    }, duration * 1000);
  },
  
  stealItem: () => {
    const state = get();
    if (state.inventory.length > 0 && Math.random() < 0.08) { // 8% chance
      const randomIndex = Math.floor(Math.random() * state.inventory.length);
      const stolenItem = state.inventory[randomIndex];
      const newInventory = state.inventory.filter((_, index) => index !== randomIndex);
      const logMessage = `도적이 ${stolenItem.type}을(를) 훔쳤습니다!`;
      
      set({ 
        inventory: newInventory,
        stolenItemsLog: [...state.stolenItemsLog, logMessage]
      });
      
      console.log(logMessage);
    }
  },
  
  loseLimb: () => {
    const state = get();
    if (state.lostLimbs < 2) {
      const newLostLimbs = state.lostLimbs + 1;
      set({ lostLimbs: newLostLimbs });
      
      // Add "chicken leg" item to inventory for healing
      const chickenLeg = {
        id: `chicken_leg_${Date.now()}`,
        type: 'artifact' as const,
        value: 0,
        name: '구워진 닭다리',
        description: '마법사의 팔이 구워져서 생긴 치유 아이템입니다.'
      };
      
      set({ inventory: [...state.inventory, chickenLeg] });
      
      console.log(`마법사의 팔이 떨어져 나갔습니다! (${newLostLimbs}/2 팔 상실)`);
      
      if (newLostLimbs >= 2) {
        console.log("마법사가 모든 팔을 잃었습니다! 상호작용이 제한됩니다.");
      }
    }
  },
  
  setOnFire: (intensity: number) => {
    set({ onFire: true, fireIntensity: intensity });
    console.log("사제의 기도로 인해 주변이 불타오르기 시작합니다!");
    
    // Fire damage over time
    const fireDamage = setInterval(() => {
      const state = get();
      if (state.onFire) {
        get().takeDamage(5);
        console.log("화염으로 인해 피해를 받습니다!");
      } else {
        clearInterval(fireDamage);
      }
    }, 2000);
    
    // Auto-extinguish after some time
    setTimeout(() => {
      get().extinguishFire();
    }, 10000);
  },
  
  extinguishFire: () => {
    set({ onFire: false, fireIntensity: 0 });
    console.log("화염이 꺼졌습니다.");
  }
}));
