import React from 'react';

export interface ShinyTextProps {
  text: string;
  disabled?: boolean;
  speed?: number;
  className?: string;
}

/**
 * React Bits ShinyText (TS + Tailwind).
 * Muted-gold specular sheen reserved strictly for flagship brand eyebrows.
 */
export const ShinyText: React.FC<ShinyTextProps> = ({
  text,
  disabled = false,
  speed = 5.5,
  className = '',
}) => (
  <span
    style={disabled ? undefined : { animationDuration: `${speed}s` }}
    className={`inline-block font-semibold ${disabled ? 'text-[#D5B36A]' : 'qb-shiny-gold'} ${className}`}
  >
    {text}
  </span>
);
