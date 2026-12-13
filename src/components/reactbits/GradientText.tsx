import React from 'react';

export interface GradientTextProps {
  children: React.ReactNode;
  className?: string;
  colors?: string[];
  animationSpeed?: number;
  angle?: number;
  pauseOnHover?: boolean;
}

/**
 * React Bits GradientText (TS + Tailwind).
 * Adapted exclusively to QuickBill's Burgundy, Rose-Wine & Muted Gold palette.
 */
export const GradientText: React.FC<GradientTextProps> = ({
  children,
  className = '',
  colors = ['#F0A2B9', '#E7CFA0', '#D5B36A', '#D46688', '#F0A2B9'],
  animationSpeed = 7.5,
  angle = 110,
  pauseOnHover = false,
}) => {
  const gradientStyle: React.CSSProperties = {
    backgroundImage: `linear-gradient(${angle}deg, ${colors.join(', ')})`,
    ['--qb-grad-speed' as string]: `${animationSpeed}s`,
  };

  return (
    <span
      style={gradientStyle}
      className={`qb-gradient-text inline-block ${
        pauseOnHover ? 'hover:[animation-play-state:paused]' : ''
      } ${className}`}
    >
      {children}
    </span>
  );
};
