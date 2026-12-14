import gsap from 'gsap';

export interface IntroSceneRefs {
  root: HTMLElement | null;
  grid: HTMLElement | null;
  core: HTMLElement | null;
  rings: HTMLElement[];
  arcs: HTMLElement | null;
  flash: HTMLElement | null;
  letters: HTMLElement[];
  emblem: HTMLElement | null;
  titleSub: HTMLElement | null;
  squadStage: HTMLElement | null;
  squadSlots: HTMLElement[];
  finalBanner: HTMLElement | null;
}

export interface IntroCallbacks {
  onSceneChange?: (scene: number) => void;
  onReactorIgnite?: () => void;
  onSquadReveal?: (index: number) => void;
  onFormationGather?: () => void;
  onComplete?: () => void;
}

/**
 * 12-beat GSAP master timeline for the AGENTRON AI Command Center Opening.
 */
export function buildIntroTimeline(
  refs: IntroSceneRefs,
  callbacks: IntroCallbacks,
  reducedMotion: boolean
): gsap.core.Timeline {
  const tl = gsap.timeline({
    defaults: { ease: 'power3.out' },
    onComplete: () => {
      callbacks.onComplete?.();
    },
  });

  if (reducedMotion) {
    tl.call(() => callbacks.onSceneChange?.(5))
      .set(refs.grid, { opacity: 0.45, scale: 1 })
      .set(refs.emblem, { opacity: 1, scale: 1 })
      .set(refs.letters, { opacity: 1, y: 0, x: 0, scale: 1 })
      .set(refs.titleSub, { opacity: 1, y: 0 })
      .set(refs.finalBanner, { opacity: 1, y: 0 })
      .to({}, { duration: 1.4 });
    return tl;
  }

  // BEATS 1-4: Black screen -> Blue particles -> Grid -> Energy Portal
  tl.call(() => callbacks.onSceneChange?.(1))
    .to({}, { duration: 0.35 })
    .fromTo(
      refs.grid,
      { opacity: 0, scale: 0.72, rotationX: 66 },
      { opacity: 0.72, scale: 1.08, rotationX: 55, duration: 1.0, ease: 'power2.out' }
    )
    .call(() => {
      callbacks.onSceneChange?.(2);
      callbacks.onReactorIgnite?.();
    })
    .fromTo(
      refs.core,
      { opacity: 0, scale: 0.12 },
      { opacity: 1, scale: 1.08, duration: 0.7, ease: 'expo.out' }
    )
    .fromTo(
      refs.rings,
      { opacity: 0, scale: 0.35, rotation: -90 },
      { opacity: 1, scale: 1, rotation: 0, duration: 0.78, stagger: 0.1, ease: 'back.out(1.4)' },
      '<'
    )
    .fromTo(refs.arcs, { opacity: 0 }, { opacity: 1, duration: 0.4 }, '-=0.3')
    // BEATS 5-7: AGENTRON Logo Assembly + Text + Powerful Energy Burst
    .call(() => callbacks.onSceneChange?.(3))
    .to(refs.core, { scale: 1.45, duration: 0.3, ease: 'power2.in' })
    .fromTo(
      refs.flash,
      { opacity: 0 },
      { opacity: 0.94, duration: 0.16, yoyo: true, repeat: 1, ease: 'power4.inOut' }
    )
    .to([refs.core, ...refs.rings, refs.arcs], { opacity: 0.16, duration: 0.4 }, '-=0.1')
    .fromTo(
      refs.emblem,
      { opacity: 0, scale: 2.2, rotation: -35 },
      { opacity: 1, scale: 1, rotation: 0, duration: 0.6, ease: 'expo.out' }
    )
    .fromTo(
      refs.letters,
      {
        opacity: 0,
        y: (i: number) => (i % 2 === 0 ? -85 : 85),
        x: (i: number) => (i - 3.5) * 36,
        scale: 1.5,
      },
      {
        opacity: 1,
        y: 0,
        x: 0,
        scale: 1,
        duration: 0.68,
        stagger: 0.055,
        ease: 'expo.out',
      },
      '-=0.4'
    )
    .fromTo(
      refs.titleSub,
      { opacity: 0, y: 14, letterSpacing: '0.32em' },
      { opacity: 1, y: 0, letterSpacing: '0.2em', duration: 0.55 },
      '-=0.2'
    )
    // BEATS 8-10: Individual 4 AI Commander Reveals
    .call(() => callbacks.onSceneChange?.(4))
    .fromTo(refs.squadStage, { opacity: 0, y: 16 }, { opacity: 1, y: 0, duration: 0.35 });

  refs.squadSlots.forEach((slot, index) => {
    tl.call(() => callbacks.onSquadReveal?.(index))
      .fromTo(
        slot,
        {
          opacity: 0,
          y: index === 1 ? 48 : index === 2 ? -42 : 30,
          scale: index === 1 ? 1.18 : 0.78,
          filter: 'brightness(1.8)',
        },
        {
          opacity: 1,
          y: 0,
          scale: 1,
          filter: 'brightness(1)',
          duration: 0.5,
          ease: 'back.out(1.4)',
        },
        index === 0 ? '+=0.05' : '-=0.12'
      );
  });

  // BEAT 11-12: Unite in Formation -> Homepage Portal Reveal
  tl.call(() => {
    callbacks.onSceneChange?.(5);
    callbacks.onFormationGather?.();
  })
    .to(refs.squadSlots, {
      scale: 1.03,
      duration: 0.38,
      stagger: 0.04,
      ease: 'power2.out',
    })
    .fromTo(
      refs.finalBanner,
      { opacity: 0, y: 18 },
      { opacity: 1, y: 0, duration: 0.5 },
      '-=0.15'
    )
    .to({}, { duration: 0.85 });

  return tl;
}
