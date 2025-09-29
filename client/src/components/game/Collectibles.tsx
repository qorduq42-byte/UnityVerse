import { useRef, useMemo } from "react";
import { useFrame } from "@react-three/fiber";
import * as THREE from "three";
import { usePlayer } from "../../lib/stores/usePlayer";
import { useGameState } from "../../lib/stores/useGameState";
import { useAudio } from "../../lib/stores/useAudio";

interface CollectibleItem {
  id: string;
  position: THREE.Vector3;
  type: 'corpse' | 'treasure' | 'key';
  value: number;
  collected: boolean;
}

export default function Collectibles() {
  const { position: playerPosition, addToInventory } = usePlayer();
  const { addScore } = useGameState();
  const { playSuccess } = useAudio();
  
  // Pre-calculate collectible positions
  const collectibles = useMemo<CollectibleItem[]>(() => [
    {
      id: 'corpse1',
      position: new THREE.Vector3(5, 0.5, 5),
      type: 'corpse',
      value: 50,
      collected: false
    },
    {
      id: 'corpse2',
      position: new THREE.Vector3(-12, 0.5, 8),
      type: 'corpse',
      value: 75,
      collected: false
    },
    {
      id: 'treasure1',
      position: new THREE.Vector3(12, 0.5, -8),
      type: 'treasure',
      value: 100,
      collected: false
    },
    {
      id: 'treasure2',
      position: new THREE.Vector3(-5, 0.5, -12),
      type: 'treasure',
      value: 80,
      collected: false
    },
    {
      id: 'key1',
      position: new THREE.Vector3(0, 0.5, 15),
      type: 'key',
      value: 25,
      collected: false
    }
  ], []);

  const itemsRef = useRef<CollectibleItem[]>(collectibles);
  const collectRange = 2;

  // Floating animation for items
  useFrame((state) => {
    const time = state.clock.elapsedTime;
    
    itemsRef.current.forEach((item, index) => {
      if (!item.collected) {
        // Add floating motion
        item.position.y = 0.5 + Math.sin(time * 2 + index) * 0.2;
      }
    });
  });

  // Check for collection
  useFrame(() => {
    const playerPos = new THREE.Vector3(playerPosition.x, playerPosition.y, playerPosition.z);
    
    itemsRef.current.forEach((item) => {
      if (!item.collected) {
        const distance = playerPos.distanceTo(item.position);
        
        if (distance < collectRange) {
          item.collected = true;
          addToInventory(item);
          addScore(item.value);
          playSuccess();
          console.log(`Collected ${item.type} for ${item.value} points!`);
        }
      }
    });
  });

  const getItemColor = (type: string): string => {
    switch (type) {
      case 'corpse': return '#8B4513';
      case 'treasure': return '#FFD700';
      case 'key': return '#C0C0C0';
      default: return '#FFFFFF';
    }
  };

  const getItemEmissive = (type: string): string => {
    switch (type) {
      case 'corpse': return '#2B1B0B';
      case 'treasure': return '#4A3300';
      case 'key': return '#303030';
      default: return '#000000';
    }
  };

  return (
    <group>
      {itemsRef.current.map((item) => {
        if (item.collected) return null;
        
        return (
          <group key={item.id}>
            {/* Main item */}
            <mesh position={item.position} castShadow>
              {item.type === 'corpse' && <boxGeometry args={[1.5, 0.3, 0.8]} />}
              {item.type === 'treasure' && <boxGeometry args={[0.5, 0.5, 0.5]} />}
              {item.type === 'key' && <cylinderGeometry args={[0.1, 0.1, 0.8, 6]} />}
              <meshStandardMaterial 
                color={getItemColor(item.type)}
                emissive={getItemEmissive(item.type)}
                metalness={item.type === 'treasure' ? 0.8 : 0.2}
                roughness={item.type === 'treasure' ? 0.2 : 0.8}
              />
            </mesh>
            
            {/* Glow effect */}
            <pointLight
              position={[item.position.x, item.position.y + 1, item.position.z]}
              intensity={0.5}
              distance={3}
              color={getItemColor(item.type)}
            />
            
            {/* Collection hint */}
            <mesh position={[item.position.x, item.position.y + 1.5, item.position.z]}>
              <ringGeometry args={[0.3, 0.4, 8]} />
              <meshBasicMaterial 
                color={getItemColor(item.type)} 
                transparent 
                opacity={0.6}
                side={THREE.DoubleSide}
              />
            </mesh>
          </group>
        );
      })}
    </group>
  );
}
