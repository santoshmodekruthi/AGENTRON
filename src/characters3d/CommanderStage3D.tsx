import React, { useMemo, useRef } from 'react';
import { Canvas, useFrame } from '@react-three/fiber';
import * as THREE from 'three';
import { SquadAgent } from '../data/squad';
import { Hulk3D, IronMan3D, Ultron3D, Vision3D } from './CommanderModels';

interface CommanderStage3DProps {
  agentId: SquadAgent['id'];
  triggerCount: number;
  accentColor: string;
  onTrigger: () => void;
}

function StageHalo({ color }: { color: string }) {
  const ringRef = useRef<THREE.Mesh>(null);
  const sparksGeo = useMemo(() => {
    const count = 120;
    const pos = new Float32Array(count * 3);
    for (let i = 0; i < count; i++) {
      const r = 0.8 + Math.random() * 1.9;
      const a = Math.random() * Math.PI * 2;
      pos[i * 3] = Math.cos(a) * r;
      pos[i * 3 + 1] = (Math.random() - 0.5) * 2.5;
      pos[i * 3 + 2] = Math.sin(a) * r;
    }
    const g = new THREE.BufferGeometry();
    g.setAttribute('position', new THREE.BufferAttribute(pos, 3));
    return g;
  }, []);

  useFrame((_, delta) => {
    if (ringRef.current) ringRef.current.rotation.z += delta * 0.45;
  });

  return (
    <group>
      <mesh ref={ringRef} position={[0, -0.72, 0]} rotation={[-Math.PI / 2, 0, 0]}>
        <ringGeometry args={[1.1, 1.24, 48]} />
        <meshBasicMaterial color={color} transparent opacity={0.65} side={THREE.DoubleSide} />
      </mesh>
      <points geometry={sparksGeo}>
        <pointsMaterial color={color} size={0.045} transparent opacity={0.75} sizeAttenuation />
      </points>
    </group>
  );
}

export const CommanderStage3D: React.FC<CommanderStage3DProps> = ({
  agentId,
  triggerCount,
  accentColor,
  onTrigger,
}) => {
  return (
    <div style={{ width: '100%', height: '350px' }}>
      <Canvas
        dpr={[1, 1.75]}
        camera={{ position: [0, 0.45, 3.55], fov: 42 }}
        gl={{ alpha: true, antialias: true }}
        style={{ width: '100%', height: '100%' }}
      >
        <ambientLight intensity={0.85} />
        <directionalLight position={[3, 5, 4]} intensity={2.4} color="#FFFFFF" />
        <directionalLight position={[-4, 2, -2]} intensity={1.5} color={accentColor} />

        <StageHalo color={accentColor} />

        {agentId === 'ironman' && (
          <IronMan3D highlighted triggerCount={triggerCount} onSelect={onTrigger} scale={1.06} />
        )}
        {agentId === 'hulk' && (
          <Hulk3D highlighted triggerCount={triggerCount} onSelect={onTrigger} scale={1.05} />
        )}
        {agentId === 'vision' && (
          <Vision3D highlighted triggerCount={triggerCount} onSelect={onTrigger} scale={1.06} />
        )}
        {agentId === 'ultron' && (
          <Ultron3D highlighted triggerCount={triggerCount} onSelect={onTrigger} scale={1.06} />
        )}
      </Canvas>
    </div>
  );
};
