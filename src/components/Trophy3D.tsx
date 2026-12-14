import React, { useMemo, useRef } from 'react';
import { Canvas, useFrame } from '@react-three/fiber';
import * as THREE from 'three';
import { useInView } from '../hooks/useInView';

function TrophyMesh() {
  const trophyRef = useRef<THREE.Group>(null);
  const ringRef = useRef<THREE.Mesh>(null);
  const sparksRef = useRef<THREE.Points>(null);

  const sparkGeo = useMemo(() => {
    const count = 90;
    const positions = new Float32Array(count * 3);
    for (let i = 0; i < count; i++) {
      const r = 1.1 + Math.random() * 1.15;
      const a = Math.random() * Math.PI * 2;
      positions[i * 3] = Math.cos(a) * r;
      positions[i * 3 + 1] = (Math.random() - 0.5) * 2.4;
      positions[i * 3 + 2] = Math.sin(a) * r;
    }
    const g = new THREE.BufferGeometry();
    g.setAttribute('position', new THREE.BufferAttribute(positions, 3));
    return g;
  }, []);

  useFrame(({ clock }, delta) => {
    const t = clock.getElapsedTime();
    if (trophyRef.current) {
      trophyRef.current.rotation.y += delta * 0.65;
      trophyRef.current.position.y = Math.sin(t * 1.8) * 0.08;
    }
    if (ringRef.current) {
      ringRef.current.rotation.z -= delta * 0.5;
    }
    if (sparksRef.current) {
      sparksRef.current.rotation.y -= delta * 0.22;
    }
  });

  return (
    <group>
      <group ref={trophyRef}>
        {/* Cup Bowl */}
        <mesh position={[0, 0.55, 0]}>
          <cylinderGeometry args={[0.72, 0.34, 0.98, 28]} />
          <meshStandardMaterial color="#FFC400" metalness={0.88} roughness={0.18} />
        </mesh>

        {/* Inner Rim Glow */}
        <mesh position={[0, 1.04, 0]} rotation={[Math.PI / 2, 0, 0]}>
          <torusGeometry args={[0.7, 0.045, 14, 48]} />
          <meshStandardMaterial color="#FFE57F" emissive="#FFC400" emissiveIntensity={0.45} metalness={0.9} roughness={0.1} />
        </mesh>

        {/* Trophy Handles */}
        <mesh position={[-0.74, 0.62, 0]} rotation={[0, 0, 0.3]}>
          <torusGeometry args={[0.32, 0.05, 12, 32, Math.PI * 1.3]} />
          <meshStandardMaterial color="#FFC400" metalness={0.88} roughness={0.2} />
        </mesh>
        <mesh position={[0.74, 0.62, 0]} rotation={[0, Math.PI, 0.3]}>
          <torusGeometry args={[0.32, 0.05, 12, 32, Math.PI * 1.3]} />
          <meshStandardMaterial color="#FFC400" metalness={0.88} roughness={0.2} />
        </mesh>

        {/* Stem */}
        <mesh position={[0, -0.18, 0]}>
          <cylinderGeometry args={[0.14, 0.24, 0.55, 20]} />
          <meshStandardMaterial color="#EAB308" metalness={0.85} roughness={0.22} />
        </mesh>

        {/* Pedestal Tier 1 */}
        <mesh position={[0, -0.62, 0]}>
          <cylinderGeometry args={[0.48, 0.56, 0.34, 8]} />
          <meshStandardMaterial color="#0F172A" metalness={0.65} roughness={0.35} />
        </mesh>

        {/* Glowing Cyan Trim on Pedestal */}
        <mesh position={[0, -0.46, 0]} rotation={[Math.PI / 2, 0, 0]}>
          <torusGeometry args={[0.5, 0.02, 10, 32]} />
          <meshBasicMaterial color="#00E5FF" />
        </mesh>

        {/* Pedestal Base */}
        <mesh position={[0, -0.92, 0]}>
          <cylinderGeometry args={[0.64, 0.72, 0.28, 8]} />
          <meshStandardMaterial color="#06162E" metalness={0.7} roughness={0.3} />
        </mesh>
      </group>

      {/* Orbital Holographic Ring */}
      <mesh ref={ringRef} position={[0, -0.98, 0]} rotation={[Math.PI / 2, 0, 0]}>
        <ringGeometry args={[1.05, 1.14, 48]} />
        <meshBasicMaterial color="#00E5FF" transparent opacity={0.55} side={THREE.DoubleSide} />
      </mesh>

      <points ref={sparksRef} geometry={sparkGeo}>
        <pointsMaterial color="#FFC400" size={0.045} transparent opacity={0.85} sizeAttenuation />
      </points>
    </group>
  );
}

export const Trophy3D: React.FC = () => {
  const { ref, inView } = useInView('200px');

  return (
    <div
      ref={ref}
      style={{
        position: 'relative',
        width: '100%',
        height: '330px',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
      }}
      aria-label="3D Animated Gold Hackathon Trophy"
    >
      <div
        style={{
          position: 'absolute',
          inset: '14%',
          borderRadius: '50%',
          background: 'radial-gradient(circle, rgba(255, 196, 0, 0.26) 0%, transparent 72%)',
          filter: 'blur(26px)',
          pointerEvents: 'none',
        }}
      />
      <Canvas
        frameloop={inView ? 'always' : 'demand'}
        dpr={[1, 1.5]}
        camera={{ position: [0, 0.35, 3.8], fov: 42 }}
        gl={{ alpha: true }}
      >
        <ambientLight intensity={0.75} />
        <directionalLight position={[4, 6, 4]} intensity={2.6} color="#FFFBEB" />
        <pointLight position={[-4, 2, 3]} intensity={1.8} color="#00E5FF" />
        <pointLight position={[3, -2, 3]} intensity={1.5} color="#FFC400" />
        <TrophyMesh />
      </Canvas>
    </div>
  );
};
