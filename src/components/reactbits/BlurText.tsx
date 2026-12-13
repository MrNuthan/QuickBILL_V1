import React from 'react';
import { motion, useReducedMotion } from 'motion/react';

export interface BlurTextProps {
  text: string;
  delay?: number;
  className?: string;
  animateBy?: 'words' | 'characters';
  direction?: 'top' | 'bottom';
  blur?: number;
  stepDuration?: number;
  initialDelay?: number;
}

const EASE: [number, number, number, number] = [0.16, 1, 0.3, 1];

/**
 * React Bits BlurText (TS + Tailwind, powered by motion/react).
 * Smoothly reveals words or characters from blur into sharp focus.
 */
export const BlurText: React.FC<BlurTextProps> = ({
  text,
  delay = 32,
  className = '',
  animateBy = 'words',
  direction = 'top',
  blur = 7,
  stepDuration = 0.32,
  initialDelay = 0.08,
}) => {
  const prefersReduced = useReducedMotion();

  if (prefersReduced) {
    return <p className={className}>{text}</p>;
  }

  const elements = animateBy === 'words' ? text.split(' ') : Array.from(text);
  const yOffset = direction === 'top' ? -8 : 8;

  return (
    <p className={className} aria-label={text}>
      {elements.map((segment, index) => (
        <motion.span
          key={`${segment}-${index}`}
          aria-hidden="true"
          className="inline-block will-change-[transform,filter,opacity]"
          initial={{
            filter: `blur(${blur}px)`,
            opacity: 0,
            y: yOffset,
          }}
          animate={{
            filter: 'blur(0px)',
            opacity: 1,
            y: 0,
          }}
          transition={{
            duration: stepDuration,
            delay: initialDelay + (index * delay) / 1000,
            ease: EASE,
          }}
        >
          {segment === ' ' ? '\u00A0' : segment}
          {animateBy === 'words' && index < elements.length - 1 ? '\u00A0' : ''}
        </motion.span>
      ))}
    </p>
  );
};
