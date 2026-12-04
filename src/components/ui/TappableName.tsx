import React, { useState } from 'react';

interface TappableNameProps {
  text: string;
  className?: string;
  children?: React.ReactNode;
}

/**
 * Displays single-line truncated text by default; tapping/clicking expands it
 * inline to show the full untruncated name on narrow screens.
 */
export function TappableName({ text, className = '', children }: TappableNameProps) {
  const [expanded, setExpanded] = useState(false);

  return (
    <button
      type="button"
      onClick={(e) => {
        e.stopPropagation();
        setExpanded((v) => !v);
      }}
      title={text}
      aria-expanded={expanded}
      className={`text-left max-w-full cursor-pointer focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-[var(--sys-accent)] rounded-[2px] ${
        expanded ? 'whitespace-normal break-words' : 'block truncate'
      } ${className}`}
    >
      {children ?? text}
    </button>
  );
}
