import React, { useEffect, useRef, useState } from 'react';
import { useReducedMotion } from 'motion/react';

export interface CountUpProps {
  to: number;
  from?: number;
  duration?: number;
  format?: (val: number) => string;
  className?: string;
}

/**
 * React Bits CountUp (TS + Tailwind).
 * Eased numeric roll-up preserving exact Indian INR currency formatting and tabular numerals.
 */
export const CountUp: React.FC<CountUpProps> = ({
  to,
  from,
  duration = 0.52,
  format = (n) => Math.round(n).toLocaleString('en-IN'),
  className = '',
}) => {
  const prefersReduced = useReducedMotion();
  const [display, setDisplay] = useState<number>(to);
  const prevRef = useRef<number>(to);
  const mountedRef = useRef(false);

  useEffect(() => {
    if (prefersReduced) {
      setDisplay(to);
      prevRef.current = to;
      return;
    }

    const startVal = mountedRef.current
      ? prevRef.current
      : typeof from === 'number'
      ? from
      : Math.round(to * 0.65);

    mountedRef.current = true;
    if (startVal === to) {
      setDisplay(to);
      prevRef.current = to;
      return;
    }

    let rafId = 0;
    const ms = Math.max(180, duration * 1000);
    const startTime = performance.now();

    const tick = (now: number) => {
      const progress = Math.min(1, (now - startTime) / ms);
      const eased = progress === 1 ? 1 : 1 - Math.pow(2, -10 * progress);
      setDisplay(Math.round(startVal + (to - startVal) * eased));
      if (progress < 1) {
        rafId = requestAnimationFrame(tick);
      } else {
        prevRef.current = to;
      }
    };

    rafId = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(rafId);
  }, [to, from, duration, prefersReduced]);

  return <span className={`tabular-nums whitespace-nowrap ${className}`}>{format(display)}</span>;
};
