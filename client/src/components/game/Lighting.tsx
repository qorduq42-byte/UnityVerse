import { useRef } from "react";
import { useFrame } from "@react-three/fiber";
import * as THREE from "three";

export default function Lighting() {
  const torchLight1 = useRef<THREE.PointLight>(null);
  const torchLight2 = useRef<THREE.PointLight>(null);

  // Flickering torch effect
  useFrame((state) => {
    const time = state.clock.elapsedTime;
    
    if (torchLight1.current) {
      torchLight1.current.intensity = 1.5 + Math.sin(time * 5) * 0.2 + Math.sin(time * 3.7) * 0.1;
    }
    
    if (torchLight2.current) {
      torchLight2.current.intensity = 1.3 + Math.sin(time * 4.2) * 0.25 + Math.sin(time * 6.1) * 0.1;
    }
  });

  return (
    <>
      {/* Ambient lighting (very dim) */}
      <ambientLight intensity={0.05} color="#1a1a2e" />
      
      {/* Main directional light (moonlight through ceiling) */}
      <directionalLight
        position={[10, 10, 5]}
        intensity={0.2}
        color="#4a4a6b"
        castShadow
        shadow-mapSize-width={2048}
        shadow-mapSize-height={2048}
        shadow-camera-near={0.5}
        shadow-camera-far={50}
        shadow-camera-left={-20}
        shadow-camera-right={20}
        shadow-camera-top={20}
        shadow-camera-bottom={-20}
      />
      
      {/* Torch lights for atmosphere */}
      <pointLight
        ref={torchLight1}
        position={[9, 3, 9]}
        intensity={1.5}
        distance={8}
        color="#ff6b35"
        castShadow
      />
      
      <pointLight
        ref={torchLight2}
        position={[-9, 3, -9]}
        intensity={1.3}
        distance={8}
        color="#ff6b35"
        castShadow
      />
      
      {/* Torch visual elements */}
      <group>
        <mesh position={[9, 2.5, 9]}>
          <cylinderGeometry args={[0.1, 0.1, 1, 6]} />
          <meshStandardMaterial color="#8B4513" />
        </mesh>
        <mesh position={[9, 3.2, 9]}>
          <sphereGeometry args={[0.2, 8, 8]} />
          <meshBasicMaterial color="#ff6b35" />
        </mesh>
      </group>
      
      <group>
        <mesh position={[-9, 2.5, -9]}>
          <cylinderGeometry args={[0.1, 0.1, 1, 6]} />
          <meshStandardMaterial color="#8B4513" />
        </mesh>
        <mesh position={[-9, 3.2, -9]}>
          <sphereGeometry args={[0.2, 8, 8]} />
          <meshBasicMaterial color="#ff6b35" />
        </mesh>
      </group>
    </>
  );
}
