import React, { useRef } from 'react';
import { useReducedMotion } from 'motion/react';

export interface GlareHoverProps {
  children: React.ReactNode;
  glareColor?: string;
  glareOpacity?: number;
  glareAngle?: number;
  transitionDuration?: number;
  className?: string;
}

/**
 * React Bits GlareHover (TS + Tailwind).
 * Diagonal specular light sweep micro-interaction on hover for featured interactive cards/CTAs.
 */
export const GlareHover: React.FC<GlareHoverProps> = ({
  children,
  glareColor = '#E5CD96',
  glareOpacity = 0.18,
  glareAngle = -35,
  transitionDuration = 580,
  className = '',
}) => {
  const prefersReduced = useReducedMotion();
  const overlayRef = useRef<HTMLDivElement>(null);

  const hex = glareColor.replace('#', '');
  let rgba = `rgba(229, 205, 150, ${glareOpacity})`;
  if (/^[0-9A-Fa-f]{6}$/.test(hex)) {
    const r = parseInt(hex.slice(0, 2), 16);
    const g = parseInt(hex.slice(2, 4), 16);
    const b = parseInt(hex.slice(4, 6), 16);
    rgba = `rgba(${r}, ${g}, ${b}, ${glareOpacity})`;
  }

  const animateIn = () => {
    if (prefersReduced || !overlayRef.current) return;
    const el = overlayRef.current;
    el.style.transition = 'none';
    el.style.backgroundPosition = '-120% -120%, 0 0';
    // Force reflow cleanly before sweep
    void el.offsetWidth;
    el.style.transition = `background-position ${transitionDuration}ms cubic-bezier(0.16, 1, 0.3, 1)`;
    el.style.backgroundPosition = '120% 120%, 0 0';
  };

  const animateOut = () => {
    if (prefersReduced || !overlayRef.current) return;
    const el = overlayRef.current;
    el.style.transition = `background-position ${transitionDuration}ms ease`;
    el.style.backgroundPosition = '-120% -120%, 0 0';
  };

  return (
    <div
      onMouseEnter={animateIn}
      onMouseLeave={animateOut}
      className={`relative overflow-hidden ${className}`}
    >
      {!prefersReduced && (
        <div
          ref={overlayRef}
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 z-20"
          style={{
            background: `linear-gradient(${glareAngle}deg, transparent 42%, ${rgba} 50%, transparent 58%)`,
            backgroundSize: '240% 240%',
            backgroundRepeat: 'no-repeat',
            backgroundPosition: '-120% -120%, 0 0',
          }}
        />
      )}
      {children}
    </div>
  );
};
