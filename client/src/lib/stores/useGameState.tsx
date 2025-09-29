import { create } from "zustand";
import { subscribeWithSelector } from "zustand/middleware";

export type GamePhase = "menu" | "playing" | "ended";

interface GameState {
  gamePhase: GamePhase;
  score: number;
  timer: number;
  objectivesCompleted: number;
  totalObjectives: number;
  
  // Actions
  startGame: () => void;
  endGame: () => void;
  addScore: (points: number) => void;
  setTimer: (time: number) => void;
  completeObjective: () => void;
  resetGame: () => void;
}

export const useGameState = create<GameState>()(
  subscribeWithSelector((set, get) => ({
    gamePhase: "menu",
    score: 0,
    timer: 0,
    objectivesCompleted: 0,
    totalObjectives: 5, // Number of collectibles
    
    startGame: () => {
      set({ 
        gamePhase: "playing",
        score: 0,
        timer: 0,
        objectivesCompleted: 0
      });
    },
    
    endGame: () => {
      set({ gamePhase: "ended" });
    },
    
    addScore: (points: number) => {
      set((state) => ({ score: state.score + points }));
    },
    
    setTimer: (time: number) => {
      set({ timer: time });
    },
    
    completeObjective: () => {
      const state = get();
      const newCompleted = state.objectivesCompleted + 1;
      set({ objectivesCompleted: newCompleted });
      
      // End game if all objectives completed
      if (newCompleted >= state.totalObjectives) {
        set({ gamePhase: "ended" });
      }
    },
    
    resetGame: () => {
      set({
        gamePhase: "menu",
        score: 0,
        timer: 0,
        objectivesCompleted: 0
      });
    }
  }))
);

// Timer subscription for automatic game timer
if (typeof window !== 'undefined') {
  let gameStartTime = 0;
  let timerInterval: NodeJS.Timeout;

  useGameState.subscribe(
    (state) => state.gamePhase,
    (phase) => {
      if (phase === 'playing') {
        gameStartTime = Date.now();
        timerInterval = setInterval(() => {
          const elapsed = (Date.now() - gameStartTime) / 1000;
          useGameState.getState().setTimer(elapsed);
        }, 100);
      } else {
        if (timerInterval) {
          clearInterval(timerInterval);
        }
      }
    }
  );
}
