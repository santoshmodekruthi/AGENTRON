import React from 'react';

interface IronManHeroArtProps {
  className?: string;
  style?: React.CSSProperties;
  flipped?: boolean;
  onClick?: () => void;
}

/**
 * Bold comic-book cel-shaded hovering Iron Man vector centerpiece.
 * Crisp ink outlines, glowing cyan arc reactor, glowing boot thrusters & palm repulsor.
 * Scales razor-sharp on every viewport with true transparency.
 */
export const IronManHeroArt = React.forwardRef<SVGSVGElement, IronManHeroArtProps>(
  ({ className, style, flipped = false, onClick }, ref) => (
    <svg
      ref={ref}
      viewBox="0 0 360 460"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className={className}
      style={{
        transform: flipped ? 'scaleX(-1)' : undefined,
        cursor: onClick ? 'pointer' : undefined,
        ...style,
      }}
      onClick={onClick}
      role="img"
      aria-label="Iron Man hovering with glowing arc reactor and repulsor thrusters"
    >
      <defs>
        <linearGradient id="imHeroRed" x1="80" y1="30" x2="280" y2="410" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="#EF233C" />
          <stop offset="50%" stopColor="#C1121F" />
          <stop offset="100%" stopColor="#780000" />
        </linearGradient>
        <linearGradient id="imHeroGold" x1="100" y1="20" x2="260" y2="340" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="#FFE566" />
          <stop offset="48%" stopColor="#FFD400" />
          <stop offset="100%" stopColor="#B45309" />
        </linearGradient>
        <radialGradient id="imHeroCyan" cx="50%" cy="50%" r="50%">
          <stop offset="0%" stopColor="#FFFFFF" />
          <stop offset="32%" stopColor="#38BDF8" />
          <stop offset="72%" stopColor="#0284C7" stopOpacity="0.45" />
          <stop offset="100%" stopColor="#0284C7" stopOpacity="0" />
        </radialGradient>
        <linearGradient id="imHeroFlame" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#FFFFFF" />
          <stop offset="28%" stopColor="#7DD3FC" />
          <stop offset="70%" stopColor="#0284C7" stopOpacity="0.65" />
          <stop offset="100%" stopColor="#0284C7" stopOpacity="0" />
        </linearGradient>
      </defs>

      {/* Boot thruster flames */}
      <g>
        <path d="M128 388 L114 452 L144 452 Z" fill="url(#imHeroFlame)" />
        <path d="M129 388 L122 432 L136 432 Z" fill="#FFFFFF" opacity="0.85" />
        <path d="M214 384 L198 450 L230 450 Z" fill="url(#imHeroFlame)" />
        <path d="M214 384 L207 430 L221 430 Z" fill="#FFFFFF" opacity="0.85" />
      </g>

      {/* Soft reactor halo behind torso */}
      <circle cx="176" cy="176" r="108" fill="url(#imHeroCyan)" opacity="0.32" />

      {/* Left Repulsor Hand (extended forward/left toward title) */}
      <g>
        <path
          d="M128 148 L72 178 L46 218 L76 232 L106 196 L142 172 Z"
          fill="url(#imHeroRed)"
          stroke="#111111"
          strokeWidth="5"
          strokeLinejoin="round"
        />
        <path
          d="M90 168 L62 192 L82 214 L108 188 Z"
          fill="url(#imHeroGold)"
          stroke="#111111"
          strokeWidth="3.5"
          strokeLinejoin="round"
        />
        {/* Palm repulsor core */}
        <circle cx="58" cy="224" r="24" fill="url(#imHeroCyan)" />
        <circle cx="58" cy="224" r="11" fill="#38BDF8" stroke="#111111" strokeWidth="3.5" />
        <circle cx="58" cy="224" r="5" fill="#FFFFFF" />
      </g>

      {/* Legs & armored boots */}
      <g>
        {/* Left leg */}
        <path
          d="M138 258 L122 332 L108 386 L150 390 L166 330 L172 260 Z"
          fill="url(#imHeroRed)"
          stroke="#111111"
          strokeWidth="5"
          strokeLinejoin="round"
        />
        <path d="M124 282 L166 286 L160 326 L120 324 Z" fill="url(#imHeroGold)" stroke="#111111" strokeWidth="3.5" strokeLinejoin="round" />
        <path d="M108 378 L152 380 L148 394 L110 392 Z" fill="#0F172A" stroke="#111111" strokeWidth="3" />

        {/* Right leg (slightly raised dynamic flight pose) */}
        <path
          d="M188 260 L204 328 L194 382 L238 384 L244 320 L226 254 Z"
          fill="url(#imHeroRed)"
          stroke="#111111"
          strokeWidth="5"
          strokeLinejoin="round"
        />
        <path d="M196 282 L238 278 L242 320 L200 322 Z" fill="url(#imHeroGold)" stroke="#111111" strokeWidth="3.5" strokeLinejoin="round" />
        <path d="M194 374 L238 374 L234 388 L196 388 Z" fill="#0F172A" stroke="#111111" strokeWidth="3" />
      </g>

      {/* Torso & Waist */}
      <g>
        <path
          d="M134 218 L142 268 L182 280 L222 268 L228 218 Z"
          fill="url(#imHeroRed)"
          stroke="#111111"
          strokeWidth="5"
          strokeLinejoin="round"
        />
        <path d="M148 228 H216 L208 260 H156 Z" fill="url(#imHeroGold)" stroke="#111111" strokeWidth="3.5" strokeLinejoin="round" />

        {/* Chestplate */}
        <path
          d="M106 128 L146 106 H216 L256 128 L234 224 H130 Z"
          fill="url(#imHeroRed)"
          stroke="#111111"
          strokeWidth="5.5"
          strokeLinejoin="round"
        />
        {/* Gold Collar Trim */}
        <path
          d="M140 108 L182 132 L222 108 L234 120 L182 148 L128 120 Z"
          fill="url(#imHeroGold)"
          stroke="#111111"
          strokeWidth="3.5"
          strokeLinejoin="round"
        />
        {/* Side Rib Plates */}
        <path d="M126 172 L156 164 V206 L132 214 Z" fill="#780000" stroke="#111111" strokeWidth="3" />
        <path d="M236 172 L206 164 V206 L230 214 Z" fill="#780000" stroke="#111111" strokeWidth="3" />

        {/* Arc Reactor Core */}
        <circle cx="181" cy="176" r="30" fill="url(#imHeroCyan)" />
        <polygon
          points="181,154 201,165 201,187 181,198 161,187 161,165"
          fill="#0B1834"
          stroke="#111111"
          strokeWidth="4.5"
          strokeLinejoin="round"
        />
        <polygon
          points="181,159 196,168 196,184 181,193 166,184 166,168"
          fill="#0284C7"
          stroke="#7DD3FC"
          strokeWidth="2"
        />
        <circle cx="181" cy="176" r="10" fill="#E0F2FE" stroke="#FFFFFF" strokeWidth="2.5" />
      </g>

      {/* Right Arm (bent confidently at hip/side) */}
      <g>
        <path
          d="M242 134 L288 162 L302 222 L276 236 L262 190 L236 172 Z"
          fill="url(#imHeroRed)"
          stroke="#111111"
          strokeWidth="5"
          strokeLinejoin="round"
        />
        <path d="M266 172 L292 164 L298 212 L274 220 Z" fill="url(#imHeroGold)" stroke="#111111" strokeWidth="3.5" strokeLinejoin="round" />
        <circle cx="288" cy="236" r="14" fill="url(#imHeroRed)" stroke="#111111" strokeWidth="4.5" />
        <circle cx="288" cy="236" r="5" fill="#7DD3FC" />
      </g>

      {/* Shoulder Pauldrons */}
      <path d="M84 128 L120 108 L138 134 L106 160 L82 148 Z" fill="url(#imHeroGold)" stroke="#111111" strokeWidth="5" strokeLinejoin="round" />
      <path d="M278 128 L242 108 L224 134 L256 160 L280 148 Z" fill="url(#imHeroGold)" stroke="#111111" strokeWidth="5" strokeLinejoin="round" />

      {/* Helmet */}
      <g>
        <path
          d="M148 44 L181 26 L214 44 L220 92 L200 116 H162 L142 92 Z"
          fill="url(#imHeroRed)"
          stroke="#111111"
          strokeWidth="5.5"
          strokeLinejoin="round"
        />
        {/* Iconic Gold Faceplate */}
        <path
          d="M156 50 L181 36 L206 50 L204 94 L181 112 L158 94 Z"
          fill="url(#imHeroGold)"
          stroke="#111111"
          strokeWidth="4"
          strokeLinejoin="round"
        />
        {/* Forehead crease */}
        <path d="M181 36 V60" stroke="#111111" strokeWidth="3.5" strokeLinecap="round" />
        {/* Chin plate */}
        <path d="M164 94 H198 L192 106 H170 Z" fill="#780000" stroke="#111111" strokeWidth="3" strokeLinejoin="round" />
        {/* Glowing Cyan Visor Eyes */}
        <polygon points="159,68 175,72 173,79 159,75" fill="#E0F2FE" stroke="#111111" strokeWidth="2.5" strokeLinejoin="round" />
        <polygon points="203,68 187,72 189,79 203,75" fill="#E0F2FE" stroke="#111111" strokeWidth="2.5" strokeLinejoin="round" />
        {/* Comic highlight sheen */}
        <path d="M158 46 Q172 36 186 38" stroke="#FFFFFF" strokeWidth="3" strokeOpacity="0.65" strokeLinecap="round" />
      </g>
    </svg>
  )
);
IronManHeroArt.displayName = 'IronManHeroArt';
