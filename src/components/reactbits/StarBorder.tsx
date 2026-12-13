import React from 'react';

export interface StarBorderProps extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  color?: string;
  speed?: string;
  className?: string;
  innerClassName?: string;
  children: React.ReactNode;
}

/**
 * React Bits StarBorder (TS + Tailwind).
 * Adapted to QuickBill's understated muted-gold perimeter sheen for a single flagship CTA.
 */
export const StarBorder: React.FC<StarBorderProps> = ({
  color = '#E5CD96',
  speed = '5.5s',
  className = '',
  innerClassName = '',
  children,
  ...rest
}) => (
  <button
    {...rest}
    style={{ ['--qb-star-speed' as string]: speed }}
    className={`qb-press relative inline-block overflow-hidden rounded-lg p-[1.5px] ${className}`}
  >
    <span
      aria-hidden="true"
      className="qb-star-movement-bottom pointer-events-none absolute w-[260%] h-[50%] opacity-80 bottom-[-12px] right-[-210%] rounded-full z-0"
      style={{
        background: `radial-gradient(circle, ${color}, transparent 18%)`,
      }}
    />
    <span
      aria-hidden="true"
      className="qb-star-movement-top pointer-events-none absolute w-[260%] h-[50%] opacity-80 top-[-12px] left-[-210%] rounded-full z-0"
      style={{
        background: `radial-gradient(circle, ${color}, transparent 18%)`,
      }}
    />
    <span
      className={`relative z-10 w-full flex items-center justify-center gap-2 rounded-[6.5px] bg-wine-700 hover:bg-wine-800 dark:bg-wine-600 dark:hover:bg-wine-500 text-white transition-colors ${innerClassName}`}
    >
      {children}
    </span>
  </button>
);
