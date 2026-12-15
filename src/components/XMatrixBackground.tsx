import React, { Component, useEffect, useMemo, useRef, useState } from 'react';
import { Canvas, useFrame, useThree } from '@react-three/fiber';
import * as THREE from 'three';

interface XStreamParticle {
  x: number;
  y: number;
  dirX: 1 | -1;
  dirY: 1 | -1;
  speed: number;
  length: number;
  width: number;
  color: string;
  alpha: number;
  isNode: boolean;
  phase: number;
}

interface PointerState {
  targetX: number;
  targetY: number;
  x: number;
  y: number;
}

const X_COLORS = ['#00F0FF', '#FFB800', '#10B981', '#EF4444'] as const;

const WARP_VERTEX_SHADER = /* glsl */ `
  attribute float aPhase;
  attribute vec3 aColor;
  attribute float aSize;

  uniform float uTime;
  uniform vec2 uMouse;

  varying vec3 vColor;
  varying float vAlpha;

  void main() {
    vColor = aColor;

    // Continuous forward +Z warp rush wrapping seamlessly in depth [-26, +12]
    float span = 38.0;
    float z = mod(position.z + uTime * (4.2 + aPhase * 0.45) + 26.0, span) - 26.0;

    // Subtle X-angled weave + mouse parallax bend
    vec3 pos = vec3(
      position.x + sin(uTime * 0.55 + aPhase) * 0.55 - uMouse.x * 1.4,
      position.y + cos(uTime * 0.5 + aPhase) * 0.45 + uMouse.y * 1.0,
      z
    );

    vec4 mvPos = modelViewMatrix * vec4(pos, 1.0);
    gl_Position = projectionMatrix * mvPos;
    gl_PointSize = aSize * (18.0 / max(1.2, -mvPos.z));

    float fadeIn = smoothstep(-26.0, -18.0, z);
    float fadeOut = 1.0 - smoothstep(6.0, 12.0, z);
    vAlpha = fadeIn * fadeOut * 0.85;
  }
`;

const WARP_FRAGMENT_SHADER = /* glsl */ `
  varying vec3 vColor;
  varying float vAlpha;

  void main() {
    vec2 c = gl_PointCoord - vec2(0.5);
    float d = length(c);
    if (d > 0.5) discard;
    float glow = smoothstep(0.5, 0.05, d);
    gl_FragColor = vec4(vColor, glow * vAlpha);
  }
`;

function isWebGLAvailable(): boolean {
  if (typeof window === 'undefined') return false;
  try {
    const c = document.createElement('canvas');
    return Boolean(
      window.WebGLRenderingContext && (c.getContext('webgl2') || c.getContext('webgl'))
    );
  } catch {
    return false;
  }
}

class CanvasErrorBoundary extends Component<
  { children: React.ReactNode },
  { hasError: boolean }
> {
  state = { hasError: false };

  static getDerivedStateFromError(): { hasError: boolean } {
    return { hasError: true };
  }

  componentDidCatch(error: Error): void {
    console.warn('[XMatrixBackground] WebGL layer disabled:', error.message);
  }

  render() {
    if (this.state.hasError) return null;
    return this.props.children;
  }
}

