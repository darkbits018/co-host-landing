import React, { useRef } from 'react';

/**
 * Wraps a grid or panel so a subtle radial spotlight illuminates its 1px hairline borders
 * right under the user's cursor without triggering React re-renders.
 */
export default function SpotlightGrid({ children, className = '' }) {
  const ref = useRef(null);

  const handlePointerMove = (e) => {
    const el = ref.current;
    if (!el) return;
    const rect = el.getBoundingClientRect();
    el.style.setProperty('--mx', `${e.clientX - rect.left}px`);
    el.style.setProperty('--my', `${e.clientY - rect.top}px`);
  };

  const handlePointerLeave = () => {
    const el = ref.current;
    if (!el) return;
    el.style.setProperty('--mx', '-999px');
    el.style.setProperty('--my', '-999px');
  };

  return (
    <div
      ref={ref}
      onPointerMove={handlePointerMove}
      onPointerLeave={handlePointerLeave}
      className={`relative p-[1px] bg-white/[0.08] overflow-hidden ${className}`}
    >
      {/* Dynamic Cursor Border Spotlight Layer */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 transition-opacity duration-300"
        style={{
          background:
            'radial-gradient(460px circle at var(--mx, -999px) var(--my, -999px), rgba(242, 239, 233, 0.32), rgba(255, 59, 48, 0.14) 38%, transparent 72%)',
        }}
      />
      <div className="relative z-10">{children}</div>
    </div>
  );
}
