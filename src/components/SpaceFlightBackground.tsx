import React, { useEffect, useRef } from 'react';

interface CharacterSpriteConfig {
  id: string;
  scale: number;
  src: string;
  trailColor: string;
  glowColor?: string;
  freqX: number;
  freqY: number;
  phaseX: number;
  phaseY: number;
  ampX: number;
  ampY: number;
}

interface TwilightStar {
  x: number;
  y: number;
  size: number;
  phase: number;
  speed: number;
}

interface SunsetMist {
  x: number;
  yFactor: number;
  wFactor: number;
  hFactor: number;
  speed: number;
  alpha: number;
}

interface SkyCraft {
  x: number;
  yFactor: number;
  speed: number;
  dir: 1 | -1;
  trailLen: number;
}

interface FlyerSprite {
  config: CharacterSpriteConfig;
  img: HTMLImageElement;
  loaded: boolean;
  trail: Array<{ x: number; y: number }>;
}

const toSvgUri = (svg: string) => `data:image/svg+xml;utf8,${encodeURIComponent(svg)}`;

const MINI_IRONMAN_SVG = toSvgUri(`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 120 90">
  <defs>
    <linearGradient id="r" x1="0" y1="0" x2="1" y2="1"><stop offset="0%" stop-color="#EF233C"/><stop offset="100%" stop-color="#991B1B"/></linearGradient>
    <linearGradient id="g" x1="0" y1="0" x2="1" y2="1"><stop offset="0%" stop-color="#FFE566"/><stop offset="100%" stop-color="#D97706"/></linearGradient>
  </defs>
  <polygon points="8,54 34,42 36,60" fill="#38BDF8" opacity="0.88"/>
  <polygon points="16,53 34,46 35,56" fill="#FFFFFF"/>
  <path d="M32,46 L68,28 L94,32 L82,56 L42,64 Z" fill="url(#r)" stroke="#111111" stroke-width="3.5" stroke-linejoin="round"/>
  <path d="M46,42 L74,34 L70,52 L44,56 Z" fill="url(#g)" stroke="#111111" stroke-width="2.2"/>
  <circle cx="68" cy="44" r="5" fill="#E0F2FE" stroke="#0284C7" stroke-width="2"/>
  <ellipse cx="90" cy="36" rx="14" ry="11" fill="url(#r)" stroke="#111111" stroke-width="3"/>
  <path d="M88,28 L101,31 L101,42 L88,43 Z" fill="url(#g)" stroke="#111111" stroke-width="2"/>
  <line x1="93" y1="34" x2="100" y2="35" stroke="#E0F2FE" stroke-width="2.6" stroke-linecap="round"/>
  <path d="M78,44 L108,42 L106,50 L78,52 Z" fill="url(#r)" stroke="#111111" stroke-width="2.5"/>
  <circle cx="110" cy="46" r="4.5" fill="#FFFFFF" stroke="#38BDF8" stroke-width="2.2"/>
</svg>`);

