import gsap from 'gsap';

export interface EnergyRevealRefs {
  root: HTMLElement | null;
  crackLine: HTMLElement | null;
  slashGlow: HTMLElement | null;
  splitLeft: HTMLElement | null;
  splitRight: HTMLElement | null;
  silhouette: HTMLElement | null;
  aura: HTMLElement | null;
}

/**
 * Stark Repulsor Diagonal Energy Reveal GSAP timeline.
 * Slices open twilight halftone comic shutters with a cyan-gold Arc Reactor surge
 * to seamlessly reveal the AGENTRON Avengers home page underneath.
 */
export function playEnergyRevealTimeline(
  refs: EnergyRevealRefs,
  reducedMotion: boolean,
  onComplete?: () => void
): gsap.core.Timeline {
  const tl = gsap.timeline({
    onComplete: () => {
      onComplete?.();
    },
  });

  if (reducedMotion) {
    tl.to(refs.root, { opacity: 0, duration: 0.35, ease: 'power2.out' });
    return tl;
  }

  // 1. Cyan-gold repulsor beam slashes diagonally across the shutters
  tl.fromTo(
    refs.crackLine,
    { scaleX: 0, opacity: 0 },
    { scaleX: 1, opacity: 1, duration: 0.32, ease: 'power4.inOut' }
  )
    // 2. Glowing energy flare expands
    .fromTo(
      refs.slashGlow,
      { opacity: 0, scaleY: 0.15 },
      { opacity: 1, scaleY: 1, duration: 0.26, ease: 'expo.out' }
    )
    // 3. Arc Reactor core emblem bursts forward
    .fromTo(
      refs.silhouette,
      { opacity: 0, scale: 0.35, rotation: -35 },
      { opacity: 1, scale: 1.08, rotation: 0, duration: 0.44, ease: 'back.out(1.6)' },
      '-=0.1'
    )
    .fromTo(
      refs.aura,
      { opacity: 0, scale: 0.3 },
      { opacity: 0.95, scale: 1.65, duration: 0.44, ease: 'expo.out' },
      '<'
    )
    .to(refs.silhouette, { scale: 1.75, opacity: 0, duration: 0.34, ease: 'power2.in' })
    // 4. Diagonal comic shutter halves blast open to reveal the home page
    .to(
      refs.splitLeft,
      {
        xPercent: -105,
        yPercent: -35,
        duration: 0.68,
        ease: 'expo.inOut',
      },
      '-=0.22'
    )
    .to(
      refs.splitRight,
      {
        xPercent: 105,
        yPercent: 35,
        duration: 0.68,
        ease: 'expo.inOut',
      },
      '<'
    )
    .to(
      [refs.crackLine, refs.slashGlow, refs.aura],
      { opacity: 0, duration: 0.32, ease: 'power2.out' },
      '-=0.35'
    )
    .to(refs.root, { opacity: 0, duration: 0.18 });

  return tl;
}
