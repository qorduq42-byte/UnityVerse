import { useMemo } from "react";
import { useTexture } from "@react-three/drei";
import * as THREE from "three";

export default function Dungeon() {
  const stoneTexture = useTexture("/textures/asphalt.png");
  const woodTexture = useTexture("/textures/wood.jpg");
  
  // Configure texture repeating
  stoneTexture.wrapS = stoneTexture.wrapT = THREE.RepeatWrapping;
  stoneTexture.repeat.set(4, 4);
  
  woodTexture.wrapS = woodTexture.wrapT = THREE.RepeatWrapping;
  woodTexture.repeat.set(2, 1);

  // Pre-calculate dungeon layout
  const dungeonLayout = useMemo(() => {
    const rooms = [];
    
    // Main room
    rooms.push({
      position: [0, 0, 0] as [number, number, number],
      size: [20, 20] as [number, number],
      type: 'main'
    });
    
    // Side chambers
    rooms.push({
      position: [15, 0, -10] as [number, number, number],
      size: [8, 8] as [number, number],
      type: 'chamber'
    });
    
    rooms.push({
      position: [-15, 0, 10] as [number, number, number],
      size: [8, 8] as [number, number],
      type: 'chamber'
    });
    
    return rooms;
  }, []);

  const wallProps = useMemo(() => {
    const walls = [];
    
    // Create walls for each room
    dungeonLayout.forEach(room => {
      const [x, y, z] = room.position;
      const [width, depth] = room.size;
      
      // North wall
      walls.push({
        position: [x, 2, z - depth/2] as [number, number, number],
        rotation: [0, 0, 0] as [number, number, number],
        scale: [width, 4, 0.5] as [number, number, number]
      });
      
      // South wall
      walls.push({
        position: [x, 2, z + depth/2] as [number, number, number],
        rotation: [0, 0, 0] as [number, number, number],
        scale: [width, 4, 0.5] as [number, number, number]
      });
      
      // East wall
      walls.push({
        position: [x + width/2, 2, z] as [number, number, number],
        rotation: [0, 0, 0] as [number, number, number],
        scale: [0.5, 4, depth] as [number, number, number]
      });
      
      // West wall
      walls.push({
        position: [x - width/2, 2, z] as [number, number, number],
        rotation: [0, 0, 0] as [number, number, number],
        scale: [0.5, 4, depth] as [number, number, number]
      });
    });
    
    return walls;
  }, [dungeonLayout]);

  return (
    <group>
      {/* Floor */}
      {dungeonLayout.map((room, index) => (
        <mesh 
          key={`floor-${index}`} 
          position={room.position} 
          rotation={[-Math.PI / 2, 0, 0]}
          receiveShadow
        >
          <planeGeometry args={room.size} />
          <meshStandardMaterial map={stoneTexture} />
        </mesh>
      ))}
      
      {/* Walls */}
      {wallProps.map((wall, index) => (
        <mesh
          key={`wall-${index}`}
          position={wall.position}
          rotation={wall.rotation}
          scale={wall.scale}
          userData={{ isWall: true }}
          castShadow
          receiveShadow
        >
          <boxGeometry args={[1, 1, 1]} />
          <meshStandardMaterial map={woodTexture} color="#8B4513" />
        </mesh>
      ))}
      
      {/* Ceiling */}
      {dungeonLayout.map((room, index) => (
        <mesh 
          key={`ceiling-${index}`} 
          position={[room.position[0], 4, room.position[2]]} 
          rotation={[Math.PI / 2, 0, 0]}
        >
          <planeGeometry args={room.size} />
          <meshStandardMaterial map={stoneTexture} color="#666" />
        </mesh>
      ))}
      
      {/* Pillars for atmosphere */}
      <mesh position={[8, 2, 8]} userData={{ isObstacle: true }} castShadow>
        <cylinderGeometry args={[0.5, 0.7, 4, 8]} />
        <meshStandardMaterial color="#654321" />
      </mesh>
      
      <mesh position={[-8, 2, -8]} userData={{ isObstacle: true }} castShadow>
        <cylinderGeometry args={[0.5, 0.7, 4, 8]} />
        <meshStandardMaterial color="#654321" />
      </mesh>
    </group>
  );
}
