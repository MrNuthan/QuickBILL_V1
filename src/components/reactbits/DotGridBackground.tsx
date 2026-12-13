import React, { useEffect, useRef } from 'react';
import { useReducedMotion } from 'motion/react';

export interface DotGridBackgroundProps {
  dotSize?: number;
  gap?: number;
  baseColor?: string;
  activeColor?: string;
  proximity?: number;
  className?: string;
}

/**
 * React Bits DotGrid-inspired interactive architectural background (lightweight 2D Canvas).
 * Used strictly on the Welcome/Login obsidian showcase.
 * Automatically degrades to a crisp static CSS dot pattern on mobile/touch or reduced-motion.
 */
export const DotGridBackground: React.FC<DotGridBackgroundProps> = ({
  dotSize = 1.5,
  gap = 26,
  baseColor = 'rgba(255, 255, 255, 0.085)',
  activeColor = 'rgba(213, 179, 106, 0.58)',
  proximity = 120,
  className = '',
}) => {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const prefersReduced = useReducedMotion();

  useEffect(() => {
    if (prefersReduced) return;
    // Static lightweight fallback on touch / narrow viewports for optimal mobile battery & FPS
    const isFinePointer = window.matchMedia('(pointer: fine)').matches;
    const isDesktopWidth = window.innerWidth >= 1024;
    if (!isFinePointer || !isDesktopWidth) return;

    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const parent = canvas.parentElement;
    if (!parent) return;

    let rafId = 0;
    let width = 0;
    let height = 0;
    let pointerX = -9999;
    let pointerY = -9999;
    let targetX = -9999;
    let targetY = -9999;

    const resize = () => {
      const rect = parent.getBoundingClientRect();
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      width = rect.width;
      height = rect.height;
      canvas.width = Math.max(1, Math.floor(width * dpr));
      canvas.height = Math.max(1, Math.floor(height * dpr));
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    };

    const draw = () => {
      ctx.clearRect(0, 0, width, height);
      pointerX += (targetX - pointerX) * 0.16;
      pointerY += (targetY - pointerY) * 0.16;

      const cols = Math.ceil(width / gap);
      const rows = Math.ceil(height / gap);
      const proxSq = proximity * proximity;

      for (let r = 0; r <= rows; r++) {
        const y = r * gap + gap * 0.5;
        for (let c = 0; c <= cols; c++) {
          const x = c * gap + gap * 0.5;
          const dx = x - pointerX;
          const dy = y - pointerY;
          const distSq = dx * dx + dy * dy;

          if (distSq < proxSq) {
            const t = 1 - Math.sqrt(distSq) / proximity;
            ctx.fillStyle = activeColor;
            ctx.beginPath();
            ctx.arc(x, y, dotSize + t * 1.35, 0, Math.PI * 2);
            ctx.fill();
          } else {
            ctx.fillStyle = baseColor;
            ctx.beginPath();
            ctx.arc(x, y, dotSize, 0, Math.PI * 2);
            ctx.fill();
          }
        }
      }

      if (Math.abs(targetX - pointerX) > 0.4 || Math.abs(targetY - pointerY) > 0.4) {
        rafId = requestAnimationFrame(draw);
      } else {
        rafId = 0;
      }
    };

    const scheduleDraw = () => {
      if (!rafId) rafId = requestAnimationFrame(draw);
    };

    const onMove = (e: MouseEvent) => {
      const rect = parent.getBoundingClientRect();
      targetX = e.clientX - rect.left;
      targetY = e.clientY - rect.top;
      scheduleDraw();
    };

    const onLeave = () => {
      targetX = -9999;
      targetY = -9999;
      pointerX = -9999;
      pointerY = -9999;
      scheduleDraw();
    };

    resize();
    draw();

    const ro = new ResizeObserver(() => {
      resize();
      scheduleDraw();
    });
    ro.observe(parent);

    parent.addEventListener('mousemove', onMove, { passive: true });
    parent.addEventListener('mouseleave', onLeave, { passive: true });

    return () => {
      if (rafId) cancelAnimationFrame(rafId);
      ro.disconnect();
      parent.removeEventListener('mousemove', onMove);
      parent.removeEventListener('mouseleave', onLeave);
    };
  }, [activeColor, baseColor, dotSize, gap, prefersReduced, proximity]);

  return (
    <div aria-hidden="true" className={`pointer-events-none absolute inset-0 overflow-hidden ${className}`}>
      {/* Static CSS dot fallback visible on mobile/reduced-motion */}
      <div
        className="absolute inset-0 lg:hidden opacity-60"
        style={{
          backgroundImage: `radial-gradient(${baseColor} ${dotSize}px, transparent ${dotSize}px)`,
          backgroundSize: `${gap}px ${gap}px`,
        }}
      />
      <canvas ref={canvasRef} className="hidden lg:block w-full h-full" />
    </div>
  );
};
