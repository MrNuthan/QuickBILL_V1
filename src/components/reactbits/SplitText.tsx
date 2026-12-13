import React from 'react';
import { motion, useReducedMotion } from 'motion/react';

export interface SplitTextProps {
  text: string;
  className?: string;
  delay?: number;
  stepDelay?: number;
  duration?: number;
  animateBy?: 'words' | 'characters';
}

const EASE: [number, number, number, number] = [0.16, 1, 0.3, 1];

/**
 * React Bits SplitText (TS + Tailwind, powered by motion/react).
 * Masked word or character reveal with reduced-motion accessibility.
 */
export const SplitText: React.FC<SplitTextProps> = ({
  text,
  className = '',
  delay = 0,
  stepDelay = 0.042,
  duration = 0.36,
  animateBy = 'words',
}) => {
  const prefersReduced = useReducedMotion();

  if (prefersReduced) {
    return <span className={className}>{text}</span>;
  }

  const units = animateBy === 'characters' ? Array.from(text) : text.split(' ');

  return (
    <span className={className} aria-label={text}>
      {units.map((unit, idx) => (
        <span
          key={`${unit}-${idx}`}
          className="inline-block overflow-hidden align-bottom pb-[0.08em] -mb-[0.08em]"
        >
          <motion.span
            aria-hidden="true"
            className="inline-block"
            initial={{ opacity: 0, y: '42%' }}
            animate={{ opacity: 1, y: '0%' }}
            transition={{
              duration,
              delay: delay + idx * stepDelay,
              ease: EASE,
            }}
          >
            {unit === ' ' ? '\u00A0' : unit}
            {animateBy === 'words' && idx < units.length - 1 ? '\u00A0' : ''}
          </motion.span>
        </span>
      ))}
    </span>
  );
};
