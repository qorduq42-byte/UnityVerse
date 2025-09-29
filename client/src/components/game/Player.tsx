import { useRef, useEffect } from "react";
import { useFrame, useThree } from "@react-three/fiber";
import { useKeyboardControls } from "@react-three/drei";
import * as THREE from "three";
import { Controls } from "../../App";
import { usePlayer } from "../../lib/stores/usePlayer";
import { useGameState } from "../../lib/stores/useGameState";
import { checkCollision } from "../../lib/gameLogic/collision";
import { sanitySystem } from "../../lib/gameLogic/sanitySystem";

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
    isStunned,
    lostLimbs,
    onFire,
    fireIntensity,
    abilityOnCooldown,
    movePlayer, 
    toggleLight, 
    useAbility,
    takeDamage,
    loseSanity,
    stunPlayer,
    stealItem,
    loseLimb,
    setOnFire
  } = usePlayer();
  const { gamePhase } = useGameState();
  
  const moveSpeed = useRef(3);
  const mouseSpeed = useRef(0.002);
  const velocity = useRef(new THREE.Vector3());
  const direction = useRef(new THREE.Vector3());
  const euler = useRef(new THREE.Euler(0, 0, 0, 'YXZ'));
  const lastTime = useRef(0);
  const lastSanityUpdate = useRef(0);
  
  // Update movement speed when class changes
  useEffect(() => {
    if (selectedClass) {
      moveSpeed.current = selectedClass.movementSpeed;
    }
  }, [selectedClass]);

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
    
    // Check if player is stunned (warrior penalty)
    if (isStunned) {
      return; // Can't do anything while stunned
    }
    
    // Handle light toggle (limited if mage lost limbs)
    if (keys.light && (selectedClass?.id !== 'mage' || lostLimbs < 2)) {
      toggleLight();
    }
    
    // Handle ability use (limited if mage lost limbs)
    if (keys.ability && (selectedClass?.id !== 'mage' || lostLimbs < 2)) {
      // Only apply penalties if ability is not on cooldown
      if (!abilityOnCooldown) {
        useAbility(); // Use ability first
        
        // Apply class-specific ability penalties AFTER successful ability use
        if (selectedClass?.id === 'mage') {
          loseLimb(); // Mage loses limb when using fireball
        } else if (selectedClass?.id === 'priest') {
          setOnFire(3); // Priest sets surroundings on fire
        }
      }
    }

    // Movement (affected by fire for priest)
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
      
      let speed = keys.run ? moveSpeed.current * 1.5 : moveSpeed.current;
      
      // Reduce speed if on fire (priest penalty)
      if (onFire) {
        speed *= 0.7; // 30% speed reduction
      }
      
      // Reduce speed if mage lost limbs
      if (selectedClass?.id === 'mage' && lostLimbs > 0) {
        speed *= (2 - lostLimbs) / 2; // Gradual speed reduction
      }
      
      velocity.current.copy(direction.current).multiplyScalar(speed * delta);
      
      // Calculate new position
      const newPosition = new THREE.Vector3().copy(position).add(velocity.current);
      
      // Check for collisions before moving
      const collisionObjects = scene.children.filter(child => 
        child.userData.isWall || child.userData.isObstacle
      );
      
      // Warrior charge collision check
      if (selectedClass?.id === 'warrior' && keys.run && checkCollision(newPosition, collisionObjects)) {
        stunPlayer(2.5); // Stun for 2.5 seconds
        console.log("전사가 벽에 충돌했습니다!");
      } else if (!checkCollision(newPosition, collisionObjects)) {
        movePlayer(newPosition);
        camera.position.copy(newPosition);
        camera.position.y += 1.8; // Eye height
      }
    }
    
    // Rogue item stealing (passive penalty)
    if (selectedClass?.id === 'rogue' && Math.random() < 0.0001) { // Very low chance per frame
      stealItem();
    }

    // Sanity loss in darkness
    if (!lightOn && state.clock.elapsedTime - lastTime.current > 1) {
      loseSanity(1);
      lastTime.current = state.clock.elapsedTime;
    }
    
    // Update sanity effects
    if (state.clock.elapsedTime - lastSanityUpdate.current > 0.1) { // Update every 100ms
      const maxSanity = selectedClass?.sanity || 100;
      const sanityEffects = sanitySystem.updateSanityEffects(sanity, maxSanity, position);
      
      // Handle critical sanity events
      if (sanity < maxSanity * 0.1 && Math.random() < 0.001) {
        sanitySystem.triggerPanicAttack(position);
      }
      
      lastSanityUpdate.current = state.clock.elapsedTime;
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
          intensity={onFire ? 4 : 2} // Brighter when on fire
          distance={15}
          color={onFire ? "#FF4500" : "#FFFFFF"} // Orange when on fire
          castShadow
          shadow-mapSize-width={1024}
          shadow-mapSize-height={1024}
        />
      )}
      
      {/* Fire effect around player (priest penalty) */}
      {onFire && (
        <group position={position}>
          <pointLight
            position={[0, 1, 0]}
            intensity={fireIntensity}
            distance={5}
            color="#FF4500"
          />
          
          {/* Fire particles visualization */}
          <mesh position={[0, 1, 0]}>
            <sphereGeometry args={[2, 8, 8]} />
            <meshBasicMaterial 
              color="#FF4500" 
              transparent 
              opacity={0.3}
              side={THREE.DoubleSide}
            />
          </mesh>
        </group>
      )}
      
      {/* Stun effect (warrior penalty) */}
      {isStunned && (
        <group position={[position.x, position.y + 2.5, position.z]}>
          <mesh>
            <sphereGeometry args={[0.3, 8, 8]} />
            <meshBasicMaterial color="#FFFF00" />
          </mesh>
          <mesh position={[0.5, 0, 0]}>
            <sphereGeometry args={[0.2, 8, 8]} />
            <meshBasicMaterial color="#FFFF00" />
          </mesh>
          <mesh position={[-0.5, 0, 0]}>
            <sphereGeometry args={[0.2, 8, 8]} />
            <meshBasicMaterial color="#FFFF00" />
          </mesh>
        </group>
      )}
      
      {/* Lost limbs indicator (mage penalty) */}
      {lostLimbs > 0 && (
        <group position={position}>
          {Array.from({ length: lostLimbs }).map((_, index) => (
            <mesh 
              key={index}
              position={[index - 0.5, 0.2, 0]}
              rotation={[Math.PI / 2, 0, 0]}
            >
              <cylinderGeometry args={[0.1, 0.15, 0.8, 6]} />
              <meshStandardMaterial color="#8B4513" />
            </mesh>
          ))}
        </group>
      )}
      
      {/* Player representation (invisible in first person) */}
      <mesh position={position} visible={false}>
        <boxGeometry args={[0.6, 1.8, 0.6]} />
        <meshStandardMaterial color="#4a90e2" />
      </mesh>
    </>
  );
}
