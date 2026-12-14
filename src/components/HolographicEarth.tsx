import React, { useMemo, useRef } from 'react';
import { Canvas, useFrame } from '@react-three/fiber';
import * as THREE from 'three';
import { useInView } from '../hooks/useInView';

function EarthCore({ reducedComplexity }: { reducedComplexity: boolean }) {
  const globeRef = useRef<THREE.Group>(null);
  const ring1Ref = useRef<THREE.Mesh>(null);
  const ring2Ref = useRef<THREE.Mesh>(null);
  const radarRef = useRef<THREE.Mesh>(null);
  const particlesRef = useRef<THREE.Points>(null);

  // Tech nodes distributed over sphere surface
  const nodePositions = useMemo(() => {
    const count = reducedComplexity ? 28 : 54;
    const coords: [number, number, number][] = [];
    for (let i = 0; i < count; i++) {
      const phi = Math.acos(1 - (2 * (i + 0.5)) / count);
      const theta = Math.PI * (1 + Math.sqrt(5)) * i;
      const r = 1.48;
      coords.push([
        r * Math.sin(phi) * Math.cos(theta),
        r * Math.cos(phi),
        r * Math.sin(phi) * Math.sin(theta),
      ]);
    }
    return coords;
  }, [reducedComplexity]);

  const particleGeo = useMemo(() => {
    const count = reducedComplexity ? 160 : 340;
    const positions = new Float32Array(count * 3);
    for (let i = 0; i < count; i++) {
      const r = 1.7 + Math.random() * 1.1;
      const theta = Math.random() * Math.PI * 2;
      const phi = Math.acos(2 * Math.random() - 1);
      positions[i * 3] = r * Math.sin(phi) * Math.cos(theta);
      positions[i * 3 + 1] = r * Math.cos(phi) * 0.65;
      positions[i * 3 + 2] = r * Math.sin(phi) * Math.sin(theta);
    }
    const geo = new THREE.BufferGeometry();
    geo.setAttribute('position', new THREE.BufferAttribute(positions, 3));
    return geo;
  }, [reducedComplexity]);

  useFrame(({ clock }, delta) => {
    const t = clock.getElapsedTime();
    if (globeRef.current) {
      globeRef.current.rotation.y += delta * 0.24;
    }
    if (ring1Ref.current) {
      ring1Ref.current.rotation.z += delta * 0.35;
    }
    if (ring2Ref.current) {
      ring2Ref.current.rotation.z -= delta * 0.25;
    }
    if (particlesRef.current) {
      particlesRef.current.rotation.y -= delta * 0.08;
    }
    if (radarRef.current) {
      const pulse = (t * 0.55) % 1;
      const scale = 1 + pulse * 0.85;
      radarRef.current.scale.set(scale, scale, 1);
      const mat = radarRef.current.material as THREE.MeshBasicMaterial;
      mat.opacity = (1 - pulse) * 0.65;
    }
  });

  return (
    <group position={[0, -0.05, 0]}>
      {/* Main Rotating Holographic Globe */}
      <group ref={globeRef}>
        {/* Deep Charcoal Translucent Core */}
        <mesh>
          <sphereGeometry args={[1.42, 32, 32]} />
          <meshBasicMaterial color="#061217" transparent opacity={0.62} />
        </mesh>

        {/* Holographic Longitude/Latitude Wireframe */}
        <mesh>
          <sphereGeometry args={[1.45, reducedComplexity ? 16 : 24, reducedComplexity ? 12 : 18]} />
          <meshBasicMaterial color="#14F1D9" wireframe transparent opacity={0.44} />
        </mesh>

        {/* Inner Cyan Continent/Lattice Shell */}
        <mesh>
          <icosahedronGeometry args={[1.47, reducedComplexity ? 1 : 2]} />
          <meshBasicMaterial color="#00E5FF" wireframe transparent opacity={0.28} />
        </mesh>

        {/* Glowing Tech Nodes */}
        {nodePositions.map((pos, idx) => (
          <mesh key={idx} position={pos}>
            <sphereGeometry args={[idx % 4 === 0 ? 0.042 : 0.025, 8, 8]} />
            <meshBasicMaterial
              color={idx % 7 === 0 ? '#FF1744' : idx % 5 === 0 ? '#FFC400' : '#00E5FF'}
            />
          </mesh>
        ))}
      </group>

      {/* Orbital Command Rings */}
      <mesh ref={ring1Ref} rotation={[Math.PI / 2.3, 0.2, 0]}>
        <torusGeometry args={[2.05, 0.014, 12, 80]} />
        <meshBasicMaterial color="#00E5FF" transparent opacity={0.85} />
      </mesh>
      <mesh ref={ring2Ref} rotation={[Math.PI / 2.7, -0.35, 0]}>
        <torusGeometry args={[2.38, 0.01, 12, 80]} />
        <meshBasicMaterial color="#14F1D9" transparent opacity={0.55} />
      </mesh>

      {/* Radar Pulse Ring on Base Plane */}
      <mesh ref={radarRef} position={[0, -1.1, 0]} rotation={[-Math.PI / 2, 0, 0]}>
        <ringGeometry args={[1.55, 1.66, 64]} />
        <meshBasicMaterial color="#00E5FF" transparent opacity={0.6} side={THREE.DoubleSide} />
      </mesh>

      {/* Vertical Energy Beams */}
      <mesh position={[0, 0.2, 0]}>
        <cylinderGeometry args={[0.015, 0.015, 3.3, 8]} />
        <meshBasicMaterial color="#00E5FF" transparent opacity={0.35} />
      </mesh>

      {/* Floating Digital Particles */}
      <points ref={particlesRef} geometry={particleGeo}>
        <pointsMaterial color="#00E5FF" size={0.035} transparent opacity={0.8} sizeAttenuation />
      </points>
    </group>
  );
}

export const HolographicEarth: React.FC<{ reducedComplexity?: boolean }> = ({
  reducedComplexity = false,
}) => {
  const { ref, inView } = useInView('200px');

  return (
    <div
      ref={ref}
      style={{
        position: 'relative',
        width: '100%',
        height: reducedComplexity ? '220px' : '255px',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
      }}
      aria-label="3D Holographic Earth Command Visualization"
    >
      {/* Glowing Base Platform Halo */}
      <div
        style={{
          position: 'absolute',
          bottom: '10px',
          left: '50%',
          transform: 'translateX(-50%)',
          width: '86%',
          height: '58px',
          borderRadius: '50%',
          border: '1px solid rgba(0, 229, 255, 0.55)',
          background:
            'radial-gradient(ellipse at center, rgba(0, 191, 255, 0.36) 0%, rgba(6, 22, 46, 0.8) 58%, transparent 78%)',
          boxShadow: '0 0 42px rgba(0, 191, 255, 0.38)',
          pointerEvents: 'none',
        }}
      />

      <Canvas
        frameloop={inView ? 'always' : 'demand'}
        dpr={[1, 1.5]}
        camera={{ position: [0, 0.7, 4.9], fov: 42 }}
        gl={{ alpha: true, antialias: true, powerPreference: 'high-performance' }}
        style={{ width: '100%', height: '100%' }}
      >
        <ambientLight intensity={0.8} />
        <pointLight position={[5, 5, 5]} color="#00E5FF" intensity={2} />
        <EarthCore reducedComplexity={reducedComplexity} />
      </Canvas>
    </div>
  );
};