const MINI_CAP_SVG = toSvgUri(`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 120 90">
  <defs>
    <linearGradient id="cb" x1="0" y1="0" x2="1" y2="1"><stop offset="0%" stop-color="#2563EB"/><stop offset="100%" stop-color="#1E3A8A"/></linearGradient>
  </defs>
  <!-- Body leaning forward -->
  <path d="M30,52 L66,30 L90,34 L78,60 L38,68 Z" fill="url(#cb)" stroke="#111111" stroke-width="3.5" stroke-linejoin="round"/>
  <!-- Red/White torso stripe -->
  <path d="M46,48 L72,38 L68,54 L44,60 Z" fill="#EF4444" stroke="#111111" stroke-width="1.8"/>
  <path d="M49,53 L71,44 L69,50 L47,58 Z" fill="#FFFFFF"/>
  <!-- Boots -->
  <path d="M22,56 L38,52 L40,68 L24,68 Z" fill="#991B1B" stroke="#111111" stroke-width="2.5"/>
  <!-- Helmet + wing -->
  <ellipse cx="88" cy="34" rx="13" ry="11" fill="url(#cb)" stroke="#111111" stroke-width="3"/>
  <path d="M80,28 L70,22 L76,33 Z" fill="#FFFFFF" stroke="#111111" stroke-width="1.5"/>
  <path d="M88,36 L99,36 L97,44 L86,43 Z" fill="#FDE68A" stroke="#111111" stroke-width="1.6"/>
  <text x="86" y="33" fill="#FFFFFF" font-family="Arial Black, sans-serif" font-size="8" font-weight="900">A</text>
  <!-- Iconic Vibranium Shield led forward -->
  <circle cx="96" cy="54" r="18" fill="#C1121F" stroke="#111111" stroke-width="3"/>
  <circle cx="96" cy="54" r="13" fill="#FFFFFF" stroke="#111111" stroke-width="1.6"/>
  <circle cx="96" cy="54" r="8.5" fill="#C1121F" stroke="#111111" stroke-width="1.5"/>
  <circle cx="96" cy="54" r="4.8" fill="#1D4ED8"/>
  <polygon points="96,50 97.2,53 100,53 97.8,54.8 98.6,57.8 96,56 93.4,57.8 94.2,54.8 92,53 94.8,53" fill="#FFFFFF"/>
</svg>`);

const MINI_THOR_SVG = toSvgUri(`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 120 90">
  <defs>
    <linearGradient id="tc" x1="0" y1="0" x2="1" y2="1"><stop offset="0%" stop-color="#EF4444"/><stop offset="100%" stop-color="#991B1B"/></linearGradient>
    <linearGradient id="ts" x1="0" y1="0" x2="1" y2="1"><stop offset="0%" stop-color="#F8FAFC"/><stop offset="100%" stop-color="#64748B"/></linearGradient>
  </defs>
  <!-- Flowing crimson cape -->
  <path d="M8,36 L76,28 L66,64 L16,58 L26,48 Z" fill="url(#tc)" stroke="#111111" stroke-width="3" stroke-linejoin="round"/>
  <!-- Lightning crackle behind cape -->
  <polyline points="12,26 26,34 18,40 34,48" fill="none" stroke="#7DD3FC" stroke-width="2.5" stroke-linecap="round"/>
  <!-- Armored torso -->
  <path d="M44,44 L76,30 L92,38 L78,58 L46,60 Z" fill="#1E293B" stroke="#111111" stroke-width="3.2" stroke-linejoin="round"/>
  <circle cx="64" cy="42" r="3.6" fill="#E0F2FE" stroke="#38BDF8" stroke-width="1.5"/>
  <circle cx="75" cy="46" r="3.6" fill="#E0F2FE" stroke="#38BDF8" stroke-width="1.5"/>
  <!-- Helmet + gold hair + wings -->
  <path d="M78,24 L84,42 L96,42 L98,26 Z" fill="#F59E0B" stroke="#111111" stroke-width="2"/>
  <ellipse cx="89" cy="30" rx="11" ry="9" fill="#FDE68A" stroke="#111111" stroke-width="2.6"/>
  <path d="M79,26 L99,26 L97,20 L81,20 Z" fill="url(#ts)" stroke="#111111" stroke-width="2"/>
  <path d="M80,23 L70,12 L78,26 Z" fill="#FFFFFF" stroke="#111111" stroke-width="1.8" stroke-linejoin="round"/>
  <!-- Extended arm + Mjolnir hammer -->
  <path d="M82,42 L100,40 L99,47 L80,50 Z" fill="#334155" stroke="#111111" stroke-width="2.2"/>
  <rect x="97" y="42" width="5" height="14" rx="1.5" fill="#78350F" stroke="#111111" stroke-width="1.8"/>
  <rect x="99" y="24" width="18" height="22" rx="3" fill="url(#ts)" stroke="#111111" stroke-width="2.8"/>
  <line x1="104" y1="30" x2="112" y2="30" stroke="#38BDF8" stroke-width="2"/>
  <circle cx="108" cy="38" r="2.6" fill="#E0F2FE"/>
</svg>`);

