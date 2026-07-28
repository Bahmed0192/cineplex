import React from 'react';

interface PaginationProps {
  page: number;
  totalPages: number;
  onPageChange: (page: number) => void;
}

export const Pagination: React.FC<PaginationProps> = ({ page, totalPages, onPageChange }) => {
  const cappedTotal = Math.min(totalPages, 500);

  return (
    <div className="flex justify-center items-center gap-4 pt-8">
      <button
        onClick={() => onPageChange(Math.max(1, page - 1))}
        disabled={page === 1}
        className="px-5 py-2 rounded-full border border-white/10 text-label-md uppercase tracking-wider text-on-surface-variant hover:border-primary/50 hover:text-primary disabled:opacity-30 transition"
      >
        ← Prev
      </button>
      <span className="text-label-md text-on-surface-variant uppercase tracking-wider">
        {page} / {cappedTotal}
      </span>
      <button
        onClick={() => onPageChange(Math.min(cappedTotal, page + 1))}
        disabled={page >= cappedTotal}
        className="px-5 py-2 rounded-full border border-white/10 text-label-md uppercase tracking-wider text-on-surface-variant hover:border-primary/50 hover:text-primary disabled:opacity-30 transition"
      >
        Next →
      </button>
    </div>
  );
};

export default Pagination;
