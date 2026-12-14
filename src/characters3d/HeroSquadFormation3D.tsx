import React, { useEffect, useMemo, useRef, useState } from 'react';
import { Canvas, useFrame, useThree } from '@react-three/fiber';
import * as THREE from 'three';
import { SQUAD_AGENTS, SquadAgent } from '../data/squad';
import { Hulk3D, IronMan3D, Ultron3D, Vision3D } from './CommanderModels';
import { soundEngine } from '../utils/soundEngine';

function ResponsiveFormationCamera() {
  const { camera, size } = useThree();
  useEffect(() => {
    const aspect = size.width / Math.max(1, size.height);
    camera.position.z = aspect < 1.05 ? 8.6 : aspect < 1.35 ? 7.1 : 6.2;
    camera.updateProjectionMatrix();
  }, [camera, size.width, size.height]);
  return null;
}

interface HeroSquadFormation3DProps {
  onSelectCommander: (agent: SquadAgent) => void;
}

function CommandFloorParticles() {
  const pointsRef = useRef<THREE.Points>(null);
  const ringRef = useRef<THREE.Mesh>(null);
  const earthRef = useRef<THREE.Mesh>(null);

  const geo = useMemo(() => {
    const count = 220;
    const pos = new Float32Array(count * 3);
    for (let i = 0; i < count; i++) {
      const r = 1.6 + Math.random() * 4.5;
      const a = Math.random() * Math.PI * 2;
      pos[i * 3] = Math.cos(a) * r;
      pos[i * 3 + 1] = -0.7 + Math.random() * 3.0;
      pos[i * 3 + 2] = Math.sin(a) * r * 0.55 - 0.8;
    }
    const g = new THREE.BufferGeometry();
    g.setAttribute('position', new THREE.BufferAttribute(pos, 3));
    return g;
  }, []);

  useFrame((_, delta) => {
    if (pointsRef.current) pointsRef.current.rotation.y += delta * 0.08;
    if (ringRef.current) ringRef.current.rotation.z -= delta * 0.28;
    if (earthRef.current) earthRef.current.rotation.y += delta * 0.22;
  });

  return (
    <group>
      {/* Holographic Earth Projection Base */}
      <mesh ref={earthRef} position={[0, -1.18, -0.35]}>
        <sphereGeometry args={[1.05, 22, 16]} />
        <meshBasicMaterial color="#00E5FF" wireframe transparent opacity={0.38} />
      </mesh>
      <mesh ref={ringRef} position={[0, -0.82, -0.3]} rotation={[-Math.PI / 2, 0, 0]}>
        <ringGeometry args={[3.15, 3.35, 64]} />
        <meshBasicMaterial color="#00E5FF" transparent opacity={0.55} side={THREE.DoubleSide} />
      </mesh>
      <mesh position={[0, -0.84, -0.3]} rotation={[-Math.PI / 2, 0, 0]}>
        <circleGeometry args={[3.1, 48]} />
        <meshBasicMaterial color="#041938" transparent opacity={0.62} />
      </mesh>
      <points ref={pointsRef} geometry={geo}>
        <pointsMaterial color="#00E5FF" size={0.045} transparent opacity={0.75} sizeAttenuation />
      </points>
    </group>
  );
}