const MINI_HULK_SVG = toSvgUri(`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 120 90">
  <defs>
    <linearGradient id="hk" x1="0" y1="0" x2="1" y2="1"><stop offset="0%" stop-color="#4ADE80"/><stop offset="100%" stop-color="#15803D"/></linearGradient>
  </defs>
  <!-- Gamma energy trail sparks -->
  <polyline points="8,58 22,50 18,62 34,54" fill="none" stroke="#39FF14" stroke-width="2.5" stroke-linecap="round"/>
  <!-- Purple battle shorts -->
  <path d="M24,50 L50,42 L56,64 L26,68 Z" fill="#6D28D9" stroke="#111111" stroke-width="3" stroke-linejoin="round"/>
  <!-- Huge muscular torso -->
  <ellipse cx="66" cy="44" rx="26" ry="20" fill="url(#hk)" stroke="#111111" stroke-width="3.6"/>
  <path d="M52,38 Q66,46 80,38" fill="none" stroke="#064E3B" stroke-width="2.4" stroke-linecap="round"/>
  <!-- Head + dark hair -->
  <ellipse cx="90" cy="30" rx="13" ry="11" fill="url(#hk)" stroke="#111111" stroke-width="3"/>
  <path d="M77,26 Q86,13 102,24 L98,29 L80,29 Z" fill="#052E16" stroke="#111111" stroke-width="2"/>
  <polygon points="88,30 96,31 94,34 88,33" fill="#FFFFFF"/>
  <!-- Giant smashing fist forward -->
  <rect x="86" y="42" width="24" height="21" rx="7" fill="url(#hk)" stroke="#111111" stroke-width="3.2"/>
  <line x1="94" y1="43" x2="94" y2="62" stroke="#064E3B" stroke-width="2"/>
  <line x1="101" y1="43" x2="101" y2="62" stroke="#064E3B" stroke-width="2"/>
</svg>`);

const MINI_VISION_SVG = toSvgUri(`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 120 90">
  <defs>
    <linearGradient id="vc" x1="0" y1="0" x2="1" y2="1"><stop offset="0%" stop-color="#FDE047"/><stop offset="100%" stop-color="#CA8A04"/></linearGradient>
    <linearGradient id="vp" x1="0" y1="0" x2="1" y2="1"><stop offset="0%" stop-color="#A855F7"/><stop offset="100%" stop-color="#581C87"/></linearGradient>
  </defs>
  <!-- Flowing golden cape -->
  <path d="M10,38 L78,30 L68,66 L18,60 L28,48 Z" fill="url(#vc)" opacity="0.92" stroke="#111111" stroke-width="3" stroke-linejoin="round"/>
  <!-- Levitating synthetic body -->
  <path d="M36,48 L74,30 L94,36 L80,58 L42,64 Z" fill="url(#vp)" stroke="#111111" stroke-width="3.2" stroke-linejoin="round"/>
  <!-- Gold chest diamond -->
  <polygon points="72,38 80,45 72,53 64,45" fill="#FDE047" stroke="#111111" stroke-width="2"/>
  <!-- Crimson synth head -->
  <ellipse cx="92" cy="34" rx="12" ry="10.5" fill="#E11D48" stroke="#111111" stroke-width="3"/>
  <!-- Glowing forehead mind gem -->
  <polygon points="94,25 99,31 94,36 89,31" fill="#FDE047" stroke="#FFFFFF" stroke-width="1.6"/>
  <circle cx="94" cy="31" r="7" fill="#FDE047" opacity="0.32"/>
  <ellipse cx="99" cy="36" rx="3" ry="1.6" fill="#FEF08A"/>
</svg>`);

