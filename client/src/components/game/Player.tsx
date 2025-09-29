import { useRef, useEffect } from "react";
import { useFrame, useThree } from "@react-three/fiber";
import { useKeyboardControls } from "@react-three/drei";
import * as THREE from "three";
import { Controls } from "../../App";
import { usePlayer } from "../../lib/stores/usePlayer";
import { useGameState } from "../../lib/stores/useGameState";
import { checkCollision } from "../../lib/gameLogic/collision";

interface PlayerProps {
  camera: THREE.Camera;
}

export default function Player({ camera }: PlayerProps) {
  const { scene } = useThree();
  const [, getKeys] = useKeyboardControls<Controls>();
  const { 
    position, 
    health, 
    sanity, 
    lightOn, 
    selectedClass,
    movePlayer, 
    toggleLight, 
    useAbility,
    takeDamage,
    loseSanity
  } = usePlayer();
  const { gamePhase } = useGameState();
  
  const moveSpeed = useRef(selectedClass?.movementSpeed || 3);
  const mouseSpeed = useRef(0.002);
  const velocity = useRef(new THREE.Vector3());
  const direction = useRef(new THREE.Vector3());
  const euler = useRef(new THREE.Euler(0, 0, 0, 'YXZ'));
  const lastTime = useRef(0);

  // Mouse look controls
  useEffect(() => {
    const handleMouseMove = (event: MouseEvent) => {
      if (document.pointerLockElement && gamePhase === 'playing') {
        euler.current.setFromQuaternion(camera.quaternion);
        euler.current.y -= event.movementX * mouseSpeed.current;
        euler.current.x -= event.movementY * mouseSpeed.current;
        euler.current.x = Math.max(-Math.PI / 2, Math.min(Math.PI / 2, euler.current.x));
        camera.quaternion.setFromEuler(euler.current);
      }
    };

    document.addEventListener('mousemove', handleMouseMove);
    return () => document.removeEventListener('mousemove', handleMouseMove);
  }, [camera, gamePhase]);

  // Handle keyboard input
  useFrame((state, delta) => {
    if (gamePhase !== 'playing') return;

    const keys = getKeys();
    
    // Handle light toggle
    if (keys.light) {
      toggleLight();
    }
    
    // Handle ability use
    if (keys.ability) {
      useAbility();
    }

    // Movement
    direction.current.set(0, 0, 0);
    
    if (keys.forward) direction.current.z -= 1;
    if (keys.backward) direction.current.z += 1;
    if (keys.leftward) direction.current.x -= 1;
    if (keys.rightward) direction.current.x += 1;

    // Normalize direction and apply speed
    if (direction.current.length() > 0) {
      direction.current.normalize();
      
      // Apply camera rotation to movement direction
      direction.current.applyQuaternion(camera.quaternion);
      direction.current.y = 0; // Keep movement horizontal
      direction.current.normalize();
      
      const speed = keys.run ? moveSpeed.current * 1.5 : moveSpeed.current;
      velocity.current.copy(direction.current).multiplyScalar(speed * delta);
      
      // Calculate new position
      const newPosition = new THREE.Vector3().copy(position).add(velocity.current);
      
      // Check for collisions before moving
      const collisionObjects = scene.children.filter(child => 
        child.userData.isWall || child.userData.isObstacle
      );
      
      if (!checkCollision(newPosition, collisionObjects)) {
        movePlayer(newPosition);
        camera.position.copy(newPosition);
        camera.position.y += 1.8; // Eye height
      }
    }

    // Sanity loss in darkness
    if (!lightOn && state.clock.elapsedTime - lastTime.current > 1) {
      loseSanity(1);
      lastTime.current = state.clock.elapsedTime;
    }
  });

  return (
    <>
      {/* Player light source */}
      {lightOn && (
        <spotLight
          position={[position.x, position.y + 1.8, position.z]}
          angle={Math.PI / 6}
          penumbra={0.5}
          intensity={2}
          distance={15}
          castShadow
          shadow-mapSize-width={1024}
          shadow-mapSize-height={1024}
        />
      )}
      
      {/* Player representation (invisible in first person) */}
      <mesh position={position} visible={false}>
        <boxGeometry args={[0.6, 1.8, 0.6]} />
        <meshStandardMaterial color="#4a90e2" />
      </mesh>
    </>
  );
}
