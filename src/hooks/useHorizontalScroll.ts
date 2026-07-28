import { useCallback, useRef } from 'react';

const DEFAULT_SCROLL_AMOUNT = 480;

export const useHorizontalScroll = (scrollAmount = DEFAULT_SCROLL_AMOUNT) => {
  const scrollRef = useRef<HTMLDivElement>(null);

  const scroll = useCallback(
    (direction: 'left' | 'right') => {
      scrollRef.current?.scrollBy({
        left: direction === 'left' ? -scrollAmount : scrollAmount,
        behavior: 'smooth',
      });
    },
    [scrollAmount]
  );

  return { scrollRef, scrollLeft: () => scroll('left'), scrollRight: () => scroll('right') };
};

export default useHorizontalScroll;
