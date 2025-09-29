import { useRef, useEffect, useState } from "react";
import { useFrame } from "@react-three/fiber";
import * as THREE from "three";
import { usePlayer } from "../../lib/stores/usePlayer";
import { sanitySystem, Hallucination } from "../../lib/gameLogic/sanitySystem";

export default function SanityEffects() {
  const { position, sanity, selectedClass } = usePlayer();
  const [hallucinations, setHallucinations] = useState<Hallucination[]>([]);
  const [visionDistortion, setVisionDistortion] = useState(0);
  const lastUpdate = useRef(0);
  
  // Update sanity effects
  useFrame((state) => {
    if (state.clock.elapsedTime - lastUpdate.current > 0.2) { // Update every 200ms
      const maxSanity = selectedClass?.sanity || 100;
      const effects = sanitySystem.updateSanityEffects(sanity, maxSanity, position);
      
      setHallucinations(effects.hallucinations.filter(h => h.active));
      setVisionDistortion(sanitySystem.getVisionDistortionIntensity());
      
      lastUpdate.current = state.clock.elapsedTime;
    }
  });

  return (
    <group>
      {/* Fake enemies (hallucinations) */}
      {hallucinations
        .filter(h => h.type === 'fake_enemy')
        .map((hallucination) => (
          <FakeEnemy key={hallucination.id} hallucination={hallucination} />
        ))}
      
      {/* Fake items (hallucinations) */}
      {hallucinations
        .filter(h => h.type === 'fake_item')
        .map((hallucination) => (
          <FakeItem key={hallucination.id} hallucination={hallucination} />
        ))}
      
      {/* Fake shadows (hallucinations) */}
      {hallucinations
        .filter(h => h.type === 'fake_shadow')
        .map((hallucination) => (
          <FakeShadow key={hallucination.id} hallucination={hallucination} />
        ))}
      
      {/* Vision distortion effect */}
      {visionDistortion > 0 && (
        <VisionDistortionEffect intensity={visionDistortion} />
      )}
    </group>
  );
}

function FakeEnemy({ hallucination }: { hallucination: Hallucination }) {
  const meshRef = useRef<THREE.Mesh>(null);
  
  useFrame((state) => {
    if (meshRef.current) {
      // Flickering effect for hallucinations
      const flickerIntensity = Math.sin(state.clock.elapsedTime * 10) * 0.5 + 0.5;
      (meshRef.current.material as THREE.MeshStandardMaterial).opacity = 0.3 + flickerIntensity * 0.4;
      
      // Slight movement
      meshRef.current.position.y = hallucination.position.y + Math.sin(state.clock.elapsedTime * 2) * 0.2;
    }
  });

  return (
    <mesh 
      ref={meshRef}
      position={hallucination.position}
      castShadow={false}
    >
      <boxGeometry args={[1, 2, 1]} />
      <meshStandardMaterial 
        color="#FF0000" 
        transparent 
        opacity={0.6}
        emissive="#330000"
      />
    </mesh>
  );
}

function FakeItem({ hallucination }: { hallucination: Hallucination }) {
  const meshRef = useRef<THREE.Mesh>(null);
  
  useFrame((state) => {
    if (meshRef.current) {
      // Floating and flickering
      const flicker = Math.sin(state.clock.elapsedTime * 8) * 0.5 + 0.5;
      (meshRef.current.material as THREE.MeshStandardMaterial).opacity = 0.4 + flicker * 0.3;
      meshRef.current.position.y = hallucination.position.y + 0.5 + Math.sin(state.clock.elapsedTime * 3) * 0.3;
      meshRef.current.rotation.y += 0.02;
    }
  });

  return (
    <mesh 
      ref={meshRef}
      position={hallucination.position}
    >
      <boxGeometry args={[0.5, 0.5, 0.5]} />
      <meshStandardMaterial 
        color="#FFD700" 
        transparent 
        opacity={0.5}
        emissive="#443300"
      />
    </mesh>
  );
}

function FakeShadow({ hallucination }: { hallucination: Hallucination }) {
  const meshRef = useRef<THREE.Mesh>(null);
  
  useFrame((state) => {
    if (meshRef.current) {
      // Subtle movement and opacity changes
      const opacity = Math.sin(state.clock.elapsedTime * 4) * 0.3 + 0.4;
      (meshRef.current.material as THREE.MeshBasicMaterial).opacity = opacity;
      
      // Slight position shift
      const shift = Math.sin(state.clock.elapsedTime * 2) * 0.5;
      meshRef.current.position.x = hallucination.position.x + shift;
    }
  });

  return (
    <mesh 
      ref={meshRef}
      position={[hallucination.position.x, 0.1, hallucination.position.z]}
      rotation={[-Math.PI / 2, 0, 0]}
    >
      <planeGeometry args={[2, 3]} />
      <meshBasicMaterial 
        color="#000000" 
        transparent 
        opacity={0.4}
        side={THREE.DoubleSide}
      />
    </mesh>
  );
}

function VisionDistortionEffect({ intensity }: { intensity: number }) {
  const meshRef = useRef<THREE.Mesh>(null);
  const { position } = usePlayer();
  
  useFrame((state) => {
    if (meshRef.current) {
      // Create wavering distortion effect
      const time = state.clock.elapsedTime;
      meshRef.current.position.copy(position);
      meshRef.current.position.y += 1.8; // Eye level
      meshRef.current.position.z -= 0.5; // Slightly in front of player
      
      // Animate the distortion
      (meshRef.current.material as THREE.MeshBasicMaterial).opacity = intensity * (0.1 + Math.sin(time * 5) * 0.05);
      meshRef.current.rotation.z = Math.sin(time * 3) * intensity * 0.1;
    }
  });

  return (
    <mesh ref={meshRef}>
      <planeGeometry args={[4, 3]} />
      <meshBasicMaterial 
        color="#800080" 
        transparent 
        opacity={intensity * 0.15}
        side={THREE.DoubleSide}
      />
    </mesh>
  );
}