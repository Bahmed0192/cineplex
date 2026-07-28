import React from 'react';
import type { MyReview } from '@/types/profile';
import GoldButton from '@/components/ui/GoldButton';
import GlassButton from '@/components/ui/GlassButton';

interface ReviewEditModalProps {
  editingReview: MyReview | null;
  editRating: number;
  editTitle: string;
  editBody: string;
  editReviewError: string | null;
  isSavingReview: boolean;
  onClose: () => void;
  onRatingChange: (rating: number) => void;
  onTitleChange: (title: string) => void;
  onBodyChange: (body: string) => void;
  onSubmit: (e: React.FormEvent) => void;
}

export const ReviewEditModal: React.FC<ReviewEditModalProps> = ({
  editingReview,
  editRating,
  editTitle,
  editBody,
  editReviewError,
  isSavingReview,
  onClose,
  onRatingChange,
  onTitleChange,
  onBodyChange,
  onSubmit,
}) => {
  if (!editingReview) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center px-4">
      <div className="absolute inset-0 bg-black/80 backdrop-blur-sm" onClick={onClose} />
      <div className="glass-card rounded-2xl p-6 sm:p-8 border border-outline-variant/30 shadow-2xl relative w-full max-w-lg z-10 space-y-6">
        <div className="flex justify-between items-start">
          <div className="space-y-1">
            <span className="bg-primary/20 text-primary border border-primary/30 px-2.5 py-0.5 rounded text-[9px] tracking-widest font-bold uppercase block w-max">
              EDIT COMMUNITY REVIEW
            </span>
            <h3 className="font-display text-heading-md text-on-surface uppercase mt-1">
              Update Review
            </h3>
          </div>
          <button onClick={onClose} className="text-on-surface-variant hover:text-on-surface">
            <span className="material-symbols-outlined">close</span>
          </button>
        </div>

        <form onSubmit={onSubmit} className="space-y-4">
          {editReviewError && (
            <div className="bg-red-500/10 border border-red-500/20 text-red-400 text-xs p-3 rounded-xl text-center">
              {editReviewError}
            </div>
          )}

          {/* Rating Selector */}
          <div className="space-y-2">
            <label className="text-[10px] font-semibold text-on-surface-variant tracking-wider block uppercase">
              Rating: {editRating}/10
            </label>
            <div className="flex flex-wrap gap-2">
              {[1, 2, 3, 4, 5, 6, 7, 8, 9, 10].map((num) => (
                <button
                  key={num}
                  type="button"
                  onClick={() => onRatingChange(num)}
                  className={`w-9 h-9 rounded-xl font-bold text-xs transition-all border ${
                    editRating === num
                      ? 'bg-primary border-primary text-on-primary'
                      : 'bg-surface-container-low border-outline-variant/40 text-on-surface-variant hover:border-primary/40'
                  }`}
                >
                  {num}
                </button>
              ))}
            </div>
          </div>

          {/* Review Title */}
          <div className="space-y-1">
            <label className="text-[10px] font-semibold text-on-surface-variant tracking-wider block uppercase">
              Review Headline
            </label>
            <input
              type="text"
              value={editTitle}
              disabled={isSavingReview}
              onChange={(e) => onTitleChange(e.target.value)}
              className="w-full bg-surface-container-low border border-outline-variant/40 rounded-xl px-4 py-3 text-xs text-on-surface outline-none focus:border-primary/50"
              required
            />
          </div>

          {/* Review Body */}
          <div className="space-y-1">
            <label className="text-[10px] font-semibold text-on-surface-variant tracking-wider block uppercase">
              Review Content
            </label>
            <textarea
              value={editBody}
              disabled={isSavingReview}
              onChange={(e) => onBodyChange(e.target.value)}
              rows={4}
              className="w-full bg-surface-container-low border border-outline-variant/40 rounded-xl px-4 py-3 text-xs text-on-surface outline-none focus:border-primary/50 resize-none"
              required
            />
          </div>

          {/* Action Buttons */}
          <div className="flex justify-end gap-3 pt-2">
            <GlassButton type="button" onClick={onClose} disabled={isSavingReview}>
              Cancel
            </GlassButton>
            <GoldButton type="submit" disabled={isSavingReview}>
              {isSavingReview ? 'Saving...' : 'Save Changes'}
            </GoldButton>
          </div>
        </form>
      </div>
    </div>
  );
};

export default ReviewEditModal;
