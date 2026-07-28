import React from 'react';
import { useHorizontalScroll } from '@/hooks/useHorizontalScroll';

interface ScrollRowProps {
  children: React.ReactNode;
  className?: string;
  peekEnd?: React.ReactNode;
  showArrows?: boolean;
}

export const ScrollRow: React.FC<ScrollRowProps> = ({
  children,
  className = '',
  peekEnd,
  showArrows = true,
}) => {
  const { scrollRef, scrollLeft, scrollRight } = useHorizontalScroll();

  return (
    <div className="relative group/row">
      {showArrows && (
        <>
          <button
            onClick={scrollLeft}
            aria-label="Scroll left"
            className="absolute left-[-18px] top-[40%] -translate-y-1/2 z-10 bg-surface-container/90 hover:bg-primary hover:text-on-primary text-on-surface p-2 rounded-full border border-outline-variant/30 hover:border-primary transition-all duration-300 opacity-0 group-hover/row:opacity-100 hidden md:flex items-center justify-center cursor-pointer shadow-2xl active:scale-95"
          >
            <span className="material-symbols-outlined text-xl">chevron_left</span>
          </button>
          <button
            onClick={scrollRight}
            aria-label="Scroll right"
            className="absolute right-[-18px] top-[40%] -translate-y-1/2 z-10 bg-surface-container/90 hover:bg-primary hover:text-on-primary text-on-surface p-2 rounded-full border border-outline-variant/30 hover:border-primary transition-all duration-300 opacity-0 group-hover/row:opacity-100 hidden md:flex items-center justify-center cursor-pointer shadow-2xl active:scale-95"
          >
            <span className="material-symbols-outlined text-xl">chevron_right</span>
          </button>
        </>
      )}

      <div
        ref={scrollRef}
        className={`flex gap-3 sm:gap-6 overflow-x-auto no-scrollbar pb-4 ${className}`}
      >
        {children}
        {peekEnd}
      </div>
    </div>
  );
};

export default ScrollRow;
