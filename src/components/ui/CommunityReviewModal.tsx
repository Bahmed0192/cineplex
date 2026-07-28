import React, { useState } from 'react';
import { apiClient } from '@/api/apiClient';
import GoldButton from '@/components/ui/GoldButton';
import GlassButton from '@/components/ui/GlassButton';

interface CommunityReviewModalProps {
  isOpen: boolean;
  onClose: () => void;
  tmdbId: string;
  mediaType: 'movie' | 'tv';
  title: string;
  onSuccess: () => void;
}

export const CommunityReviewModal: React.FC<CommunityReviewModalProps> = ({
  isOpen,
  onClose,
  tmdbId,
  mediaType,
  title,
  onSuccess,
}) => {
  const [rating, setRating] = useState<number>(8);
  const [reviewTitle, setReviewTitle] = useState('');
  const [body, setBody] = useState('');
  const [error, setError] = useState<string | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [isSuccess, setIsSuccess] = useState(false);

  if (!isOpen) return null;

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!reviewTitle.trim() || !body.trim()) {
      setError('Please fill in all fields.');
      return;
    }

    setIsSubmitting(true);
    setError(null);

    try {
      await apiClient.post('/reviews/community', {
        tmdbId,
        mediaType,
        rating,
        title: reviewTitle,
        body,
      });
      setIsSuccess(true);
      setTimeout(() => {
        setIsSuccess(false);
        setReviewTitle('');
        setBody('');
        onSuccess();
        onClose();
      }, 2000);
    } catch (err: any) {
      setError(err.response?.data?.message || 'Failed to submit review.');
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center px-4">
      {/* Overlay Backdrop */}
      <div 
        className="absolute inset-0 bg-black/80 backdrop-blur-sm"
        onClick={onClose}
      />

      {/* Modal Container */}
      <div className="glass-card rounded-xl p-6 md:p-8 border border-white/10 shadow-2xl relative w-full max-w-lg z-10 space-y-6">
        <div className="flex justify-between items-start">
          <div className="space-y-1">
            <span className="bg-primary/20 text-primary border border-primary/30 px-2 py-0.5 rounded text-[9px] tracking-widest font-bold font-label-caps uppercase">
              SUBMIT COMMUNITY REVIEW
            </span>
            <h3 className="font-display text-display-xs text-white uppercase leading-none mt-1">
              {title}
            </h3>
          </div>
          <button 
            onClick={onClose} 
            className="text-on-surface-variant hover:text-white transition-colors"
          >
            <span className="material-symbols-outlined">close</span>
          </button>
        </div>

        {isSuccess ? (
          <div className="py-8 text-center space-y-4">
            <div className="w-12 h-12 rounded-full bg-primary/20 border border-primary/30 flex items-center justify-center mx-auto">
              <span className="material-symbols-outlined text-primary text-2xl">check</span>
            </div>
            <div className="space-y-1">
              <h4 className="text-white font-semibold uppercase tracking-wider text-sm">Review Submitted!</h4>
              <p className="text-xs text-on-surface-variant max-w-xs mx-auto">
                Thank you for contributing. Your review will appear publicly after admin moderation.
              </p>
            </div>
          </div>
        ) : (
          <form onSubmit={handleSubmit} className="space-y-4">
            {error && (
              <div className="bg-red-500/10 border border-red-500/20 text-red-400 text-xs p-3 rounded-lg text-center font-medium">
                {error}
              </div>
            )}

            {/* Rating Selector (1-10) */}
            <div className="space-y-2">
              <label className="text-[10px] font-semibold text-on-surface-variant font-label-caps tracking-wider block uppercase">
                Your Rating: {rating}/10
              </label>
              <div className="flex flex-wrap gap-2">
                {[1, 2, 3, 4, 5, 6, 7, 8, 9, 10].map((num) => (
                  <button
                    key={num}
                    type="button"
                    onClick={() => setRating(num)}
                    className={`w-9 h-9 rounded-lg font-bold text-xs transition-all border ${
                      rating === num
                        ? 'bg-primary border-primary text-black'
                        : 'bg-surface-container-low border-white/10 text-on-surface-variant hover:border-primary/30 hover:text-white'
                    }`}
                  >
                    {num}
                  </button>
                ))}
              </div>
            </div>

            {/* Review Title */}
            <div className="space-y-1">
              <label className="text-[10px] font-semibold text-on-surface-variant font-label-caps tracking-wider block uppercase">
                Review Headline
              </label>
              <input
                type="text"
                value={reviewTitle}
                disabled={isSubmitting}
                onChange={(e) => setReviewTitle(e.target.value)}
                className="w-full bg-surface-container-low border border-white/10 rounded-xl px-4 py-3 text-sm text-on-surface outline-none focus:border-primary/50 disabled:opacity-50"
                placeholder="e.g. Masterclass in suspense and cinematography"
                required
              />
            </div>

            {/* Review Body */}
            <div className="space-y-1">
              <label className="text-[10px] font-semibold text-on-surface-variant font-label-caps tracking-wider block uppercase">
                Review Content
              </label>
              <textarea
                value={body}
                disabled={isSubmitting}
                onChange={(e) => setBody(e.target.value)}
                rows={4}
                className="w-full bg-surface-container-low border border-white/10 rounded-xl px-4 py-3 text-sm text-on-surface outline-none focus:border-primary/50 disabled:opacity-50 resize-none"
                placeholder="Write your constructive thoughts here..."
                required
              />
            </div>

            {/* Action Buttons */}
            <div className="flex justify-end gap-3 pt-2">
              <GlassButton type="button" onClick={onClose} disabled={isSubmitting}>
                Cancel
              </GlassButton>
              <GoldButton type="submit" disabled={isSubmitting}>
                {isSubmitting ? 'Submitting...' : 'Submit Review'}
              </GoldButton>
            </div>
          </form>
        )}
      </div>
    </div>
  );
};

export default CommunityReviewModal;
