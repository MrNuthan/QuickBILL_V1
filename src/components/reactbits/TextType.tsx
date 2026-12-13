import React, { useEffect, useState } from 'react';
import { useReducedMotion } from 'motion/react';

export interface TextTypeProps {
  text: string[];
  typingSpeed?: number;
  deletingSpeed?: number;
  pauseDuration?: number;
  loop?: boolean;
  showCursor?: boolean;
  className?: string;
}

/**
 * React Bits TextType (TS + Tailwind).
 * Used selectively for a single concise rotating capability cue on the welcome screen.
 */
export const TextType: React.FC<TextTypeProps> = ({
  text,
  typingSpeed = 46,
  deletingSpeed = 26,
  pauseDuration = 2200,
  loop = true,
  showCursor = true,
  className = '',
}) => {
  const prefersReduced = useReducedMotion();
  const [phraseIdx, setPhraseIdx] = useState(0);
  const [charIdx, setCharIdx] = useState(0);
  const [deleting, setDeleting] = useState(false);

  const safeList = text.length > 0 ? text : [''];
  const current = safeList[phraseIdx % safeList.length];

  useEffect(() => {
    if (prefersReduced || safeList.length === 0) return;

    let timer: number;
    if (!deleting && charIdx < current.length) {
      timer = window.setTimeout(() => setCharIdx((c) => c + 1), typingSpeed);
    } else if (!deleting && charIdx === current.length) {
      if (!loop && phraseIdx === safeList.length - 1) return;
      timer = window.setTimeout(() => setDeleting(true), pauseDuration);
    } else if (deleting && charIdx > 0) {
      timer = window.setTimeout(() => setCharIdx((c) => c - 1), deletingSpeed);
    } else {
      setDeleting(false);
      setPhraseIdx((i) => (i + 1) % safeList.length);
    }

    return () => window.clearTimeout(timer);
  }, [
    charIdx,
    current,
    deleting,
    deletingSpeed,
    loop,
    pauseDuration,
    phraseIdx,
    prefersReduced,
    safeList.length,
    typingSpeed,
  ]);

  if (prefersReduced) {
    return <span className={className}>{safeList[0]}</span>;
  }

  return (
    <span className={`inline-flex items-center ${className}`}>
      <span>{current.slice(0, charIdx)}</span>
      {showCursor && (
        <span
          aria-hidden="true"
          className="inline-block w-[1.5px] h-[1.05em] ml-1 bg-[#D5B36A] align-middle animate-pulse"
        />
      )}
    </span>
  );
};
