import React from 'react';

type Corner = 'top-left' | 'top-right' | 'bottom-left' | 'bottom-right';

/** Quarter Stark Arc-Reactor HUD reticle anchored at (0,0) in a 100×100 box. */
const QUARTER_ARC = (() => {
  const spokes = 6;
  const angles = Array.from({ length: spokes }, (_, i) => (i * (Math.PI / 2)) / (spokes - 1));
  const parts: string[] = [];
  // Concentric technical arcs
  [22, 38, 56, 74, 92].forEach((r) => {
    parts.push(`M ${r} 0 A ${r} ${r} 0 0 1 0 ${r}`);
  });
  // Radial tick lines & reticle nodes
  angles.forEach((a, i) => {
    const inner = i % 2 === 0 ? 14 : 38;
    const outer = i % 2 === 0 ? 96 : 82;
    parts.push(
      `M${(inner * Math.cos(a)).toFixed(1)} ${(inner * Math.sin(a)).toFixed(1)} L${(outer * Math.cos(a)).toFixed(1)} ${(outer * Math.sin(a)).toFixed(1)}`
    );
  });
  // Outer bracket notch
  parts.push('M 74 0 L 74 8 M 0 74 L 8 74');
  return parts.join(' ');
})();

const FLIP: Record<Corner, string> = {
  'top-left': 'none',
  'top-right': 'scaleX(-1)',
  'bottom-left': 'scaleY(-1)',
  'bottom-right': 'scale(-1, -1)',
};

interface CornerWebProps {
  corner?: Corner;
  size?: number | string;
  color?: string;
  strokeWidth?: number;
  className?: string;
  style?: React.CSSProperties;
}

/** A decorative Stark Arc-Reactor HUD reticle stretched across one corner of a panel. */
export const CornerArc: React.FC<CornerWebProps> = ({
  corner = 'top-left',
  size = 96,
  color = 'var(--comic-ink)',
  strokeWidth = 1.6,
  className,
  style,
}) => {
  const [v, h] = corner.split('-') as ['top' | 'bottom', 'left' | 'right'];
  return (
    <svg
      viewBox="0 0 100 100"
      aria-hidden="true"
      className={className}
      style={{
        position: 'absolute',
        [v]: 0,
        [h]: 0,
        width: size,
        height: size,
        transform: FLIP[corner],
        pointerEvents: 'none',
        overflow: 'visible',
        ...style,
      }}
    >
      <path
        d={QUARTER_ARC}
        fill="none"
        stroke={color}
        strokeWidth={strokeWidth}
        strokeLinecap="round"
        vectorEffect="non-scaling-stroke"
      />
      <circle cx="0" cy="0" r="9" fill="none" stroke={color} strokeWidth={strokeWidth * 1.2} vectorEffect="non-scaling-stroke" />
    </svg>
  );
};

// Backwards-compatible alias
export const CornerWeb = CornerArc;

/** Full round Stark Arc-Reactor / S.H.I.E.L.D. tactical radar (centre at 50,50). */
export const ROUND_ARC_RADAR = (() => {
  const parts: string[] = [];
  // Concentric radar rings
  [10, 20, 30, 40, 47].forEach((r) => {
    parts.push(`M ${50 - r} 50 A ${r} ${r} 0 1 0 ${50 + r} 50 A ${r} ${r} 0 1 0 ${50 - r} 50`);
  });
  // Arc-reactor radial spokes (10 segments like Stark's Mark reactor)
  const spokes = 12;
  for (let i = 0; i < spokes; i++) {
    const a = (i * 2 * Math.PI) / spokes;
    const r1 = i % 3 === 0 ? 10 : 20;
    const r2 = i % 3 === 0 ? 48 : 40;
    parts.push(
      `M${(50 + r1 * Math.cos(a)).toFixed(1)} ${(50 + r1 * Math.sin(a)).toFixed(1)} L${(50 + r2 * Math.cos(a)).toFixed(1)} ${(50 + r2 * Math.sin(a)).toFixed(1)}`
    );
  }
  // Inner triangle motif referencing Iron Man's classic arc reactor core
  parts.push('M50 38 L61 57 L39 57 Z');
  return parts.join(' ');
})();

// Backwards-compatible alias
export const ROUND_WEB = ROUND_ARC_RADAR;
