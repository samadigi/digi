import { useEffect, useRef } from 'react';
import { useTheme } from '../contexts/ThemeContext';

/**
 * Refined, low-opacity mouse spotlight overlay controlled globally by Admin.
 * Uses rAF + CSS variables (zero React re-renders on mousemove) and automatically
 * disables on touch devices or when `prefers-reduced-motion: reduce` is active.
 */
export function MouseSpotlight() {
  const { settings } = useTheme();
  const overlayRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!settings.spotlightEnabled) return;
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    if (window.matchMedia('(pointer: coarse)').matches) return;

    const el = overlayRef.current;
    if (!el) return;

    let rafId = 0;
    let targetX = window.innerWidth * 0.5;
    let targetY = window.innerHeight * 0.35;
    let currentX = targetX;
    let currentY = targetY;
    let visible = false;

    const render = () => {
      currentX += (targetX - currentX) * 0.18;
      currentY += (targetY - currentY) * 0.18;
      el.style.setProperty('--mx', `${currentX}px`);
      el.style.setProperty('--my', `${currentY}px`);

      if (Math.abs(targetX - currentX) > 0.5 || Math.abs(targetY - currentY) > 0.5) {
        rafId = requestAnimationFrame(render);
      } else {
        rafId = 0;
      }
    };

    const onMove = (e: MouseEvent) => {
      targetX = e.clientX;
      targetY = e.clientY;
      if (!visible) {
        visible = true;
        el.style.opacity = '1';
      }
      if (!rafId) {
        rafId = requestAnimationFrame(render);
      }
    };

    const onLeave = () => {
      visible = false;
      el.style.opacity = '0';
    };

    window.addEventListener('mousemove', onMove, { passive: true });
    document.addEventListener('mouseleave', onLeave);

    return () => {
      window.removeEventListener('mousemove', onMove);
      document.removeEventListener('mouseleave', onLeave);
      if (rafId) cancelAnimationFrame(rafId);
    };
  }, [settings.spotlightEnabled]);

  if (!settings.spotlightEnabled) return null;

  return (
    <div
      ref={overlayRef}
      aria-hidden="true"
      className="sd-spotlight-layer"
    />
  );
}
