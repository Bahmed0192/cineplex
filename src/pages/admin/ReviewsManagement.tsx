import React, { useEffect, useState } from 'react';
import { apiClient } from '@/api/apiClient';
import PageHeader from '@/components/ui/PageHeader';
import LoadingSkeleton from '@/components/states/LoadingSkeleton';
import GoldButton from '@/components/ui/GoldButton';
import { useUIStore } from '@/store/uiStore';

interface Review {
  _id: string;
  movieTitle: string;
  movieId: string;
  authorName: string;
  authorRole: string;
  avatarUrl: string;
  rating: number;
  date: string;
  content: string;
  title?: string;
}

export const ReviewsManagement: React.FC = () => {
  const showToast = useUIStore((state) => state.showToast);
  const [reviews, setReviews] = useState<Review[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [editingReview, setEditingReview] = useState<Review | null>(null);

  // Form states
  const [movieTitle, setMovieTitle] = useState('');
  const [movieId, setMovieId] = useState('');
  const [authorName, setAuthorName] = useState('');
  const [authorRole, setAuthorRole] = useState('');
  const [avatarUrl, setAvatarUrl] = useState('');
  const [rating, setRating] = useState(8);
  const [date, setDate] = useState('');
  const [content, setContent] = useState('');
  const [title, setTitle] = useState('');

  const [formOpen, setFormOpen] = useState(false);

  const fetchReviews = async () => {
    try {
      const response = await apiClient.get('/reviews');
      setReviews(response.data);
    } catch (err: any) {
      setError('Failed to load curated reviews.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchReviews();
  }, []);

  const resetForm = () => {
    setMovieTitle('');
    setMovieId('');
    setAuthorName('');
    setAuthorRole('');
    setAvatarUrl('');
    setRating(8);
    setDate('');
    setContent('');
    setTitle('');
    setEditingReview(null);
    setFormOpen(false);
  };

  const handleEditClick = (review: Review) => {
    setEditingReview(review);
    setMovieTitle(review.movieTitle);
    setMovieId(review.movieId);
    setAuthorName(review.authorName);
    setAuthorRole(review.authorRole);
    setAvatarUrl(review.avatarUrl);
    setRating(review.rating);
    setDate(review.date);
    setContent(review.content);
    setTitle(review.title || '');
    setFormOpen(true);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const payload = {
      movieTitle,
      movieId,
      authorName,
      authorRole,
      avatarUrl: avatarUrl || 'https://www.gstatic.com/labs-code/stitch/stitch-placeholder-300x300.svg',
      rating,
      date: date || new Date().toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' }),
      content,
      title,
    };

    try {
      if (editingReview) {
        const response = await apiClient.put(`/reviews/${editingReview._id}`, payload);
        setReviews((prev) => prev.map((r) => (r._id === editingReview._id ? response.data : r)));
      } else {
        const response = await apiClient.post('/reviews', payload);
        setReviews((prev) => [response.data, ...prev]);
      }
      resetForm();
    } catch (err: any) {
      showToast(err.response?.data?.message || 'Error saving review.', 'error');
    }
  };

  const handleDelete = async (id: string) => {
    if (!window.confirm('Are you sure you want to delete this curated review?')) return;
    try {
      await apiClient.delete(`/reviews/${id}`);
      setReviews((prev) => prev.filter((r) => r._id !== id));
    } catch (err: any) {
      showToast('Failed to delete review.', 'error');
    }
  };

  if (loading) {
    return <LoadingSkeleton type="text" />;
  }

  return (
    <div className="space-y-8 pb-32">
      <div className="flex justify-between items-end">
        <PageHeader
          title="Curate Critic Reviews"
          subtitle="Add or edit movie critiques displayed on the community page"
        />
        {!formOpen && (
          <GoldButton icon="add" onClick={() => setFormOpen(true)}>
            Add Review
          </GoldButton>
        )}
      </div>

      {formOpen && (
        <form onSubmit={handleSubmit} className="glass-card rounded-xl p-8 border border-outline-variant/30 space-y-6">
          <h3 className="font-display text-heading-sm text-on-surface uppercase border-b border-outline-variant/20 pb-4">
            {editingReview ? 'Edit Curated Review' : 'Add New Curated Review'}
          </h3>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            <div className="space-y-2">
              <label className="text-xs font-semibold text-on-surface-variant font-label-caps uppercase">Movie Title</label>
              <input
                type="text"
                value={movieTitle}
                onChange={(e) => setMovieTitle(e.target.value)}
                className="w-full bg-surface-container-low border border-outline-variant/40 rounded-xl px-4 py-3 text-sm text-on-surface outline-none focus:border-primary/50"
                placeholder="e.g. Inception"
                required
              />
            </div>
            <div className="space-y-2">
              <label className="text-xs font-semibold text-on-surface-variant font-label-caps uppercase">TMDB Movie ID</label>
              <input
                type="text"
                value={movieId}
                onChange={(e) => setMovieId(e.target.value)}
                className="w-full bg-surface-container-low border border-outline-variant/40 rounded-xl px-4 py-3 text-sm text-on-surface outline-none focus:border-primary/50"
                placeholder="e.g. 27205"
                required
              />
            </div>
            <div className="space-y-2">
              <label className="text-xs font-semibold text-on-surface-variant font-label-caps uppercase">Rating (0-10)</label>
              <input
                type="number"
                step="0.1"
                min="0"
                max="10"
                value={rating}
                onChange={(e) => setRating(Number(e.target.value))}
                className="w-full bg-surface-container-low border border-outline-variant/40 rounded-xl px-4 py-3 text-sm text-on-surface outline-none focus:border-primary/50"
                required
              />
            </div>

            <div className="space-y-2">
              <label className="text-xs font-semibold text-on-surface-variant font-label-caps uppercase">Critic Name</label>
              <input
                type="text"
                value={authorName}
                onChange={(e) => setAuthorName(e.target.value)}
                className="w-full bg-surface-container-low border border-outline-variant/40 rounded-xl px-4 py-3 text-sm text-on-surface outline-none focus:border-primary/50"
                placeholder="Sarah Jenkins"
                required
              />
            </div>
            <div className="space-y-2">
              <label className="text-xs font-semibold text-on-surface-variant font-label-caps uppercase">Critic Role / Publisher</label>
              <input
                type="text"
                value={authorRole}
                onChange={(e) => setAuthorRole(e.target.value)}
                className="w-full bg-surface-container-low border border-outline-variant/40 rounded-xl px-4 py-3 text-sm text-on-surface outline-none focus:border-primary/50"
                placeholder="Senior Critic, Variety"
                required
              />
            </div>
            <div className="space-y-2">
              <label className="text-xs font-semibold text-on-surface-variant font-label-caps uppercase">Critic Avatar URL</label>
              <input
                type="text"
                value={avatarUrl}
                onChange={(e) => setAvatarUrl(e.target.value)}
                className="w-full bg-surface-container-low border border-outline-variant/40 rounded-xl px-4 py-3 text-sm text-on-surface outline-none focus:border-primary/50"
                placeholder="https://..."
              />
            </div>

            <div className="md:col-span-3 space-y-2">
              <label className="text-xs font-semibold text-on-surface-variant font-label-caps uppercase">Review Headline / Title</label>
              <input
                type="text"
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                className="w-full bg-surface-container-low border border-outline-variant/40 rounded-xl px-4 py-3 text-sm text-on-surface outline-none focus:border-primary/50"
                placeholder="A Masterclass in Visual Composition"
              />
            </div>

            <div className="md:col-span-3 space-y-2">
              <label className="text-xs font-semibold text-on-surface-variant font-label-caps uppercase">Review Critique Body</label>
              <textarea
                value={content}
                onChange={(e) => setContent(e.target.value)}
                rows={4}
                className="w-full bg-surface-container-low border border-white/10 rounded-xl px-4 py-3 text-sm text-on-surface outline-none focus:border-primary/50 resize-y"
                placeholder="Write critique here..."
                required
              />
            </div>
          </div>

          <div className="flex gap-4">
            <GoldButton type="submit">
              {editingReview ? 'Save Curation' : 'Add Curation'}
            </GoldButton>
            <button
              type="button"
              onClick={resetForm}
              className="px-6 py-2.5 bg-white/5 border border-white/10 hover:border-white/20 text-white rounded-xl text-sm font-semibold transition"
            >
              Cancel
            </button>
          </div>
        </form>
      )}

      {error && (
        <div className="bg-red-500/10 border border-red-500/20 text-red-400 p-4 rounded-xl">
          {error}
        </div>
      )}

      <div className="glass-card rounded-xl border border-white/10 overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse text-sm">
            <thead>
              <tr className="bg-white/5 border-b border-white/10 text-on-surface-variant font-semibold">
                <th className="p-4 uppercase tracking-wider text-xs">For Movie</th>
                <th className="p-4 uppercase tracking-wider text-xs">Critic</th>
                <th className="p-4 uppercase tracking-wider text-xs">Headline</th>
                <th className="p-4 uppercase tracking-wider text-xs">Rating</th>
                <th className="p-4 uppercase tracking-wider text-xs text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-white/5">
              {reviews.map((rev) => (
                <tr key={rev._id} className="hover:bg-white/2 transition">
                  <td className="p-4 text-white font-medium">{rev.movieTitle} (ID: {rev.movieId})</td>
                  <td className="p-4">
                    <div className="font-semibold text-white">{rev.authorName}</div>
                    <div className="text-xs text-on-surface-variant">{rev.authorRole}</div>
                  </td>
                  <td className="p-4 text-on-surface-variant truncate max-w-xs">{rev.title || 'N/A'}</td>
                  <td className="p-4 text-primary font-bold">{rev.rating.toFixed(1)}</td>
                  <td className="p-4 text-right space-x-2">
                    <button
                      onClick={() => handleEditClick(rev)}
                      className="px-3 py-1.5 rounded-lg border border-white/10 hover:border-primary/50 text-xs font-semibold uppercase tracking-wider hover:text-primary transition"
                    >
                      Edit
                    </button>
                    <button
                      onClick={() => handleDelete(rev._id)}
                      className="px-3 py-1.5 rounded-lg border border-red-500/20 hover:border-red-500/50 text-xs font-semibold uppercase tracking-wider text-red-400 transition"
                    >
                      Delete
                    </button>
                  </td>
                </tr>
              ))}
              {reviews.length === 0 && (
                <tr>
                  <td colSpan={5} className="p-8 text-center text-on-surface-variant">
                    No curated reviews found. Add one above!
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};

export default ReviewsManagement;
