import React, { useEffect, useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';

export interface Commander3DProps {
  position?: [number, number, number];
  scale?: number;
  highlighted?: boolean;
  triggerCount?: number;
  onSelect?: () => void;
  onHoverChange?: (hovered: boolean) => void;
}

/**
 * UNIT-01: IRON MAN (Tooling & APIs)
 * Articulated 3D crimson-gold exosuit with spinning Arc Reactor & charging palm repulsor.
 */
export const IronMan3D: React.FC<Commander3DProps> = ({
  position = [0, 0, 0],
  scale = 1,
  highlighted = false,
  triggerCount = 0,
  onSelect,
  onHoverChange,
}) => {
  const rootRef = useRef<THREE.Group>(null);
  const headRef = useRef<THREE.Group>(null);
  const chestRef = useRef<THREE.Group>(null);
  const rightArmRef = useRef<THREE.Group>(null);
  const reactorRingRef = useRef<THREE.Mesh>(null);
  const blastRef = useRef<THREE.Mesh>(null);
  const assemblyTimeRef = useRef<number>(0);

  useEffect(() => {
    assemblyTimeRef.current = 0;
  }, [triggerCount]);

  useFrame(({ clock }, delta) => {
    const t = clock.getElapsedTime();
    assemblyTimeRef.current = Math.min(2, assemblyTimeRef.current + delta * 1.4);
    const assembleProgress = THREE.MathUtils.smoothstep(assemblyTimeRef.current, 0, 1);

    if (rootRef.current) {
      // Hover & flight levitation
      const targetY = position[1] + Math.sin(t * 2.2) * 0.08 + (highlighted ? 0.14 : 0);
      rootRef.current.position.y = THREE.MathUtils.lerp(rootRef.current.position.y, targetY, 0.1);
      const targetRotY = highlighted ? Math.sin(t * 1.2) * 0.22 : Math.sin(t * 0.7) * 0.12;
      rootRef.current.rotation.y = THREE.MathUtils.lerp(rootRef.current.rotation.y, targetRotY, 0.08);
    }

    if (headRef.current) {
      headRef.current.position.y = THREE.MathUtils.lerp(1.58, 1.06, assembleProgress);
    }
    if (chestRef.current) {
      chestRef.current.scale.setScalar(THREE.MathUtils.lerp(0.75, 1, assembleProgress));
    }
    if (reactorRingRef.current) {
      reactorRingRef.current.rotation.z += delta * (highlighted ? 4.2 : 1.8);
    }
    if (rightArmRef.current) {
      rightArmRef.current.rotation.x = THREE.MathUtils.lerp(
        -0.4,
        -1.08 + Math.sin(t * 2.5) * 0.05,
        assembleProgress
      );
    }
    if (blastRef.current) {
      const pulsePhase = (assemblyTimeRef.current > 0.7 && assemblyTimeRef.current < 1.55)
        ? (assemblyTimeRef.current - 0.7) / 0.85
        : (highlighted ? (t * 1.4) % 1 : 0);
      if (pulsePhase > 0) {
        blastRef.current.visible = true;
        blastRef.current.scale.setScalar(0.35 + pulsePhase * 1.9);
        const mat = blastRef.current.material as THREE.MeshBasicMaterial;
        mat.opacity = (1 - pulsePhase) * 0.85;
      } else {
        blastRef.current.visible = false;
      }
    }
  });

  return (
    <group
      ref={rootRef}
      position={position}
      scale={scale}
      onClick={(e) => {
        e.stopPropagation();
        onSelect?.();
      }}
      onPointerOver={(e) => {
        e.stopPropagation();
        onHoverChange?.(true);
      }}
      onPointerOut={() => onHoverChange?.(false)}
    >
      <pointLight position={[0, 0.6, 1.5]} color="#00E5FF" intensity={highlighted ? 4.5 : 2.2} distance={5} />
      <pointLight position={[-1, 1.3, -1]} color="#FF1744" intensity={2.4} distance={5} />

      {/* Torso & Waist */}
      <group ref={chestRef}>
        {/* Main Crimson Chestplate */}
        <mesh position={[0, 0.35, 0]}>
          <cylinderGeometry args={[0.52, 0.34, 0.88, 8]} />
          <meshStandardMaterial color="#B90D2E" metalness={0.86} roughness={0.18} />
        </mesh>
        {/* Gold Collar & Rib Trim */}
        <mesh position={[0, 0.66, 0.14]}>
          <boxGeometry args={[0.74, 0.2, 0.36]} />
          <meshStandardMaterial color="#FFC400" metalness={0.92} roughness={0.14} />
        </mesh>
        {/* Ab Armor Plates */}
        <mesh position={[0, -0.25, 0]}>
          <cylinderGeometry args={[0.33, 0.3, 0.42, 8]} />
          <meshStandardMaterial color="#8C0A24" metalness={0.85} roughness={0.22} />
        </mesh>
        <mesh position={[0, -0.22, 0.16]}>
          <boxGeometry args={[0.38, 0.32, 0.22]} />
          <meshStandardMaterial color="#FFC400" metalness={0.9} roughness={0.16} />
        </mesh>

        {/* Arc Reactor Core */}
        <mesh position={[0, 0.42, 0.46]} rotation={[Math.PI / 2, 0, 0]}>
          <cylinderGeometry args={[0.16, 0.16, 0.08, 6]} />
          <meshStandardMaterial color="#02182B" metalness={0.8} roughness={0.2} />
        </mesh>
        <mesh ref={reactorRingRef} position={[0, 0.42, 0.51]}>
          <torusGeometry args={[0.12, 0.025, 10, 24]} />
          <meshBasicMaterial color="#00E5FF" />
        </mesh>
        <mesh position={[0, 0.42, 0.51]}>
          <sphereGeometry args={[0.075, 16, 16]} />
          <meshStandardMaterial color="#FFFFFF" emissive="#00E5FF" emissiveIntensity={3.5} />
        </mesh>
      </group>

      {/* Shoulder Pauldrons */}
      <mesh position={[-0.62, 0.62, 0]} rotation={[0, 0, 0.32]}>
        <boxGeometry args={[0.32, 0.24, 0.36]} />
        <meshStandardMaterial color="#FFC400" metalness={0.92} roughness={0.14} />
      </mesh>
      <mesh position={[0.62, 0.62, 0]} rotation={[0, 0, -0.32]}>
        <boxGeometry args={[0.32, 0.24, 0.36]} />
        <meshStandardMaterial color="#FFC400" metalness={0.92} roughness={0.14} />
      </mesh>

      {/* Left Arm */}
      <group position={[-0.66, 0.46, 0]} rotation={[0.15, 0, 0.22]}>
        <mesh position={[0, -0.38, 0]}>
          <cylinderGeometry args={[0.13, 0.11, 0.72, 10]} />
          <meshStandardMaterial color="#B90D2E" metalness={0.86} roughness={0.2} />
        </mesh>
        <mesh position={[0, -0.45, 0]}>
          <cylinderGeometry args={[0.14, 0.13, 0.26, 8]} />
          <meshStandardMaterial color="#FFC400" metalness={0.9} roughness={0.16} />
        </mesh>
      </group>

      {/* Right Outstretched Repulsor Arm */}
      <group ref={rightArmRef} position={[0.66, 0.48, 0]} rotation={[-1.08, -0.15, -0.12]}>
        <mesh position={[0, -0.38, 0]}>
          <cylinderGeometry args={[0.13, 0.11, 0.74, 10]} />
          <meshStandardMaterial color="#B90D2E" metalness={0.86} roughness={0.2} />
        </mesh>
        {/* Repulsor Palm */}
        <mesh position={[0, -0.8, 0.04]}>
          <sphereGeometry args={[0.12, 16, 16]} />
          <meshStandardMaterial color="#FFFFFF" emissive="#00E5FF" emissiveIntensity={3.8} />
        </mesh>
        <mesh ref={blastRef} position={[0, -0.84, 0.06]}>
          <torusGeometry args={[0.18, 0.03, 12, 32]} />
          <meshBasicMaterial color="#00E5FF" transparent opacity={0.8} />
        </mesh>
      </group>

      {/* Helmet & Glowing Visor Eyes */}
      <group ref={headRef} position={[0, 1.06, 0.02]}>
        <mesh>
          <octahedronGeometry args={[0.29, 1]} />
          <meshStandardMaterial color="#C8102E" metalness={0.88} roughness={0.18} />
        </mesh>
        {/* Gold Faceplate */}
        <mesh position={[0, -0.02, 0.16]}>
          <boxGeometry args={[0.3, 0.36, 0.22]} />
          <meshStandardMaterial color="#FFC400" metalness={0.92} roughness={0.14} />
        </mesh>
        {/* Glowing Eyes */}
        <mesh position={[-0.08, 0.04, 0.275]}>
          <boxGeometry args={[0.09, 0.032, 0.02]} />
          <meshStandardMaterial color="#FFFFFF" emissive="#00E5FF" emissiveIntensity={4} />
        </mesh>
        <mesh position={[0.08, 0.04, 0.275]}>
          <boxGeometry args={[0.09, 0.032, 0.02]} />
          <meshStandardMaterial color="#FFFFFF" emissive="#00E5FF" emissiveIntensity={4} />
        </mesh>
      </group>

      {/* Holographic Command Ring Around Unit */}
      <mesh position={[0, -0.52, 0]} rotation={[-Math.PI / 2, 0, 0]}>
        <ringGeometry args={[0.78, 0.88, 36]} />
        <meshBasicMaterial color="#00E5FF" transparent opacity={highlighted ? 0.85 : 0.35} side={THREE.DoubleSide} />
      </mesh>
    </group>
  );
};

/**
 * UNIT-02: HULK (Scale & Compute)
 * Colossal emerald titan with heavy muscle breathing, slam impact fist & gamma ground shockwave.
 */
export const Hulk3D: React.FC<Commander3DProps> = ({
  position = [0, 0, 0],
  scale = 1,
  highlighted = false,
  triggerCount = 0,
  onSelect,
  onHoverChange,
}) => {
  const rootRef = useRef<THREE.Group>(null);
  const torsoRef = useRef<THREE.Group>(null);
  const smashArmRef = useRef<THREE.Group>(null);
  const shockwaveRef = useRef<THREE.Mesh>(null);
  const impactTimerRef = useRef<number>(0);

  useEffect(() => {
    impactTimerRef.current = 0;
  }, [triggerCount]);

  useFrame(({ clock }, delta) => {
    const t = clock.getElapsedTime();
    impactTimerRef.current = Math.min(2, impactTimerRef.current + delta * 1.5);
    const slam = impactTimerRef.current;

    if (torsoRef.current) {
      const breath = 1 + Math.sin(t * 2.1) * 0.035;
      torsoRef.current.scale.set(breath, 1 + Math.sin(t * 2.1) * 0.02, breath);
    }

    if (rootRef.current) {
      // Micro ground vibration during slam impact
      const shake = slam > 0.25 && slam < 0.65 ? Math.sin(t * 60) * 0.04 : 0;
      rootRef.current.position.x = position[0] + shake;
      rootRef.current.position.y = position[1] + (highlighted ? 0.08 : 0);
      rootRef.current.rotation.y = THREE.MathUtils.lerp(
        rootRef.current.rotation.y,
        highlighted ? Math.sin(t * 1.1) * 0.18 : 0.08,
        0.08
      );
    }

    if (smashArmRef.current) {
      if (slam < 0.35) {
        smashArmRef.current.rotation.x = THREE.MathUtils.lerp(-1.35, 0.35, slam / 0.35);
      } else {
        smashArmRef.current.rotation.x = THREE.MathUtils.lerp(
          0.35,
          -0.28 + Math.sin(t * 1.8) * 0.06,
          Math.min(1, (slam - 0.35) / 0.6)
        );
      }
    }

    if (shockwaveRef.current) {
      const wavePhase = slam >= 0.3 && slam < 1.35 ? (slam - 0.3) / 1.05 : (highlighted ? (t * 0.9) % 1 : 0);
      if (wavePhase > 0) {
        shockwaveRef.current.visible = true;
        const s = 0.4 + wavePhase * 2.2;
        shockwaveRef.current.scale.set(s, s, 1);
        const mat = shockwaveRef.current.material as THREE.MeshBasicMaterial;
        mat.opacity = (1 - wavePhase) * 0.85;
      } else {
        shockwaveRef.current.visible = false;
      }
    }
  });

  return (
    <group
      ref={rootRef}
      position={position}
      scale={scale}
      onClick={(e) => {
        e.stopPropagation();
        onSelect?.();
      }}
      onPointerOver={(e) => {
        e.stopPropagation();
        onHoverChange?.(true);
      }}
      onPointerOut={() => onHoverChange?.(false)}
    >
      <pointLight position={[0, 0.5, 1.6]} color="#39FF14" intensity={highlighted ? 4.8 : 2.3} distance={5.5} />

      <group ref={torsoRef}>
        {/* Massive Upper Chest & Traps */}
        <mesh position={[0, 0.42, 0]}>
          <dodecahedronGeometry args={[0.68, 1]} />
          <meshStandardMaterial color="#16A34A" metalness={0.18} roughness={0.44} />
        </mesh>
        {/* Sculpted Pectoral & Gamma Core */}
        <mesh position={[-0.24, 0.48, 0.42]}>
          <boxGeometry args={[0.38, 0.3, 0.25]} />
          <meshStandardMaterial color="#22C55E" metalness={0.15} roughness={0.42} />
        </mesh>
        <mesh position={[0.24, 0.48, 0.42]}>
          <boxGeometry args={[0.38, 0.3, 0.25]} />
          <meshStandardMaterial color="#22C55E" metalness={0.15} roughness={0.42} />
        </mesh>
        {/* Gamma Energy Veins on Chest */}
        <mesh position={[0, 0.4, 0.56]}>
          <octahedronGeometry args={[0.1, 0]} />
          <meshStandardMaterial color="#39FF14" emissive="#39FF14" emissiveIntensity={2.8} />
        </mesh>

        {/* Battle Armor Belt & Lower Torso */}
        <mesh position={[0, -0.22, 0]}>
          <cylinderGeometry args={[0.45, 0.4, 0.5, 8]} />
          <meshStandardMaterial color="#1E293B" metalness={0.7} roughness={0.35} />
        </mesh>
      </group>

      {/* Left Massive Arm */}
      <group position={[-0.78, 0.54, 0]} rotation={[0.1, 0, 0.28]}>
        <mesh position={[0, -0.35, 0]}>
          <cylinderGeometry args={[0.22, 0.19, 0.72, 10]} />
          <meshStandardMaterial color="#16A34A" roughness={0.45} />
        </mesh>
        <mesh position={[0, -0.78, 0]}>
          <boxGeometry args={[0.32, 0.32, 0.32]} />
          <meshStandardMaterial color="#15803D" roughness={0.4} />
        </mesh>
      </group>

      {/* Right Impact Smash Arm */}
      <group ref={smashArmRef} position={[0.78, 0.54, 0]} rotation={[-0.28, 0, -0.24]}>
        <mesh position={[0, -0.35, 0]}>
          <cylinderGeometry args={[0.22, 0.19, 0.72, 10]} />
          <meshStandardMaterial color="#16A34A" roughness={0.45} />
        </mesh>
        {/* Armored Gamma Gauntlet Fist */}
        <mesh position={[0, -0.78, 0]}>
          <boxGeometry args={[0.36, 0.34, 0.36]} />
          <meshStandardMaterial color="#15803D" emissive="#39FF14" emissiveIntensity={0.35} roughness={0.35} />
        </mesh>
      </group>

      {/* Head & Glowing Gamma Eyes */}
      <group position={[0, 1.12, 0.08]}>
        <mesh>
          <boxGeometry args={[0.42, 0.44, 0.42]} />
          <meshStandardMaterial color="#16A34A" roughness={0.45} />
        </mesh>
        {/* Dark Hair Crest */}
        <mesh position={[0, 0.22, -0.02]}>
          <boxGeometry args={[0.44, 0.12, 0.44]} />
          <meshStandardMaterial color="#052E16" roughness={0.8} />
        </mesh>
        {/* Glowing Eyes */}
        <mesh position={[-0.1, 0.04, 0.215]}>
          <boxGeometry args={[0.09, 0.035, 0.02]} />
          <meshStandardMaterial color="#FFFFFF" emissive="#39FF14" emissiveIntensity={4.2} />
        </mesh>
        <mesh position={[0.1, 0.04, 0.215]}>
          <boxGeometry args={[0.09, 0.035, 0.02]} />
          <meshStandardMaterial color="#FFFFFF" emissive="#39FF14" emissiveIntensity={4.2} />
        </mesh>
      </group>

      {/* Expanding Ground Shockwave */}
      <mesh ref={shockwaveRef} position={[0, -0.52, 0]} rotation={[-Math.PI / 2, 0, 0]}>
        <ringGeometry args={[0.68, 0.88, 36]} />
        <meshBasicMaterial color="#39FF14" transparent opacity={0.8} side={THREE.DoubleSide} />
      </mesh>
    </group>
  );
};

/**
 * UNIT-03: VISION (Planning & Logic)
 * Levitating synthetic android with golden logic crystal, phase transparency & orbital rings.
 */
export const Vision3D: React.FC<Commander3DProps> = ({
  position = [0, 0, 0],
  scale = 1,
  highlighted = false,
  triggerCount = 0,
  onSelect,
  onHoverChange,
}) => {
  const rootRef = useRef<THREE.Group>(null);
  const ring1Ref = useRef<THREE.Mesh>(null);
  const ring2Ref = useRef<THREE.Mesh>(null);
  const mindWaveRef = useRef<THREE.Mesh>(null);
  const phaseTimerRef = useRef<number>(0);

  useEffect(() => {
    phaseTimerRef.current = 0;
  }, [triggerCount]);

  useFrame(({ clock }, delta) => {
    const t = clock.getElapsedTime();
    phaseTimerRef.current = Math.min(2, phaseTimerRef.current + delta * 1.2);

    if (rootRef.current) {
      rootRef.current.position.y = position[1] + 0.14 + Math.sin(t * 2.0) * 0.12;
      rootRef.current.rotation.y = THREE.MathUtils.lerp(
        rootRef.current.rotation.y,
        highlighted ? Math.sin(t * 1.4) * 0.25 : -0.1,
        0.08
      );
    }
    if (ring1Ref.current) {
      ring1Ref.current.rotation.z += delta * 1.1;
      ring1Ref.current.rotation.x = Math.PI / 3 + Math.sin(t) * 0.15;
    }
    if (ring2Ref.current) {
      ring2Ref.current.rotation.z -= delta * 0.85;
      ring2Ref.current.rotation.y += delta * 0.5;
    }
    if (mindWaveRef.current) {
      const p = phaseTimerRef.current < 1.2 ? phaseTimerRef.current / 1.2 : (highlighted ? (t * 0.8) % 1 : 0);
      if (p > 0) {
        mindWaveRef.current.visible = true;
        mindWaveRef.current.scale.setScalar(0.3 + p * 2.2);
        const mat = mindWaveRef.current.material as THREE.MeshBasicMaterial;
        mat.opacity = (1 - p) * 0.85;
      } else {
        mindWaveRef.current.visible = false;
      }
    }
  });

  return (
    <group
      ref={rootRef}
      position={position}
      scale={scale}
      onClick={(e) => {
        e.stopPropagation();
        onSelect?.();
      }}
      onPointerOver={(e) => {
        e.stopPropagation();
        onHoverChange?.(true);
      }}
      onPointerOut={() => onHoverChange?.(false)}
    >
      <pointLight position={[0, 0.8, 1.5]} color="#A855F7" intensity={highlighted ? 4.5 : 2.2} distance={5} />
      <pointLight position={[0, 1.3, 0.8]} color="#FFC400" intensity={2} distance={4} />

      {/* Translucent Energy Cape */}
      <mesh position={[0, 0.05, -0.35]} rotation={[0.14, 0, 0]}>
        <boxGeometry args={[1.05, 1.35, 0.04]} />
        <meshStandardMaterial
          color="#FFC400"
          emissive="#A855F7"
          emissiveIntensity={0.4}
          transparent
          opacity={highlighted ? 0.52 : 0.72}
        />
      </mesh>

      {/* Synthetic Android Torso */}
      <mesh position={[0, 0.34, 0]}>
        <cylinderGeometry args={[0.45, 0.3, 0.88, 6]} />
        <meshStandardMaterial
          color="#6D28D9"
          metalness={0.62}
          roughness={0.24}
          transparent
          opacity={highlighted ? 0.85 : 1}
        />
      </mesh>
      {/* Golden Chest Geometric Matrix */}
      <mesh position={[0, 0.38, 0.32]} rotation={[0, 0, Math.PI / 4]}>
        <boxGeometry args={[0.32, 0.32, 0.14]} />
        <meshStandardMaterial color="#FFC400" metalness={0.88} roughness={0.16} />
      </mesh>
      <mesh position={[0, -0.25, 0]}>
        <cylinderGeometry args={[0.29, 0.25, 0.4, 6]} />
        <meshStandardMaterial color="#4C1D95" metalness={0.55} roughness={0.28} />
      </mesh>

      {/* Synth Arms */}
      <mesh position={[-0.58, 0.22, 0]} rotation={[0.2, 0, 0.35]}>
        <cylinderGeometry args={[0.11, 0.09, 0.78, 8]} />
        <meshStandardMaterial color="#9F1239" metalness={0.6} roughness={0.28} />
      </mesh>
      <mesh position={[0.58, 0.22, 0]} rotation={[-0.25, 0, -0.35]}>
        <cylinderGeometry args={[0.11, 0.09, 0.78, 8]} />
        <meshStandardMaterial color="#9F1239" metalness={0.6} roughness={0.28} />
      </mesh>

      {/* Synth Head + Forehead Logic Crystal */}
      <group position={[0, 1.05, 0]}>
        <mesh>
          <sphereGeometry args={[0.27, 16, 16]} />
          <meshStandardMaterial color="#9F1239" metalness={0.55} roughness={0.26} />
        </mesh>
        {/* Forehead Logic Gem */}
        <mesh position={[0, 0.14, 0.25]}>
          <octahedronGeometry args={[0.07, 0]} />
          <meshStandardMaterial color="#FFFFFF" emissive="#FFC400" emissiveIntensity={4.5} />
        </mesh>
        {/* Luminous Eyes */}
        <mesh position={[-0.08, 0.02, 0.24]}>
          <sphereGeometry args={[0.036, 10, 10]} />
          <meshStandardMaterial color="#FFFFFF" emissive="#FFC400" emissiveIntensity={3.5} />
        </mesh>
        <mesh position={[0.08, 0.02, 0.24]}>
          <sphereGeometry args={[0.036, 10, 10]} />
          <meshStandardMaterial color="#FFFFFF" emissive="#FFC400" emissiveIntensity={3.5} />
        </mesh>
        <mesh ref={mindWaveRef} position={[0, 0.14, 0.26]}>
          <ringGeometry args={[0.14, 0.18, 28]} />
          <meshBasicMaterial color="#FFC400" transparent opacity={0.8} side={THREE.DoubleSide} />
        </mesh>
      </group>

      {/* Rotating Holographic Geometric Rings */}
      <mesh ref={ring1Ref} position={[0, 0.3, 0]}>
        <torusGeometry args={[1.02, 0.022, 10, 48]} />
        <meshBasicMaterial color="#A855F7" transparent opacity={0.85} />
      </mesh>
      <mesh ref={ring2Ref} position={[0, 0.3, 0]}>
        <torusGeometry args={[0.85, 0.016, 8, 6]} />
        <meshBasicMaterial color="#FFC400" transparent opacity={0.78} />
      </mesh>
    </group>
  );
};

/**
 * UNIT-04: ULTRON (Smart Automation)
 * Brushed titanium robotic AI chassis with crimson optic eyes & sweeping targeting laser.
 */
export const Ultron3D: React.FC<Commander3DProps> = ({
  position = [0, 0, 0],
  scale = 1,
  highlighted = false,
  triggerCount = 0,
  onSelect,
  onHoverChange,
}) => {
  const rootRef = useRef<THREE.Group>(null);
  const headRef = useRef<THREE.Group>(null);
  const laserRef = useRef<THREE.Mesh>(null);
  const empRef = useRef<THREE.Mesh>(null);
  const timerRef = useRef<number>(0);

  useEffect(() => {
    timerRef.current = 0;
  }, [triggerCount]);

  useFrame(({ clock }, delta) => {
    const t = clock.getElapsedTime();
    timerRef.current = Math.min(2, timerRef.current + delta * 1.3);

    if (rootRef.current) {
      rootRef.current.position.y = position[1] + (highlighted ? 0.08 : 0);
      rootRef.current.rotation.y = THREE.MathUtils.lerp(
        rootRef.current.rotation.y,
        highlighted ? Math.sin(t * 2.2) * 0.2 : -0.14,
        0.09
      );
    }
    if (headRef.current) {
      // Crisp mechanical stepped head turns
      headRef.current.rotation.y = Math.round(Math.sin(t * 1.4) * 3) * 0.06;
    }
    if (laserRef.current) {
      laserRef.current.position.y = 0.35 + Math.sin(t * 2.8) * 0.72;
    }
    if (empRef.current) {
      const p = timerRef.current < 1.1 ? timerRef.current / 1.1 : (highlighted ? (t * 1.1) % 1 : 0);
      if (p > 0) {
        empRef.current.visible = true;
        empRef.current.scale.setScalar(0.35 + p * 2.1);
        const mat = empRef.current.material as THREE.MeshBasicMaterial;
        mat.opacity = (1 - p) * 0.85;
      } else {
        empRef.current.visible = false;
      }
    }
  });

  return (
    <group
      ref={rootRef}
      position={position}
      scale={scale}
      onClick={(e) => {
        e.stopPropagation();
        onSelect?.();
      }}
      onPointerOver={(e) => {
        e.stopPropagation();
        onHoverChange?.(true);
      }}
      onPointerOut={() => onHoverChange?.(false)}
    >
      <pointLight position={[0, 0.7, 1.5]} color="#FF1744" intensity={highlighted ? 4.8 : 2.3} distance={5} />

      {/* Titanium Chassis */}
      <mesh position={[0, 0.36, 0]}>
        <cylinderGeometry args={[0.54, 0.34, 0.9, 8]} />
        <meshStandardMaterial color="#CBD5E1" metalness={0.94} roughness={0.16} />
      </mesh>
      {/* Crimson Chest Reactor Slit */}
      <mesh position={[0, 0.42, 0.45]}>
        <octahedronGeometry args={[0.15, 0]} />
        <meshStandardMaterial color="#FFFFFF" emissive="#FF1744" emissiveIntensity={4} />
      </mesh>
      <mesh position={[0, -0.24, 0]}>
        <cylinderGeometry args={[0.31, 0.28, 0.42, 8]} />
        <meshStandardMaterial color="#334155" metalness={0.85} roughness={0.25} />
      </mesh>

      {/* Angular Titanium Shoulders & Arms */}
      <mesh position={[-0.64, 0.62, 0]} rotation={[0, 0, 0.24]}>
        <boxGeometry args={[0.34, 0.24, 0.36]} />
        <meshStandardMaterial color="#94A3B8" metalness={0.9} roughness={0.2} />
      </mesh>
      <mesh position={[0.64, 0.62, 0]} rotation={[0, 0, -0.24]}>
        <boxGeometry args={[0.34, 0.24, 0.36]} />
        <meshStandardMaterial color="#94A3B8" metalness={0.9} roughness={0.2} />
      </mesh>
      <mesh position={[-0.68, 0.16, 0]} rotation={[0.1, 0, 0.16]}>
        <cylinderGeometry args={[0.13, 0.11, 0.76, 8]} />
        <meshStandardMaterial color="#CBD5E1" metalness={0.92} roughness={0.18} />
      </mesh>
      <mesh position={[0.68, 0.16, 0]} rotation={[0.1, 0, -0.16]}>
        <cylinderGeometry args={[0.13, 0.11, 0.76, 8]} />
        <meshStandardMaterial color="#CBD5E1" metalness={0.92} roughness={0.18} />
      </mesh>

      {/* Robotic Cranial Unit */}
      <group ref={headRef} position={[0, 1.07, 0]}>
        <mesh>
          <boxGeometry args={[0.4, 0.46, 0.42]} />
          <meshStandardMaterial color="#E2E8F0" metalness={0.95} roughness={0.14} />
        </mesh>
        {/* Jaw Vent */}
        <mesh position={[0, -0.14, 0.19]}>
          <boxGeometry args={[0.24, 0.12, 0.08]} />
          <meshStandardMaterial color="#0F172A" emissive="#FF1744" emissiveIntensity={1.6} />
        </mesh>
        {/* Crimson Optic Eyes */}
        <mesh position={[-0.095, 0.05, 0.215]} rotation={[0, 0, -0.18]}>
          <boxGeometry args={[0.11, 0.04, 0.02]} />
          <meshStandardMaterial color="#FFFFFF" emissive="#FF1744" emissiveIntensity={4.5} />
        </mesh>
        <mesh position={[0.095, 0.05, 0.215]} rotation={[0, 0, 0.18]}>
          <boxGeometry args={[0.11, 0.04, 0.02]} />
          <meshStandardMaterial color="#FFFFFF" emissive="#FF1744" emissiveIntensity={4.5} />
        </mesh>
      </group>

      {/* Sweeping Crimson Targeting Laser */}
      <mesh ref={laserRef} position={[0, 0.4, 0.56]}>
        <boxGeometry args={[1.65, 0.018, 0.018]} />
        <meshBasicMaterial color="#FF1744" transparent opacity={highlighted ? 0.95 : 0.45} />
      </mesh>

      {/* Expanding Crimson EMP Pulse */}
      <mesh ref={empRef} position={[0, 0.42, 0.3]}>
        <torusGeometry args={[0.55, 0.025, 10, 32]} />
        <meshBasicMaterial color="#FF1744" transparent opacity={0.8} />
      </mesh>
    </group>
  );
};
