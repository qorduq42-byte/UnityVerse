import { Canvas } from "@react-three/fiber";
import { Suspense, useEffect, useState } from "react";
import { KeyboardControls } from "@react-three/drei";
import { useAudio } from "./lib/stores/useAudio";
import { useGameState } from "./lib/stores/useGameState";
import "@fontsource/inter";

// Import game components
import GameScene from "./components/game/GameScene";
import GameUI from "./components/ui/GameUI";
import ClassSelection from "./components/ui/ClassSelection";

// Define control keys for the game
export enum Controls {
  forward = 'forward',
  backward = 'backward',
  leftward = 'leftward',
  rightward = 'rightward',
  interact = 'interact',
  light = 'light',
  ability = 'ability',
  inventory = 'inventory',
  run = 'run'
}

const controls = [
  { name: Controls.forward, keys: ["KeyW", "ArrowUp"] },
  { name: Controls.backward, keys: ["KeyS", "ArrowDown"] },
  { name: Controls.leftward, keys: ["KeyA", "ArrowLeft"] },
  { name: Controls.rightward, keys: ["KeyD", "ArrowRight"] },
  { name: Controls.interact, keys: ["KeyE"] },
  { name: Controls.light, keys: ["KeyF"] },
  { name: Controls.ability, keys: ["Space"] },
  { name: Controls.inventory, keys: ["KeyI"] },
  { name: Controls.run, keys: ["ShiftLeft"] }
];

function App() {
  const { gamePhase } = useGameState();
  const [showCanvas, setShowCanvas] = useState(false);

  // Initialize audio
  useEffect(() => {
    const initAudio = () => {
      try {
        const backgroundMusic = new Audio("/sounds/background.mp3");
        backgroundMusic.loop = true;
        backgroundMusic.volume = 0.3;
        
        const hitSound = new Audio("/sounds/hit.mp3");
        hitSound.volume = 0.5;
        
        const successSound = new Audio("/sounds/success.mp3");
        successSound.volume = 0.7;
        
        useAudio.getState().setBackgroundMusic(backgroundMusic);
        useAudio.getState().setHitSound(hitSound);
        useAudio.getState().setSuccessSound(successSound);
      } catch (error) {
        console.log("Audio initialization failed:", error);
      }
    };

    initAudio();
    setShowCanvas(true);
  }, []);

  return (
    <div style={{ width: '100vw', height: '100vh', position: 'relative', overflow: 'hidden' }}>
      {showCanvas && (
        <KeyboardControls map={controls}>
          {gamePhase === 'menu' && <ClassSelection />}

          {(gamePhase === 'playing' || gamePhase === 'ended') && (
            <>
              <Canvas
                shadows
                camera={{
                  position: [0, 1.8, 0],
                  fov: 75,
                  near: 0.1,
                  far: 100
                }}
                gl={{
                  antialias: true,
                  powerPreference: "high-performance"
                }}
              >
                <color attach="background" args={["#0a0a0a"]} />
                
                <Suspense fallback={null}>
                  <GameScene />
                </Suspense>
              </Canvas>
              <GameUI />
            </>
          )}
        </KeyboardControls>
      )}
    </div>
  );
}

export default App;