export const HeroSquadFormation3D: React.FC<HeroSquadFormation3DProps> = ({
  onSelectCommander,
}) => {
  const [hoveredId, setHoveredId] = useState<SquadAgent['id'] | null>(null);
  const [triggerCounts, setTriggerCounts] = useState<Record<SquadAgent['id'], number>>({
    ironman: 1,
    hulk: 1,
    vision: 1,
    ultron: 1,
  });

  const handleTrigger = (agent: SquadAgent) => {
    if (agent.id === 'ironman') soundEngine.playEnergyCharge();
    if (agent.id === 'hulk') soundEngine.playGreenShockwave();
    if (agent.id === 'vision') soundEngine.playReactorActivation();
    if (agent.id === 'ultron') soundEngine.playRoboticAwakening();

    setTriggerCounts((prev) => ({ ...prev, [agent.id]: prev[agent.id] + 1 }));
    onSelectCommander(agent);
  };

  return (
    <div
      style={{
        position: 'relative',
        width: '100%',
        height: 'clamp(430px, 58vh, 560px)',
        borderRadius: '4px',
        background:
          'radial-gradient(circle at 50% 45%, rgba(0, 184, 255, 0.22) 0%, rgba(7, 25, 62, 0.94) 55%, rgba(3, 12, 32, 0.98) 100%)',
        border: '1.5px solid rgba(0, 229, 255, 0.42)',
        boxShadow:
          '0 28px 65px rgba(2, 12, 34, 0.42), inset 0 0 48px rgba(0, 191, 255, 0.16)',
        overflow: 'hidden',
      }}
    >
      {/* Top HUD Telemetry Bar */}
      <div
        className="font-mono"
        style={{
          position: 'absolute',
          top: '0.85rem',
          left: '1rem',
          right: '1rem',
          zIndex: 5,
          display: 'flex',
          justifyContent: 'space-between',
          alignItems: 'center',
          fontSize: '0.68rem',
          letterSpacing: '0.14em',
          color: '#00E5FF',
          pointerEvents: 'none',
        }}
      >
        <span>3D AI COMMAND FORMATION // LIVE WEBGL</span>
        <span style={{ color: '#FFC400' }}>CLICK ANY COMMANDER TO INSPECT</span>
      </div>

      {/* Interactive 3D Formation Canvas */}
      <Canvas
        dpr={[1, 1.75]}
        camera={{ position: [0, 0.65, 6.2], fov: 42 }}
        gl={{ alpha: true, antialias: true }}
        style={{ width: '100%', height: '100%' }}
      >
        <ambientLight intensity={0.75} />
        <directionalLight position={[4, 6, 5]} intensity={2.2} color="#E0F7FA" />
        <directionalLight position={[-5, 3, 2]} intensity={1.4} color="#A855F7" />
        <ResponsiveFormationCamera />

        <CommandFloorParticles />

        <IronMan3D
          position={[-2.25, 0.05, 0.2]}
          scale={0.88}
          highlighted={hoveredId === 'ironman'}
          triggerCount={triggerCounts.ironman}
          onHoverChange={(h) => setHoveredId(h ? 'ironman' : null)}
          onSelect={() => handleTrigger(SQUAD_AGENTS[0])}
        />
        <Hulk3D
          position={[-0.75, -0.04, 0.55]}
          scale={0.94}
          highlighted={hoveredId === 'hulk'}
          triggerCount={triggerCounts.hulk}
          onHoverChange={(h) => setHoveredId(h ? 'hulk' : null)}
          onSelect={() => handleTrigger(SQUAD_AGENTS[1])}
        />
        <Vision3D
          position={[0.78, 0.15, 0.35]}
          scale={0.9}
          highlighted={hoveredId === 'vision'}
          triggerCount={triggerCounts.vision}
          onHoverChange={(h) => setHoveredId(h ? 'vision' : null)}
          onSelect={() => handleTrigger(SQUAD_AGENTS[2])}
        />
        <Ultron3D
          position={[2.25, 0.02, 0.15]}
          scale={0.88}
          highlighted={hoveredId === 'ultron'}
          triggerCount={triggerCounts.ultron}
          onHoverChange={(h) => setHoveredId(h ? 'ultron' : null)}
          onSelect={() => handleTrigger(SQUAD_AGENTS[3])}
        />
      </Canvas>

      {/* Bottom Interactive Commander Nameplate Strip */}
      <div
        className="hero-commander-strip"
        style={{
          position: 'absolute',
          bottom: '0.75rem',
          left: '0.75rem',
          right: '0.75rem',
          zIndex: 5,
        }}
      >
        {SQUAD_AGENTS.map((agent) => {
          const active = hoveredId === agent.id;
          return (
            <button
              key={agent.id}
              type="button"
              onMouseEnter={() => {
                setHoveredId(agent.id);
                soundEngine.playUiHover();
              }}
              onMouseLeave={() => setHoveredId(null)}
              onClick={() => handleTrigger(agent)}
              style={{
                padding: '0.5rem 0.45rem',
                background: active ? `${agent.primaryColor}33` : 'rgba(2, 10, 28, 0.84)',
                border: `1px solid ${active ? agent.primaryColor : `${agent.primaryColor}66`}`,
                backdropFilter: 'blur(8px)',
                textAlign: 'center',
                transition: 'all 0.2s ease',
              }}
            >
              <div
                className="font-display"
                style={{
                  fontSize: '0.72rem',
                  fontWeight: 700,
                  color: '#FFFFFF',
                  letterSpacing: '0.06em',
                }}
              >
                {agent.name}
              </div>
              <div
                className="font-mono"
                style={{
                  fontSize: '0.58rem',
                  color: agent.secondaryColor,
                  marginTop: '0.12rem',
                  whiteSpace: 'nowrap',
                  overflow: 'hidden',
                  textOverflow: 'ellipsis',
                }}
              >
                {agent.role}
              </div>
            </button>
          );
        })}
      </div>
    </div>
  );
};
