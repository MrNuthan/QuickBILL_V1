import React from 'react';
import { motion, useReducedMotion } from 'motion/react';

const EASE: [number, number, number, number] = [0.16, 1, 0.3, 1];

export interface AnimatedContentProps {
  children: React.ReactNode;
  distance?: number;
  direction?: 'vertical' | 'horizontal';
  reverse?: boolean;
  duration?: number;
  delay?: number;
  initialOpacity?: number;
  className?: string;
}

/**
 * React Bits AnimatedContent (TS + Tailwind via motion/react).
 * Smooth directional entrance for dashboard bands and structured sections.
 */
export const AnimatedContent: React.FC<AnimatedContentProps> = ({
  children,
  distance = 12,
  direction = 'vertical',
  reverse = false,
  duration = 0.28,
  delay = 0,
  initialOpacity = 0,
  className = '',
}) => {
  const prefersReduced = useReducedMotion();

  if (prefersReduced) {
    return <div className={className}>{children}</div>;
  }

  const offset = reverse ? -distance : distance;
  const initial =
    direction === 'vertical'
      ? { opacity: initialOpacity, y: offset }
      : { opacity: initialOpacity, x: offset };

  return (
    <motion.div
      initial={initial}
      animate={{ opacity: 1, x: 0, y: 0 }}
      transition={{ duration, delay, ease: EASE }}
      className={className}
    >
      {children}
    </motion.div>
  );
};

export interface FadeContentProps {
  children: React.ReactNode;
  blur?: boolean;
  duration?: number;
  delay?: number;
  initialOpacity?: number;
  className?: string;
}

/**
 * React Bits FadeContent (TS + Tailwind via motion/react).
 * Soft opacity (and optional blur) fade reveal.
 */
export const FadeContent: React.FC<FadeContentProps> = ({
  children,
  blur = false,
  duration = 0.26,
  delay = 0,
  initialOpacity = 0,
  className = '',
}) => {
  const prefersReduced = useReducedMotion();

  if (prefersReduced) {
    return <div className={className}>{children}</div>;
  }

  return (
    <motion.div
      initial={{
        opacity: initialOpacity,
        filter: blur ? 'blur(5px)' : 'blur(0px)',
      }}
      animate={{
        opacity: 1,
        filter: 'blur(0px)',
      }}
      transition={{ duration, delay, ease: EASE }}
      className={className}
    >
      {children}
    </motion.div>
  );
};
