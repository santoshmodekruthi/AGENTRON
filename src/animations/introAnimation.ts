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
 * Comic-book Avengers × Stark-Tech GSAP master timeline for AGENTRON.
 * Designed to match the twilight sunset skyline, yellow/red comic panels,
 * Stark arc-reactor reticles, and all 6 Avengers on the home page.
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
      .set(refs.grid, { opacity: 0.55, scale: 1 })
      .set(refs.emblem, { opacity: 1, scale: 1 })
      .set(refs.letters, { opacity: 1, y: 0, x: 0, scale: 1, rotate: 0 })
      .set(refs.titleSub, { opacity: 1, y: 0 })
      .set(refs.squadStage, { opacity: 1, y: 0 })
      .set(refs.squadSlots, { opacity: 1, y: 0, scale: 1 })
      .set(refs.finalBanner, { opacity: 1, y: 0, scale: 1 })
      .to({}, { duration: 1.4 });
    return tl;
  }

  // SCENE 1: Twilight comic halftone starburst opens
  tl.call(() => callbacks.onSceneChange?.(1))
    .fromTo(
      refs.grid,
      { opacity: 0, scale: 0.85, rotation: -12 },
      { opacity: 0.72, scale: 1.05, rotation: 0, duration: 0.85, ease: 'power2.out' }
    )
    // SCENE 2: Arc Reactor Core & Stark HUD rings lock in
    .call(() => {
      callbacks.onSceneChange?.(2);
      callbacks.onReactorIgnite?.();
    })
    .fromTo(
      refs.core,
      { opacity: 0, scale: 0.1 },
      { opacity: 1, scale: 1.08, duration: 0.58, ease: 'expo.out' },
      '-=0.35'
    )
    .fromTo(
      refs.rings,
      { opacity: 0, scale: 0.35, rotation: -85 },
      { opacity: 1, scale: 1, rotation: 0, duration: 0.68, stagger: 0.08, ease: 'back.out(1.6)' },
      '<'
    )
    .fromTo(refs.arcs, { opacity: 0, scale: 0.88 }, { opacity: 1, scale: 1, duration: 0.35 }, '-=0.3')
    // SCENE 3: Comic Flash + AGENTRON Bangers masthead slams in!
    .call(() => callbacks.onSceneChange?.(3))
    .to(refs.core, { scale: 1.5, duration: 0.24, ease: 'power2.in' })
    .fromTo(
      refs.flash,
      { opacity: 0 },
      { opacity: 0.92, duration: 0.14, yoyo: true, repeat: 1, ease: 'power4.inOut' }
    )
    .to([refs.core, ...refs.rings, refs.arcs], { opacity: 0.2, duration: 0.35 }, '-=0.1')
    .fromTo(
      refs.emblem,
      { opacity: 0, scale: 0.3, y: -30, rotate: -10 },
      { opacity: 1, scale: 1, y: 0, rotate: -2, duration: 0.42, ease: 'back.out(2)' },
      '-=0.15'
    )
    .fromTo(
      refs.letters,
      {
        opacity: 0,
        y: (i: number) => (i % 2 === 0 ? -78 : 78),
        scale: 1.65,
        rotation: (i: number) => (i % 2 === 0 ? -10 : 10),
      },
      {
        opacity: 1,
        y: 0,
        scale: 1,
        rotation: 0,
        duration: 0.52,
        stagger: 0.045,
        ease: 'back.out(1.5)',
      },
      '-=0.28'
    )
    .fromTo(
      refs.titleSub,
      { opacity: 0, y: 18, scale: 0.85 },
      { opacity: 1, y: 0, scale: 1, duration: 0.4, ease: 'back.out(1.6)' },
      '-=0.18'
    )
    // SCENE 4: All 6 Avengers comic trading cards slam into formation!
    .call(() => callbacks.onSceneChange?.(4))
    .fromTo(refs.squadStage, { opacity: 0, y: 18 }, { opacity: 1, y: 0, duration: 0.25 });

  refs.squadSlots.forEach((slot, index) => {
    const tilt = index % 2 === 0 ? -2.2 : 2.2;
    tl.call(() => callbacks.onSquadReveal?.(index)).fromTo(
      slot,
      {
        opacity: 0,
        y: index % 2 === 0 ? 44 : -34,
        scale: 0.68,
        rotation: index % 2 === 0 ? -12 : 12,
      },
      {
        opacity: 1,
        y: 0,
        scale: 1,
        rotation: tilt,
        duration: 0.36,
        ease: 'back.out(1.7)',
      },
      index === 0 ? '+=0.02' : '-=0.19'
    );
  });

  // SCENE 5: ASSEMBLE! sticker pops & launches into Diagonal Repulsor Reveal
  tl.call(() => {
    callbacks.onSceneChange?.(5);
    callbacks.onFormationGather?.();
  })
    .to(refs.squadSlots, {
      scale: 1.04,
      duration: 0.28,
      stagger: 0.03,
      ease: 'power2.out',
    })
    .fromTo(
      refs.finalBanner,
      { opacity: 0, scale: 0.35, rotation: -8 },
      { opacity: 1, scale: 1, rotation: -2, duration: 0.38, ease: 'back.out(2.2)' },
      '-=0.18'
    )
    .to({}, { duration: 0.72 });

  return tl;
}
