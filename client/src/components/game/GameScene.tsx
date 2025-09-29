import { useEffect } from "react";
import { useThree } from "@react-three/fiber";
import Player from "./Player";
import Dungeon from "./Dungeon";
import Lighting from "./Lighting";
import Monster from "./Monster";
import Collectibles from "./Collectibles";
import SanityEffects from "./SanityEffects";
import { useGameState } from "../../lib/stores/useGameState";

export default function GameScene() {
  const { camera } = useThree();
  const { gamePhase, startGame } = useGameState();

  useEffect(() => {
    if (gamePhase === 'playing') {
      // Lock pointer for first-person controls
      const canvas = document.querySelector('canvas');
      if (canvas) {
        canvas.addEventListener('click', () => {
          canvas.requestPointerLock();
        });
      }
    }
  }, [gamePhase]);

  useEffect(() => {
    if (gamePhase === 'menu') {
      startGame();
    }
  }, [gamePhase, startGame]);

  return (
    <>
      <Lighting />
      <Player camera={camera} />
      <Dungeon />
      <Monster />
      <Collectibles />
      <SanityEffects />
    </>
  );
}
