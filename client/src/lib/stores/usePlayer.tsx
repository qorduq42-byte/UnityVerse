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
}

export const usePlayer = create<PlayerState>((set, get) => ({
  position: new THREE.Vector3(0, 0, 0),
  health: 100,
  sanity: 100,
  lightOn: false,
  selectedClass: null,
  inventory: [],
  abilityOnCooldown: false,
  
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
  }
}));