/** 3D Figure-8 / X-Vortex Rings (+45deg and -45deg) & Z-Axis Warp Stars. */
const XMatrixThreeScene: React.FC<{
  pointerRef: React.MutableRefObject<PointerState>;
  isMobile: boolean;
}> = ({ pointerRef, isMobile }) => {
  const { camera } = useThree();
  const xGroupPosRef = useRef<THREE.Group>(null);
  const xGroupNegRef = useRef<THREE.Group>(null);
  const figureEightRef = useRef<THREE.Group>(null);
  const ring1Ref = useRef<THREE.Mesh>(null);
  const ring2Ref = useRef<THREE.Mesh>(null);
  const ring3Ref = useRef<THREE.Mesh>(null);
  const ring4Ref = useRef<THREE.Mesh>(null);

  const starCount = isMobile ? 160 : 340;

  const { warpGeo, warpMat, beamGeoPos, beamGeoNeg } = useMemo(() => {
    const positions = new Float32Array(starCount * 3);
    const phases = new Float32Array(starCount);
    const colors = new Float32Array(starCount * 3);
    const sizes = new Float32Array(starCount);

    const palette = [
      new THREE.Color('#00F0FF'),
      new THREE.Color('#FFB800'),
      new THREE.Color('#10B981'),
      new THREE.Color('#EF4444'),
      new THREE.Color('#BAE6FD'),
    ];

    for (let i = 0; i < starCount; i++) {
      // Keep a subtle open tunnel near the very center while filling the field
      const angle = Math.random() * Math.PI * 2;
      const radius = 1.6 + Math.random() * 14.5;
      positions[i * 3] = Math.cos(angle) * radius;
      positions[i * 3 + 1] = Math.sin(angle) * radius * 0.7;
      positions[i * 3 + 2] = -26 + Math.random() * 38;
      phases[i] = Math.random() * Math.PI * 2;
      sizes[i] = i % 8 === 0 ? (isMobile ? 6.5 : 5.8) : (isMobile ? 3.5 : 3.0);

      const c = palette[i % palette.length];
      colors[i * 3] = c.r;
      colors[i * 3 + 1] = c.g;
      colors[i * 3 + 2] = c.b;
    }

    const wGeo = new THREE.BufferGeometry();
    wGeo.setAttribute('position', new THREE.BufferAttribute(positions, 3));
    wGeo.setAttribute('aPhase', new THREE.BufferAttribute(phases, 1));
    wGeo.setAttribute('aColor', new THREE.BufferAttribute(colors, 3));
    wGeo.setAttribute('aSize', new THREE.BufferAttribute(sizes, 1));

    const wMat = new THREE.ShaderMaterial({
      uniforms: {
        uTime: { value: 0 },
        uMouse: { value: new THREE.Vector2(0, 0) },
      },
      vertexShader: WARP_VERTEX_SHADER,
      fragmentShader: WARP_FRAGMENT_SHADER,
      transparent: true,
      blending: THREE.AdditiveBlending,
      depthWrite: false,
    });

    // Intersecting +45deg and -45deg 3D geometric light trail lines
    const bPos = new THREE.BufferGeometry();
    bPos.setAttribute(
      'position',
      new THREE.Float32BufferAttribute(
        [-14, -14, -4, 14, 14, -4, -14, -12, -7, 14, 16, -7],
        3
      )
    );

    const bNeg = new THREE.BufferGeometry();
    bNeg.setAttribute(
      'position',
      new THREE.Float32BufferAttribute(
        [-14, 14, -4, 14, -14, -4, -14, 16, -7, 14, -12, -7],
        3
      )
    );

    return { warpGeo: wGeo, warpMat: wMat, beamGeoPos: bPos, beamGeoNeg: bNeg };
  }, [starCount, isMobile]);

  useEffect(() => {
    const meshes = [ring1Ref.current, ring2Ref.current, ring3Ref.current, ring4Ref.current];
    return () => {
      warpGeo.dispose();
      warpMat.dispose();
      beamGeoPos.dispose();
      beamGeoNeg.dispose();
      meshes.forEach((m) => {
        m?.geometry.dispose();
        (m?.material as THREE.Material | undefined)?.dispose();
      });
    };
  }, [warpGeo, warpMat, beamGeoPos, beamGeoNeg]);

  useFrame(({ clock }, delta) => {
    const t = clock.getElapsedTime();
    const mx = pointerRef.current.x;
    const my = pointerRef.current.y;

    warpMat.uniforms.uTime.value = t;
    warpMat.uniforms.uMouse.value.set(mx, my);

    // Continuous autonomous figure-8 / X camera drift + mouse parallax tilt
    camera.position.x = THREE.MathUtils.lerp(
      camera.position.x,
      Math.sin(t * 0.42) * 1.15 + mx * 1.85,
      0.06
    );
    camera.position.y = THREE.MathUtils.lerp(
      camera.position.y,
      Math.sin(t * 0.84) * 0.55 - my * 1.35,
      0.06
    );
    camera.position.z = THREE.MathUtils.lerp(
      camera.position.z,
      13.5 + Math.cos(t * 0.38) * 0.9,
      0.06
    );
    camera.lookAt(mx * 0.45, -my * 0.35, 0);

    // Intersecting +45deg and -45deg X-vortex ring rotations
    if (xGroupPosRef.current) {
      xGroupPosRef.current.rotation.z = Math.PI / 4 + Math.sin(t * 0.35) * 0.08 + mx * 0.14;
      xGroupPosRef.current.rotation.y = t * 0.28 + mx * 0.25;
      xGroupPosRef.current.rotation.x = Math.cos(t * 0.32) * 0.25 + my * 0.18;
    }
    if (xGroupNegRef.current) {
      xGroupNegRef.current.rotation.z = -Math.PI / 4 - Math.sin(t * 0.35) * 0.08 - mx * 0.14;
      xGroupNegRef.current.rotation.y = -t * 0.24 - mx * 0.25;
      xGroupNegRef.current.rotation.x = Math.sin(t * 0.32) * 0.25 - my * 0.18;
    }

    if (figureEightRef.current) {
      figureEightRef.current.position.x = Math.sin(t * 0.55) * 2.2;
      figureEightRef.current.position.y = Math.sin(t * 1.1) * 1.1;
      figureEightRef.current.rotation.z += delta * 0.35;
    }

    if (ring1Ref.current) ring1Ref.current.rotation.z += delta * 0.65;
    if (ring2Ref.current) ring2Ref.current.rotation.z -= delta * 0.55;
    if (ring3Ref.current) ring3Ref.current.rotation.z += delta * 0.48;
    if (ring4Ref.current) ring4Ref.current.rotation.z -= delta * 0.62;
  });

  return (
    <>
      <fog attach="fog" args={['#030610', 12, 34]} />

      {/* Z-Axis Warp Stars */}
      <points geometry={warpGeo} material={warpMat} />

      {/* +45° Diagonal X-Vortex Rings & Trail */}
      <group ref={xGroupPosRef} position={[0, 0, -4.5]}>
        <mesh ref={ring1Ref} rotation={[Math.PI / 2.6, 0, 0]}>
          <torusGeometry args={[6.4, 0.028, 12, 96]} />
          <meshBasicMaterial
            color="#00F0FF"
            transparent
            opacity={0.34}
            blending={THREE.AdditiveBlending}
            depthWrite={false}
          />
        </mesh>
        <mesh ref={ring2Ref} rotation={[Math.PI / 3.1, 0.3, 0]}>
          <torusGeometry args={[4.6, 0.022, 10, 80]} />
          <meshBasicMaterial
            color="#10B981"
            transparent
            opacity={0.28}
            blending={THREE.AdditiveBlending}
            depthWrite={false}
          />
        </mesh>
        <lineSegments geometry={beamGeoPos}>
          <lineBasicMaterial
            color="#00F0FF"
            transparent
            opacity={0.22}
            blending={THREE.AdditiveBlending}
            depthWrite={false}
          />
        </lineSegments>
      </group>

      {/* -45° Diagonal X-Vortex Rings & Trail */}
      <group ref={xGroupNegRef} position={[0, 0, -4.5]}>
        <mesh ref={ring3Ref} rotation={[-Math.PI / 2.6, 0, 0]}>
          <torusGeometry args={[6.4, 0.028, 12, 96]} />
          <meshBasicMaterial
            color="#FFB800"
            transparent
            opacity={0.3}
            blending={THREE.AdditiveBlending}
            depthWrite={false}
          />
        </mesh>
        <mesh ref={ring4Ref} rotation={[-Math.PI / 3.1, -0.3, 0]}>
          <torusGeometry args={[4.6, 0.022, 10, 80]} />
          <meshBasicMaterial
            color="#EF4444"
            transparent
            opacity={0.26}
            blending={THREE.AdditiveBlending}
            depthWrite={false}
          />
        </mesh>
        <lineSegments geometry={beamGeoNeg}>
          <lineBasicMaterial
            color="#FFB800"
            transparent
            opacity={0.2}
            blending={THREE.AdditiveBlending}
            depthWrite={false}
          />
        </lineSegments>
      </group>

      {/* Weaving Figure-8 Orbital Ring */}
      <group ref={figureEightRef} position={[0, 0, -5.5]}>
        <mesh rotation={[Math.PI / 3, Math.PI / 4, 0]}>
          <torusGeometry args={[2.8, 0.02, 10, 72]} />
          <meshBasicMaterial
            color="#00F0FF"
            transparent
            opacity={0.26}
            blending={THREE.AdditiveBlending}
            depthWrite={false}
          />
        </mesh>
      </group>
    </>
  );
};