const MINI_ULTRON_SVG = toSvgUri(`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 120 90">
  <defs>
    <linearGradient id="ul" x1="0" y1="0" x2="1" y2="1"><stop offset="0%" stop-color="#F1F5F9"/><stop offset="50%" stop-color="#94A3B8"/><stop offset="100%" stop-color="#1E293B"/></linearGradient>
  </defs>
  <!-- Crimson jet glow -->
  <polygon points="10,52 34,42 36,60" fill="#FF1744" opacity="0.85"/>
  <polygon points="18,52 34,46 35,56" fill="#FFFFFF"/>
  <!-- Chrome chassis -->
  <path d="M32,46 L68,28 L92,32 L82,58 L42,64 Z" fill="url(#ul)" stroke="#111111" stroke-width="3.4" stroke-linejoin="round"/>
  <!-- Red chest core -->
  <polygon points="68,38 76,45 68,53 60,45" fill="#0F172A" stroke="#FF1744" stroke-width="2.2"/>
  <circle cx="68" cy="45" r="3.4" fill="#FF1744"/>
  <!-- Head with menacing red visor -->
  <ellipse cx="90" cy="35" rx="13" ry="11" fill="url(#ul)" stroke="#111111" stroke-width="3"/>
  <polygon points="88,31 101,33 99,38 88,36" fill="#FF1744" stroke="#111111" stroke-width="1.2"/>
  <rect x="89" y="39" width="10" height="5" rx="1" fill="#020617" stroke="#FF1744" stroke-width="1.2"/>
  <!-- Extended red laser arm -->
  <path d="M78,44 L108,43 L106,50 L78,52 Z" fill="url(#ul)" stroke="#111111" stroke-width="2.4"/>
  <circle cx="110" cy="46.5" r="4" fill="#FF1744" stroke="#FFFFFF" stroke-width="1.6"/>
</svg>`);

const CHARACTERS: readonly CharacterSpriteConfig[] = [
  {
    id: 'ironman',
    scale: 1.08,
    src: MINI_IRONMAN_SVG,
    trailColor: '56, 189, 248',
    freqX: 0.17,
    freqY: 0.22,
    phaseX: 0.2,
    phaseY: 0.4,
    ampX: 0.4,
    ampY: 0.34,
  },
  {
    id: 'captain-america',
    scale: 1.02,
    src: MINI_CAP_SVG,
    trailColor: '96, 165, 250',
    freqX: 0.13,
    freqY: 0.18,
    phaseX: 1.3,
    phaseY: 2.1,
    ampX: 0.42,
    ampY: 0.36,
  },
  {
    id: 'thor',
    scale: 1.08,
    src: MINI_THOR_SVG,
    trailColor: '125, 211, 252',
    freqX: 0.2,
    freqY: 0.15,
    phaseX: 2.6,
    phaseY: 0.9,
    ampX: 0.41,
    ampY: 0.33,
  },
  {
    id: 'hulk',
    scale: 1.12,
    src: MINI_HULK_SVG,
    trailColor: '57, 255, 20',
    freqX: 0.11,
    freqY: 0.25,
    phaseX: 3.8,
    phaseY: 3.1,
    ampX: 0.38,
    ampY: 0.35,
  },
  {
    id: 'vision',
    scale: 1.04,
    src: MINI_VISION_SVG,
    trailColor: '250, 204, 21',
    freqX: 0.15,
    freqY: 0.14,
    phaseX: 4.9,
    phaseY: 1.6,
    ampX: 0.39,
    ampY: 0.32,
  },
  {
    id: 'ultron',
    scale: 1.05,
    src: MINI_ULTRON_SVG,
    trailColor: '255, 23, 68',
    freqX: 0.19,
    freqY: 0.24,
    phaseX: 5.7,
    phaseY: 4.5,
    ampX: 0.43,
    ampY: 0.37,
  },
];

function createTwilightStars(): TwilightStar[] {
  const stars: TwilightStar[] = [];
  for (let i = 0; i < 64; i++) {
    stars.push({
      x: Math.random(),
      y: Math.random() * 0.52,
      size: i % 4 === 0 ? 2.0 : 1.25,
      phase: Math.random() * Math.PI * 2,
      speed: 0.9 + Math.random() * 1.5,
    });
  }
  return stars;
}

