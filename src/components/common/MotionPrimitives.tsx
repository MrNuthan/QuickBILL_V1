import React, { useEffect, useRef, useState } from 'react';
import { motion, useReducedMotion } from 'motion/react';

export const QB_EASE: [number, number, number, number] = [0.16, 1, 0.3, 1];

export const QB_SPRING = {
  type: 'spring' as const,
  stiffness: 440,
  damping: 36,
  mass: 0.8,
};

/**
 * React Bits–inspired SplitText word-mask reveal for editorial headlines.
 * Fast, compositor-only, and immediately accessible under reduced motion.
 */
export const SplitRevealText: React.FC<{
  text: string;
  className?: string;
  delay?: number;
}> = ({ text, className = '', delay = 0 }) => {
  const prefersReduced = useReducedMotion();
  const words = text.split(' ');

  if (prefersReduced) {
    return <span className={className}>{text}</span>;
  }

  return (
    <span className={className} aria-label={text}>
      {words.map((word, idx) => (
        <span
          key={`${word}-${idx}`}
          className="inline-block overflow-hidden align-bottom pb-[0.06em] -mb-[0.06em]"
        >
          <motion.span
            aria-hidden="true"
            className="inline-block"
            initial={{ opacity: 0, y: '38%' }}
            animate={{ opacity: 1, y: '0%' }}
            transition={{
              duration: 0.34,
              delay: delay + idx * 0.04,
              ease: QB_EASE,
            }}
          >
            {word}
            {idx < words.length - 1 ? '\u00A0' : ''}
          </motion.span>
        </span>
      ))}
    </span>
  );
};

/**
 * React Bits–inspired CountUp numeric animator for KPI metrics.
 * Animates smoothly on mount or value updates using tabular numerals.
 */
export const AnimatedNumber: React.FC<{
  value: number;
  format?: (val: number) => string;
  duration?: number;
  className?: string;
}> = ({
  value,
  format = (n) => Math.round(n).toLocaleString('en-IN'),
  duration = 460,
  className = '',
}) => {
  const prefersReduced = useReducedMotion();
  const [display, setDisplay] = useState<number>(prefersReduced ? value : value);
  const prevRef = useRef<number>(value);
  const mountedRef = useRef(false);

  useEffect(() => {
    if (prefersReduced) {
      setDisplay(value);
      prevRef.current = value;
      return;
    }

    const from = mountedRef.current ? prevRef.current : Math.round(value * 0.62);
    mountedRef.current = true;
    const to = value;
    if (from === to) {
      setDisplay(to);
      return;
    }

    let rafId = 0;
    const start = performance.now();

    const step = (now: number) => {
      const elapsed = now - start;
      const progress = Math.min(1, elapsed / duration);
      // easeOutExpo
      const eased = progress === 1 ? 1 : 1 - Math.pow(2, -10 * progress);
      setDisplay(Math.round(from + (to - from) * eased));
      if (progress < 1) {
        rafId = requestAnimationFrame(step);
      } else {
        prevRef.current = to;
      }
    };

    rafId = requestAnimationFrame(step);
    return () => cancelAnimationFrame(rafId);
  }, [value, duration, prefersReduced]);

  return <span className={`tabular-nums ${className}`}>{format(display)}</span>;
};

/**
 * React Bits–inspired SpotlightCard surface with subtle pointer-tracked warm ambient sheen.
 * Strictly restrained for dark charcoal executive command surfaces.
 */
export const SpotlightSurface: React.FC<{
  children: React.ReactNode;
  className?: string;
  spotlightColor?: string;
}> = ({
  children,
  className = '',
  spotlightColor = 'rgba(213, 179, 106, 0.085)',
}) => {
  const containerRef = useRef<HTMLDivElement>(null);
  const [coords, setCoords] = useState({ x: 0, y: 0, active: false });
  const prefersReduced = useReducedMotion();

  const handleMove = (e: React.MouseEvent<HTMLDivElement>) => {
    if (prefersReduced || !containerRef.current) return;
    const rect = containerRef.current.getBoundingClientRect();
    setCoords({
      x: e.clientX - rect.left,
      y: e.clientY - rect.top,
      active: true,
    });
  };

  return (
    <div
      ref={containerRef}
      onMouseMove={handleMove}
      onMouseLeave={() => setCoords((c) => ({ ...c, active: false }))}
      className={`relative overflow-hidden ${className}`}
    >
      {!prefersReduced && (
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 transition-opacity duration-300"
          style={{
            opacity: coords.active ? 1 : 0,
            background: `radial-gradient(420px circle at ${coords.x}px ${coords.y}px, ${spotlightColor}, transparent 68%)`,
          }}
        />
      )}
      <div className="relative z-10 h-full flex flex-col justify-between">{children}</div>
    </div>
  );
};

/**
 * Compositor-only staggered section reveal for dashboard rows & modules.
 */
export const AnimatedSection: React.FC<{
  children: React.ReactNode;
  delay?: number;
  className?: string;
}> = ({ children, delay = 0, className = '' }) => {
  const prefersReduced = useReducedMotion();

  if (prefersReduced) {
    return <div className={className}>{children}</div>;
  }

  return (
    <motion.div
      initial={{ opacity: 0, y: 8 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.24, delay, ease: QB_EASE }}
      className={className}
    >
      {children}
    </motion.div>
  );
};

/**
 * Restrained muted-gold shimmer for flagship brand cue text.
 */
export const ShinyGoldText: React.FC<{
  children: React.ReactNode;
  className?: string;
}> = ({ children, className = '' }) => (
  <span className={`qb-shiny-gold font-semibold ${className}`}>{children}</span>
);
