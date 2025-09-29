import { useRef, useEffect, useMemo } from "react";
import { useFrame } from "@react-three/fiber";
import * as THREE from "three";
import { usePlayer } from "../../lib/stores/usePlayer";
import { useGameState } from "../../lib/stores/useGameState";
import { useAudio } from "../../lib/stores/useAudio";

export default function Monster() {
  const monsterRef = useRef<THREE.Mesh>(null);
  const { position: playerPosition } = usePlayer();
  const { gamePhase } = useGameState();
  const { playHit } = useAudio();
  
  // Pre-calculate monster spawn position and patrol points
  const { initialPosition, patrolPoints } = useMemo(() => ({
    initialPosition: new THREE.Vector3(-15, 1, -15),
    patrolPoints: [
      new THREE.Vector3(-15, 1, -15),
      new THREE.Vector3(-10, 1, -15),
      new THREE.Vector3(-10, 1, -10),
      new THREE.Vector3(-15, 1, -10)
    ]
  }), []);

  const monsterPosition = useRef(initialPosition.clone());
  const currentTarget = useRef(0);
  const chaseMode = useRef(false);
  const speed = useRef(2);
  const detectionRange = useRef(8);
  const attackRange = useRef(2);
  const lastAttackTime = useRef(0);

  // Monster AI behavior
  useFrame((state, delta) => {
    if (gamePhase !== 'playing' || !monsterRef.current) return;

    const monster = monsterRef.current;
    const playerPos = new THREE.Vector3(playerPosition.x, playerPosition.y, playerPosition.z);
    const monsterPos = monsterPosition.current;
    
    // Calculate distance to player
    const distanceToPlayer = monsterPos.distanceTo(playerPos);
    
    // Check if player is in detection range
    if (distanceToPlayer < detectionRange.current) {
      chaseMode.current = true;
    } else if (distanceToPlayer > detectionRange.current * 1.5) {
      chaseMode.current = false;
    }

    if (chaseMode.current) {
      // Chase player
      const direction = new THREE.Vector3()
        .subVectors(playerPos, monsterPos)
        .normalize();
      
      monsterPos.add(direction.multiplyScalar(speed.current * delta));
      
      // Attack if close enough
      if (distanceToPlayer < attackRange.current && 
          state.clock.elapsedTime - lastAttackTime.current > 2) {
        playHit();
        usePlayer.getState().takeDamage(10);
        lastAttackTime.current = state.clock.elapsedTime;
      }
      
      // Face player
      monster.lookAt(playerPos.x, monsterPos.y, playerPos.z);
    } else {
      // Patrol behavior
      const target = patrolPoints[currentTarget.current];
      const distanceToTarget = monsterPos.distanceTo(target);
      
      if (distanceToTarget < 1) {
        currentTarget.current = (currentTarget.current + 1) % patrolPoints.length;
      } else {
        const direction = new THREE.Vector3()
          .subVectors(target, monsterPos)
          .normalize();
        
        monsterPos.add(direction.multiplyScalar(speed.current * 0.5 * delta));
        monster.lookAt(target.x, monsterPos.y, target.z);
      }
    }
    
    // Update monster position
    monster.position.copy(monsterPos);
    monsterPosition.current = monsterPos;
  });

  return (
    <group>
      {/* Monster */}
      <mesh 
        ref={monsterRef}
        position={initialPosition}
        castShadow
        userData={{ isMonster: true }}
      >
        <boxGeometry args={[1, 2, 1]} />
        <meshStandardMaterial 
          color={chaseMode.current ? "#8B0000" : "#4B0000"} 
          emissive={chaseMode.current ? "#330000" : "#000000"}
        />
      </mesh>
      
      {/* Monster eyes (glowing) */}
      <mesh position={[monsterPosition.current.x, monsterPosition.current.y + 0.7, monsterPosition.current.z]}>
        <sphereGeometry args={[0.1, 8, 8]} />
        <meshBasicMaterial color="#ff0000" />
      </mesh>
      
      <mesh position={[monsterPosition.current.x, monsterPosition.current.y + 0.7, monsterPosition.current.z]}>
        <sphereGeometry args={[0.1, 8, 8]} />
        <meshBasicMaterial color="#ff0000" />
      </mesh>
    </group>
  );
}
