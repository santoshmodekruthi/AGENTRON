import React, { useEffect, useRef, useState } from 'react';

export const CustomCursor: React.FC = () => {
  const cursorRef = useRef<HTMLDivElement>(null);
  const [enabled, setEnabled] = useState(false);

  useEffect(() => {
    const canHover = window.matchMedia('(hover: hover) and (pointer: fine)').matches;
    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (!canHover || reduced) return;

    setEnabled(true);
    document.documentElement.classList.add('has-custom-cursor');
    document.body.classList.add('has-custom-cursor');

    let targetX = -120;
    let targetY = -120;
    let cursorX = -120;
    let cursorY = -120;
    let raf = 0;
    let isVisible = false;

    const onMove = (e: MouseEvent) => {
      targetX = e.clientX;
      targetY = e.clientY;

      if (!isVisible) {
        isVisible = true;
        cursorX = targetX;
        cursorY = targetY;
        if (cursorRef.current) {
          cursorRef.current.style.transform = `translate3d(${(cursorX - 6).toFixed(2)}px, ${(cursorY - 6).toFixed(2)}px, 0)`;
          cursorRef.current.style.opacity = '1';
        }
      }
    };

    const onDown = () => cursorRef.current?.classList.add('is-clicking');
    const onUp = () => cursorRef.current?.classList.remove('is-clicking');
    const onLeave = () => {
      isVisible = false;
      if (cursorRef.current) cursorRef.current.style.opacity = '0';
    };

    const tick = () => {
      if (isVisible) {
        cursorX += (targetX - cursorX) * 0.65;
        cursorY += (targetY - cursorY) * 0.65;

        if (cursorRef.current) {
          cursorRef.current.style.transform = `translate3d(${(cursorX - 6).toFixed(2)}px, ${(cursorY - 6).toFixed(2)}px, 0)`;
        }
      }

      raf = requestAnimationFrame(tick);
    };

    window.addEventListener('mousemove', onMove, { passive: true });
    window.addEventListener('mousedown', onDown, { passive: true });
    window.addEventListener('mouseup', onUp, { passive: true });
    document.addEventListener('mouseleave', onLeave);
    raf = requestAnimationFrame(tick);

    return () => {
      document.documentElement.classList.remove('has-custom-cursor');
      document.body.classList.remove('has-custom-cursor');
      window.removeEventListener('mousemove', onMove);
      window.removeEventListener('mousedown', onDown);
      window.removeEventListener('mouseup', onUp);
      document.removeEventListener('mouseleave', onLeave);
      cancelAnimationFrame(raf);
    };
  }, []);

  if (!enabled) return null;

  return (
    <div
      ref={cursorRef}
      className="spidey-cursor"
      style={{ opacity: 0 }}
      aria-hidden="true"
    >
      <div className="spidey-cursor-inner">
        {/* Iron Man red-and-gold armored comic pointer with glowing cyan arc core, tip at (6, 6) */}
        <svg width="30" height="30" viewBox="0 0 30 30" fill="none" xmlns="http://www.w3.org/2000/svg">
          <path d="M6 6 L25 13.5 L16.2 16.2 L13.5 25 Z" fill="#C1121F" stroke="#111111" strokeWidth="2.2" strokeLinejoin="round" />
          <path d="M11.5 11.5 L20.5 14 L15.4 15.4 L14 20.5 Z" fill="#FFD400" stroke="#111111" strokeWidth="1" strokeLinejoin="round" />
          <circle cx="14.5" cy="14.5" r="2.2" fill="#38BDF8" stroke="#111111" strokeWidth="0.9" />
        </svg>
      </div>
    </div>
  );
};
