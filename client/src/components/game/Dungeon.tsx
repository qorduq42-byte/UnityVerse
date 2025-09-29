import { useMemo } from "react";
import { useTexture } from "@react-three/drei";
import * as THREE from "three";
import { dungeonGenerator } from "../../lib/gameLogic/dungeonGenerator";
import { useGameState } from "../../lib/stores/useGameState";

export default function Dungeon() {
  const stoneTexture = useTexture("/textures/asphalt.png");
  const woodTexture = useTexture("/textures/wood.jpg");
  const { gamePhase } = useGameState();
  
  // Configure texture repeating
  stoneTexture.wrapS = stoneTexture.wrapT = THREE.RepeatWrapping;
  stoneTexture.repeat.set(4, 4);
  
  woodTexture.wrapS = woodTexture.wrapT = THREE.RepeatWrapping;
  woodTexture.repeat.set(2, 1);

  // Generate procedural dungeon layout
  const dungeonLayout = useMemo(() => {
    if (gamePhase === 'playing') {
      // Use a consistent seed based on the session for reproducible layouts
      const seed = 12345; // Fixed seed for now, could be based on level/session ID
      return dungeonGenerator.generateDungeon(seed, 3);
    }
    return null;
  }, [gamePhase]);

  const wallProps = useMemo(() => {
    if (!dungeonLayout) return [];
    
    const walls: Array<{
      position: [number, number, number];
      rotation: [number, number, number];
      scale: [number, number, number];
    }> = [];
    
    // Create walls for each room
    dungeonLayout.rooms.forEach(room => {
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

  if (!dungeonLayout) return null;

  return (
    <group>
      {/* Floor */}
      {dungeonLayout.rooms.map((room, index) => (
        <mesh 
          key={`floor-${index}`} 
          position={room.position} 
          rotation={[-Math.PI / 2, 0, 0]}
          receiveShadow
        >
          <planeGeometry args={room.size} />
          <meshStandardMaterial 
            map={stoneTexture} 
            color={room.type === 'treasure' ? '#4A4A00' : room.type === 'boss' ? '#4A0000' : '#FFFFFF'} 
          />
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
      
      {/* Doors */}
      {dungeonLayout.doors.map((door, index) => (
        <group key={`door-${index}`}>
          {!door.isOpen && (
            <mesh
              position={door.position}
              rotation={door.rotation}
              userData={{ isDoor: true, doorId: door.id }}
              castShadow
            >
              <boxGeometry args={[0.2, 3, 2]} />
              <meshStandardMaterial 
                map={woodTexture} 
                color={door.isLocked ? "#8B0000" : "#8B4513"} 
              />
            </mesh>
          )}
          
          {/* Door frame */}
          <mesh
            position={[door.position[0], door.position[1] + 1.5, door.position[2]]}
            rotation={door.rotation}
          >
            <boxGeometry args={[0.3, 0.2, 2.2]} />
            <meshStandardMaterial color="#654321" />
          </mesh>
        </group>
      ))}
      
      {/* Ceiling */}
      {dungeonLayout.rooms.map((room, index) => (
        <mesh 
          key={`ceiling-${index}`} 
          position={[room.position[0], 4, room.position[2]]} 
          rotation={[Math.PI / 2, 0, 0]}
        >
          <planeGeometry args={room.size} />
          <meshStandardMaterial map={stoneTexture} color="#666" />
        </mesh>
      ))}
      
      {/* Room-specific decorations */}
      {dungeonLayout.rooms.map((room, index) => {
        if (room.type === 'treasure') {
          return (
            <mesh 
              key={`treasure-pillar-${index}`}
              position={[room.position[0], 2, room.position[2]]} 
              userData={{ isObstacle: true }} 
              castShadow
            >
              <cylinderGeometry args={[0.5, 0.7, 4, 8]} />
              <meshStandardMaterial color="#FFD700" metalness={0.8} roughness={0.2} />
            </mesh>
          );
        }
        
        if (room.type === 'boss') {
          return (
            <group key={`boss-room-${index}`}>
              <mesh 
                position={[room.position[0] + 3, 2, room.position[2]]} 
                userData={{ isObstacle: true }} 
                castShadow
              >
                <cylinderGeometry args={[0.8, 1, 5, 8]} />
                <meshStandardMaterial color="#8B0000" />
              </mesh>
              <mesh 
                position={[room.position[0] - 3, 2, room.position[2]]} 
                userData={{ isObstacle: true }} 
                castShadow
              >
                <cylinderGeometry args={[0.8, 1, 5, 8]} />
                <meshStandardMaterial color="#8B0000" />
              </mesh>
            </group>
          );
        }
        
        return null;
      })}
      
      {/* Exit portal (visible only in boss room) */}
      <mesh 
        position={dungeonLayout.exitPosition}
        userData={{ isExit: true }}
      >
        <cylinderGeometry args={[1.5, 1.5, 0.1, 16]} />
        <meshBasicMaterial color="#00FF00" transparent opacity={0.6} />
      </mesh>
    </group>
  );
}