function createSunsetMist(): SunsetMist[] {
  return [
    { x: 0.14, yFactor: 0.64, wFactor: 0.28, hFactor: 0.04, speed: 0.008, alpha: 0.12 },
    { x: 0.55, yFactor: 0.6, wFactor: 0.34, hFactor: 0.045, speed: 0.011, alpha: 0.11 },
    { x: 0.85, yFactor: 0.68, wFactor: 0.26, hFactor: 0.038, speed: 0.009, alpha: 0.13 },
  ];
}

function createSkyCrafts(): SkyCraft[] {
  return [
    { x: 0.18, yFactor: 0.72, speed: 0.068, dir: 1, trailLen: 70 },
    { x: 0.78, yFactor: 0.69, speed: 0.056, dir: -1, trailLen: 64 },
  ];
}

/**
 * Renders the illustrated twilight city skyline backdrop with subtle live
 * atmospherics and all 6 mini Avengers (Iron Man, Captain America, Thor,
 * Hulk, Vision, Ultron) flying across the sky with signature energy trails.
 */
export const SpaceFlightBackground: React.FC = () => {
  const canvasRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d', { alpha: false });
    if (!ctx) return;

    let cancelled = false;
    let clearRects: DOMRect[] = [];

    const refreshClearRects = () => {
      const nodes = document.querySelectorAll('[data-chibi-clear="true"]');
      const next: DOMRect[] = [];
      nodes.forEach((node) => {
        next.push(node.getBoundingClientRect());
      });
      clearRects = next;
    };

    const getClearAlpha = (cx: number, cy: number, halfW: number, halfH: number): number => {
      let minAlpha = 1;
      const pad = 26;
      const fadeBand = 40;
      for (let r = 0; r < clearRects.length; r++) {
        const rect = clearRects[r];
        if (rect.width === 0 || rect.height === 0) continue;
        const left = rect.left - pad - halfW;
        const right = rect.right + pad + halfW;
        const top = rect.top - pad - halfH;
        const bottom = rect.bottom + pad + halfH;

        const dx = cx < left ? left - cx : cx > right ? cx - right : 0;
        const dy = cy < top ? top - cy : cy > bottom ? cy - bottom : 0;
        const dist = Math.hypot(dx, dy);
        if (dist === 0) return 0;
        if (dist < fadeBand) {
          const frac = dist / fadeBand;
          if (frac < minAlpha) minAlpha = frac;
        }
      }
      return minAlpha;
    };

    const state = {
      time: 0,
      lastTs: 0,
      width: window.innerWidth,
      height: window.innerHeight,
      mouseX: 0,
      mouseY: 0,
      targetMouseX: 0,
      targetMouseY: 0,
    };

    const stars = createTwilightStars();
    const mists = createSunsetMist();
    const crafts = createSkyCrafts();

    // Illustrated twilight city skyline artwork
    const bgImg = new Image();
    let bgLoaded = false;
    bgImg.addEventListener('load', () => {
      if (!cancelled) bgLoaded = true;
    });
    bgImg.src = '/assets/stark-sunset-skyline.jpg';
    if (bgImg.complete && bgImg.naturalWidth > 0) {
      bgLoaded = true;
    }

    const flyers: FlyerSprite[] = CHARACTERS.map((config) => {
      const img = new Image();
      const flyer: FlyerSprite = {
        config,
        img,
        loaded: false,
        trail: [],
      };
      img.addEventListener('load', () => {
        if (!cancelled) flyer.loaded = true;
      });
      img.src = config.src;
      if (img.complete && img.naturalWidth > 0) {
        flyer.loaded = true;
      }
      return flyer;
    });

    const resize = () => {
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      state.width = window.innerWidth;
      state.height = window.innerHeight;
      canvas.width = Math.floor(state.width * dpr);
      canvas.height = Math.floor(state.height * dpr);
      canvas.style.width = `${state.width}px`;
      canvas.style.height = `${state.height}px`;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    };

    const onMouseMove = (e: MouseEvent) => {
      state.targetMouseX = (e.clientX / Math.max(1, state.width) - 0.5) * 2;
      state.targetMouseY = (e.clientY / Math.max(1, state.height) - 0.5) * 2;
    };

    const handleVisibilityChange = () => {
      if (!document.hidden) state.lastTs = 0;
    };

    const onResize = () => {
      resize();
      refreshClearRects();
    };

    resize();
    refreshClearRects();
    const initialSettledTimer = window.setTimeout(refreshClearRects, 1450);
    document.addEventListener('visibilitychange', handleVisibilityChange);
    window.addEventListener('mousemove', onMouseMove, { passive: true });
    window.addEventListener('scroll', refreshClearRects, { passive: true });
    window.addEventListener('resize', onResize);

    let rafId = 0;

    const render = (ts: number) => {
      if (cancelled) return;
      if (!state.lastTs) state.lastTs = ts;
      const dt = Math.min(0.033, (ts - state.lastTs) / 1000);
      state.lastTs = ts;
      state.time += dt;

      state.mouseX += (state.targetMouseX - state.mouseX) * 0.05;
      state.mouseY += (state.targetMouseY - state.mouseY) * 0.05;

      const w = state.width;
      const h = state.height;
      const t = state.time;

      // 1. Illustrated twilight sunset cityscape scaled to cover viewport
      if (bgLoaded) {
        const bleed = 18;
        const targetW = w + bleed * 2;
        const targetH = h + bleed * 2;
        const imgRatio = bgImg.naturalWidth / Math.max(1, bgImg.naturalHeight);
        const viewRatio = targetW / Math.max(1, targetH);

        let drawW = targetW;
        let drawH = targetH;
        if (imgRatio > viewRatio) {
          drawH = targetH;
          drawW = drawH * imgRatio;
        } else {
          drawW = targetW;
          drawH = drawW / imgRatio;
        }

        const drawX = (w - drawW) * 0.5 - state.mouseX * 10;
        const drawY = h - drawH + bleed * 0.4 - state.mouseY * 6;
        ctx.drawImage(bgImg, drawX, drawY, drawW, drawH);
      } else {
        const fallbackGrad = ctx.createLinearGradient(0, 0, 0, h);
        fallbackGrad.addColorStop(0, '#0C1E3E');
        fallbackGrad.addColorStop(0.65, '#3E2F5B');
        fallbackGrad.addColorStop(1, '#D8754A');
        ctx.fillStyle = fallbackGrad;
        ctx.fillRect(0, 0, w, h);
      }

      // 2. Twinkling upper-sky twilight stars
      for (let i = 0; i < stars.length; i++) {
        const s = stars[i];
        const alpha = 0.18 + 0.48 * ((Math.sin(t * s.speed + s.phase) + 1) * 0.5);
        ctx.fillStyle = `rgba(224, 242, 254, ${alpha.toFixed(3)})`;
        ctx.fillRect(
          s.x * w + state.mouseX * 4,
          s.y * h + state.mouseY * 3,
          s.size,
          s.size
        );
      }

      // 3. Soft drifting sunset cloud mist
      for (let i = 0; i < mists.length; i++) {
        const m = mists[i];
        m.x += m.speed * dt;
        if (m.x > 1.25) m.x = -0.25;

        const cx = m.x * w + state.mouseX * 12;
        const cy = m.yFactor * h;
        const rx = m.wFactor * w;
        const ry = m.hFactor * h;

        const mGrad = ctx.createRadialGradient(cx, cy, ry * 0.2, cx, cy, rx * 0.6);
        mGrad.addColorStop(0, `rgba(254, 215, 170, ${m.alpha})`);
        mGrad.addColorStop(0.55, `rgba(244, 114, 94, ${(m.alpha * 0.55).toFixed(3)})`);
        mGrad.addColorStop(1, 'rgba(244, 114, 94, 0)');
        ctx.fillStyle = mGrad;
        ctx.beginPath();
        ctx.ellipse(cx, cy, rx, ry, 0, 0, Math.PI * 2);
        ctx.fill();
      }

      // 4. Tiny distant animated sky-crafts streaking across the horizon
      ctx.lineCap = 'round';
      for (let i = 0; i < crafts.length; i++) {
        const cr = crafts[i];
        cr.x += cr.speed * cr.dir * dt;
        if (cr.dir === 1 && cr.x > 1.15) cr.x = -0.12;
        if (cr.dir === -1 && cr.x < -0.15) cr.x = 1.12;

        const cx = cr.x * w;
        const cy = cr.yFactor * h;
        const tailX = cx - cr.dir * cr.trailLen;

        const trailGrad = ctx.createLinearGradient(tailX, cy, cx, cy);
        trailGrad.addColorStop(0, 'rgba(255, 255, 255, 0)');
        trailGrad.addColorStop(1, 'rgba(254, 215, 170, 0.7)');
        ctx.strokeStyle = trailGrad;
        ctx.lineWidth = 1.8;
        ctx.beginPath();
        ctx.moveTo(tailX, cy);
        ctx.lineTo(cx, cy);
        ctx.stroke();

        ctx.fillStyle = '#FFF7ED';
        ctx.fillRect(cx - 2, cy - 1.2, 4, 2.4);
      }

      // 5. All 6 mini Avengers flying smoothly with signature energy trails
      const baseH = Math.min(62, Math.max(42, h * 0.072));
      for (let i = 0; i < flyers.length; i++) {
        const f = flyers[i];
        if (!f.loaded) continue;
        const c = f.config;

        const charH = baseH * c.scale;
        const charW = (f.img.naturalWidth / Math.max(1, f.img.naturalHeight)) * charH;

        const nx = 0.5 + Math.sin(t * c.freqX + c.phaseX) * c.ampX;
        const ny = 0.48 + Math.sin(t * c.freqY + c.phaseY) * c.ampY;

        const vx = Math.cos(t * c.freqX + c.phaseX) * c.freqX;
        const bankAngle = Math.max(-0.22, Math.min(0.22, vx * 0.95));

        const cx = nx * w + state.mouseX * (8 + (i % 3) * 2);
        const cy = ny * h + state.mouseY * (6 + (i % 2) * 2);

        const spriteAlpha = getClearAlpha(cx, cy, charW * 0.5, charH * 0.5);

        f.trail.push({ x: cx, y: cy });
        if (f.trail.length > 12) f.trail.shift();

        if (spriteAlpha <= 0.02) continue;

        ctx.save();
        ctx.globalAlpha = spriteAlpha;

        // Signature colored energy trail behind each flying hero
        if (f.trail.length > 2) {
          for (let j = 1; j < f.trail.length; j++) {
            const p0 = f.trail[j - 1];
            const p1 = f.trail[j];
            const frac = j / f.trail.length;
            ctx.strokeStyle = `rgba(${c.trailColor}, ${(frac * 0.48).toFixed(3)})`;
            ctx.lineWidth = frac * 7.2;
            ctx.beginPath();
            ctx.moveTo(p0.x, p0.y);
            ctx.lineTo(p1.x, p1.y);
            ctx.stroke();
          }
        }

        ctx.translate(cx, cy);
        if (vx < 0) ctx.scale(-1, 1);
        ctx.rotate(bankAngle * (vx < 0 ? -1 : 1));
        ctx.drawImage(f.img, -charW * 0.5, -charH * 0.5, charW, charH);
        ctx.restore();
      }

      rafId = requestAnimationFrame(render);
    };

    rafId = requestAnimationFrame(render);

    return () => {
      cancelled = true;
      cancelAnimationFrame(rafId);
      window.clearTimeout(initialSettledTimer);
      document.removeEventListener('visibilitychange', handleVisibilityChange);
      window.removeEventListener('mousemove', onMouseMove);
      window.removeEventListener('scroll', refreshClearRects);
      window.removeEventListener('resize', onResize);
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
        background: '#0F2544',
      }}
    >
      <canvas
        ref={canvasRef}
        style={{
          display: 'block',
          width: '100%',
          height: '100%',
        }}
      />
    </div>
  );
};

export default SpaceFlightBackground;
