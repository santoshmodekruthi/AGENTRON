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
 * Signature Diagonal Green Energy Reveal GSAP timeline.
 * Combines clip-path fracture split, glowing slash, silhouette surge, and portal dissolve.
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
    tl.to(refs.root, { opacity: 0, duration: 0.4, ease: 'power2.out' });
    return tl;
  }

  // 1. Thin diagonal green crack appears
  tl.fromTo(
    refs.crackLine,
    { scaleX: 0, opacity: 0 },
    { scaleX: 1, opacity: 1, duration: 0.36, ease: 'power4.inOut' }
  )
    // 2-3. Glowing energy slash expands across the scene
    .fromTo(
      refs.slashGlow,
      { opacity: 0, scaleY: 0.15 },
      { opacity: 1, scaleY: 1, duration: 0.3, ease: 'expo.out' }
    )
    // 4-6. Mysterious AI silhouette emerges and moves toward camera
    .fromTo(
      refs.silhouette,
      { opacity: 0, scale: 0.45, y: 30 },
      { opacity: 1, scale: 1.08, y: 0, duration: 0.55, ease: 'power3.out' },
      '-=0.1'
    )
    .fromTo(
      refs.aura,
      { opacity: 0, scale: 0.3 },
      { opacity: 0.95, scale: 1.65, duration: 0.5, ease: 'expo.out' },
      '<'
    )
    .to(refs.silhouette, { scale: 1.55, opacity: 0.15, duration: 0.42, ease: 'power2.in' })
    // 7-9. Diagonal fracture splits open into the main AGENTRON website
    .to(
      refs.splitLeft,
      {
        xPercent: -105,
        yPercent: -35,
        duration: 0.72,
        ease: 'expo.inOut',
      },
      '-=0.25'
    )
    .to(
      refs.splitRight,
      {
        xPercent: 105,
        yPercent: 35,
        duration: 0.72,
        ease: 'expo.inOut',
      },
      '<'
    )
    .to(
      [refs.crackLine, refs.slashGlow, refs.aura],
      { opacity: 0, duration: 0.35, ease: 'power2.out' },
      '-=0.35'
    )
    .to(refs.root, { opacity: 0, duration: 0.2 });

  return tl;
}
