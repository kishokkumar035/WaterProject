
import { useRef } from "react";
import { Canvas, useFrame } from "@react-three/fiber";
import { Float, ContactShadows, Environment } from "@react-three/drei";
import * as THREE from "three";

function CanModel() {
  const canRef = useRef();

  useFrame((state) => {
    if (!canRef.current) return;

    canRef.current.rotation.y =
      Math.sin(state.clock.elapsedTime * 0.45) * 0.18;

    canRef.current.position.y =
      Math.sin(state.clock.elapsedTime * 0.8) * 0.08;
  });

  const points = [
    new THREE.Vector2(0.48, -1.35),
    new THREE.Vector2(0.58, -1.28),
    new THREE.Vector2(0.67, -1.05),
    new THREE.Vector2(0.7, -0.65),
    new THREE.Vector2(0.68, 0.45),
    new THREE.Vector2(0.61, 0.85),
    new THREE.Vector2(0.43, 1.05),
    new THREE.Vector2(0.34, 1.28),
    new THREE.Vector2(0.34, 1.48),
    new THREE.Vector2(0.25, 1.52),
  ];

  return (
    <group ref={canRef}>
      {/* Transparent water-can body */}
      <mesh>
        <latheGeometry args={[points, 64]} />
        <meshPhysicalMaterial
          color="#9CEBFF"
          roughness={0.12}
          metalness={0.05}
          transmission={0.35}
          thickness={0.8}
          transparent
          opacity={0.72}
          clearcoat={1}
          clearcoatRoughness={0.08}
        />
      </mesh>

      {/* Blue cap */}
      <mesh position={[0, 1.55, 0]}>
        <cylinderGeometry args={[0.29, 0.29, 0.18, 48]} />
        <meshStandardMaterial color="#087EBC" roughness={0.3} />
      </mesh>

      {/* Cap top */}
      <mesh position={[0, 1.65, 0]}>
        <cylinderGeometry args={[0.25, 0.28, 0.05, 48]} />
        <meshStandardMaterial color="#00C2FF" />
      </mesh>

      {/* Blue water inside */}
      <mesh position={[0, -0.48, 0]}>
        <cylinderGeometry args={[0.57, 0.57, 1.25, 64]} />
        <meshPhysicalMaterial
          color="#00B8EF"
          transparent
          opacity={0.55}
          roughness={0.12}
        />
      </mesh>

      {/* Brand label */}
      <mesh position={[0, -0.1, 0.595]}>
        <planeGeometry args={[0.85, 0.65]} />
        <meshStandardMaterial
          color="#FFFFFF"
          roughness={0.35}
        />
      </mesh>
    </group>
  );
}

export default function WaterCan() {
  return (
    <div className="h-[470px] w-full">
      <Canvas
        camera={{ position: [0, 0, 5], fov: 38 }}
        dpr={[1, 1.5]}
        gl={{ antialias: true, alpha: true }}
      >
        <ambientLight intensity={1.5} />
        <directionalLight position={[4, 5, 5]} intensity={3} />
        <pointLight position={[-3, 1, 2]} intensity={2} color="#00C2FF" />

        <Environment preset="city" />

        <Float speed={1.5} rotationIntensity={0.3} floatIntensity={0.5}>
          <CanModel />
        </Float>

        <ContactShadows
          position={[0, -1.55, 0]}
          opacity={0.25}
          scale={4}
          blur={2}
        />
      </Canvas>
    </div>
  );
}