export const XMatrixBackground: React.FC = () => {
  const canvas2DRef = useRef<HTMLCanvasElement>(null);
  const pointerRef = useRef<PointerState>({ targetX: 0, targetY: 0, x: 0, y: 0 });
  const [webglReady, setWebglReady] = useState<boolean>(true);
  const [isMobile, setIsMobile] = useState<boolean>(() =>
    typeof window !== 'undefined' ? window.innerWidth < 768 : false
  );

  useEffect(() => {
    if (!isWebGLAvailable()) {
      setWebglReady(false);
    }

    const canvas = canvas2DRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    let width = window.innerWidth;
    let height = window.innerHeight;
    let dpr = Math.min(window.devicePixelRatio || 1, 1.5);
    let mobile = width < 768;

    const resize = () => {
      width = window.innerWidth;
      height = window.innerHeight;
      dpr = Math.min(window.devicePixelRatio || 1, 1.5);
      mobile = width < 768;
      setIsMobile(mobile);
      canvas.width = Math.floor(width * dpr);
      canvas.height = Math.floor(height * dpr);
      canvas.style.width = `${width}px`;
      canvas.style.height = `${height}px`;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    };

    resize();

    const streamCount = mobile ? 56 : 112;
    const directions: [1 | -1, 1 | -1][] = [
      [1, 1],   // Top-Left -> Bottom-Right
      [1, -1],  // Bottom-Left -> Top-Right
      [-1, 1],  // Top-Right -> Bottom-Left
      [-1, -1], // Bottom-Right -> Top-Left
    ];

    const particles: XStreamParticle[] = Array.from({ length: streamCount }, (_, i) => {
      const [dirX, dirY] = directions[i % 4];
      const isNode = i % 5 === 0;
      return {
        x: Math.random() * width,
        y: Math.random() * height,
        dirX,
        dirY,
        speed: isNode ? 1.4 + Math.random() * 1.4 : 2.1 + Math.random() * 2.8,
        length: isNode ? 22 + Math.random() * 18 : 34 + Math.random() * 58,
        width: isNode ? 2.2 : 1.1 + Math.random() * 1.1,
        color: X_COLORS[i % X_COLORS.length],
        alpha: isNode ? 0.65 : 0.3 + Math.random() * 0.36,
        isNode,
        phase: Math.random() * Math.PI * 2,
      };
    });

    const handleMouseMove = (e: MouseEvent) => {
      pointerRef.current.targetX = (e.clientX / Math.max(1, width)) * 2 - 1;
      pointerRef.current.targetY = (e.clientY / Math.max(1, height)) * 2 - 1;
    };

    const handleMouseLeave = () => {
      pointerRef.current.targetX = 0;
      pointerRef.current.targetY = 0;
    };

    window.addEventListener('mousemove', handleMouseMove, { passive: true });
    window.addEventListener('mouseleave', handleMouseLeave, { passive: true });
    window.addEventListener('resize', resize);

    let rafId = 0;
    let lastTime = performance.now();

    const renderLoop = (now: number) => {
      const dt = Math.min(40, now - lastTime) * 0.06;
      lastTime = now;

      pointerRef.current.x += (pointerRef.current.targetX - pointerRef.current.x) * 0.06;
      pointerRef.current.y += (pointerRef.current.targetY - pointerRef.current.y) * 0.06;

      const mx = pointerRef.current.x;
      const my = pointerRef.current.y;

      ctx.clearRect(0, 0, width, height);

      // Subtle continuous X-crossing guide beams across full viewport
      const timeSec = now * 0.001;
      const beamAlpha = 0.055 + Math.sin(timeSec * 1.3) * 0.02;
      ctx.lineWidth = 1.4;

      const bendX = mx * 55;
      const bendY = my * 40;

      // Diagonal 1: Top-Left -> Bottom-Right
      ctx.beginPath();
      ctx.moveTo(-40, -40);
      ctx.quadraticCurveTo(width * 0.5 + bendX, height * 0.5 + bendY, width + 40, height + 40);
      ctx.strokeStyle = `rgba(0, 240, 255, ${beamAlpha})`;
      ctx.stroke();

      // Diagonal 2: Bottom-Left -> Top-Right
      ctx.beginPath();
      ctx.moveTo(-40, height + 40);
      ctx.quadraticCurveTo(width * 0.5 - bendX, height * 0.5 + bendY, width + 40, -40);
      ctx.strokeStyle = `rgba(255, 184, 0, ${beamAlpha})`;
      ctx.stroke();

      // Diagonal X-Streams: streaks, light particles & cyber-nodes crossing endlessly
      const diagFactor = 0.7071; // 45 deg unit diagonal
      for (let i = 0; i < particles.length; i++) {
        const p = particles[i];

        // Smooth mouse bend on trajectory while base X-movement never stops
        const steerX = p.dirX * diagFactor + mx * 0.16;
        const steerY = p.dirY * diagFactor + my * 0.16;

        p.x += steerX * p.speed * dt;
        p.y += steerY * p.speed * dt;

        const pad = 90;
        if (p.x > width + pad) p.x = -pad;
        else if (p.x < -pad) p.x = width + pad;

        if (p.y > height + pad) p.y = -pad;
        else if (p.y < -pad) p.y = height + pad;

        const tailX = p.x - steerX * p.length;
        const tailY = p.y - steerY * p.length;

        const pulse = 0.72 + 0.28 * Math.sin(timeSec * 2.4 + p.phase);
        const alpha = p.alpha * pulse;

        const grad = ctx.createLinearGradient(p.x, p.y, tailX, tailY);
        grad.addColorStop(0, p.color);
        grad.addColorStop(1, 'rgba(0, 0, 0, 0)');

        ctx.beginPath();
        ctx.moveTo(p.x, p.y);
        ctx.lineTo(tailX, tailY);
        ctx.strokeStyle = grad;
        ctx.globalAlpha = alpha;
        ctx.lineWidth = p.width;
        ctx.stroke();

        // Cyber-node head dot
        if (p.isNode) {
          ctx.beginPath();
          ctx.arc(p.x, p.y, 2.6, 0, Math.PI * 2);
          ctx.fillStyle = '#FFFFFF';
          ctx.globalAlpha = alpha * 0.9;
          ctx.fill();

          ctx.beginPath();
          ctx.arc(p.x, p.y, 6.2, 0, Math.PI * 2);
          ctx.fillStyle = p.color;
          ctx.globalAlpha = alpha * 0.28;
          ctx.fill();
        }
      }

      ctx.globalAlpha = 1;
      rafId = requestAnimationFrame(renderLoop);
    };

    rafId = requestAnimationFrame(renderLoop);

    return () => {
      cancelAnimationFrame(rafId);
      window.removeEventListener('mousemove', handleMouseMove);
      window.removeEventListener('mouseleave', handleMouseLeave);
      window.removeEventListener('resize', resize);
    };
  }, []);

  return (
    <div
      aria-hidden="true"
      style={{
        position: 'fixed',
        inset: 0,
        width: '100vw',
        height: '100vh',
        zIndex: 0,
        pointerEvents: 'none',
        overflow: 'hidden',
        background:
          'radial-gradient(circle at 20% 20%, rgba(0, 240, 255, 0.12) 0%, transparent 45%), radial-gradient(circle at 80% 80%, rgba(255, 184, 0, 0.09) 0%, transparent 45%), linear-gradient(180deg, #030610 0%, #050914 50%, #030610 100%)',
      }}
    >
      {/* 3D WebGL X-Vortex Rings & Forward Z-Warp Stars */}
      {webglReady && (
        <CanvasErrorBoundary>
          <Canvas
            frameloop="always"
            dpr={isMobile ? [1, 1.25] : [1, 1.5]}
            gl={{
              antialias: false,
              alpha: true,
              powerPreference: 'high-performance',
            }}
            camera={{ position: [0, 0, 13.5], fov: 55 }}
            onCreated={({ gl }) => {
              gl.setClearColor(0x000000, 0);
            }}
            style={{
              position: 'absolute',
              inset: 0,
              width: '100%',
              height: '100%',
              display: 'block',
            }}
          >
            <XMatrixThreeScene pointerRef={pointerRef} isMobile={isMobile} />
          </Canvas>
        </CanvasErrorBoundary>
      )}

      {/* Continuous 60fps 2D Canvas Diagonal X-Streams & Cyber Nodes */}
      <canvas
        ref={canvas2DRef}
        style={{
          position: 'absolute',
          inset: 0,
          width: '100%',
          height: '100%',
          display: 'block',
          pointerEvents: 'none',
        }}
      />
    </div>
  );
};

export default XMatrixBackground;
