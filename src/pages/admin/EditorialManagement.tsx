import React, { useEffect, useState } from 'react';
import { apiClient } from '@/api/apiClient';
import { useAuthStore } from '@/store/authStore';
import PageHeader from '@/components/ui/PageHeader';
import LoadingSkeleton from '@/components/states/LoadingSkeleton';
import GoldButton from '@/components/ui/GoldButton';
import GlassButton from '@/components/ui/GlassButton';
import { searchMovies } from '@/api/movies';

interface DiscoverGallery {
  _id: string;
  title: string;
  badge: string;
  description: string;
  imageUrl: string;
  tmdbGenreId: string;
  order: number;
  status: 'draft' | 'published';
  lastEditedBy?: {
    name: string;
    email: string;
  };
  updatedAt: string;
}

interface CriticReview {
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
  status: 'draft' | 'published';
  lastEditedBy?: {
    name: string;
    email: string;
  };
  updatedAt: string;
}

const TMDB_GENRES = [
  { id: '28', name: 'Action' },
  { id: '12', name: 'Adventure' },
  { id: '16', name: 'Animation' },
  { id: '35', name: 'Comedy' },
  { id: '80', name: 'Crime' },
  { id: '99', name: 'Documentary' },
  { id: '18', name: 'Drama' },
  { id: '10751', name: 'Family' },
  { id: '14', name: 'Fantasy' },
  { id: '36', name: 'History' },
  { id: '27', name: 'Horror' },
  { id: '10402', name: 'Music' },
  { id: '9648', name: 'Mystery' },
  { id: '10749', name: 'Romance' },
  { id: '878', name: 'Sci-Fi / Science Fiction' },
  { id: '10770', name: 'TV Movie' },
  { id: '53', name: 'Thriller' },
  { id: '10752', name: 'War' },
  { id: '37', name: 'Western' }
];

export const EditorialManagement: React.FC = () => {
  const { user } = useAuthStore();
  const [activeTab, setActiveTab] = useState<'galleries' | 'reviews'>('galleries');
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');

  // Lists
  const [galleries, setGalleries] = useState<DiscoverGallery[]>([]);
  const [reviews, setReviews] = useState<CriticReview[]>([]);

  // Gallery Form State
  const [galleryFormOpen, setGalleryFormOpen] = useState(false);
  const [editingGallery, setEditingGallery] = useState<DiscoverGallery | null>(null);
  const [galleryTitle, setGalleryTitle] = useState('');
  const [galleryBadge, setGalleryBadge] = useState('');
  const [galleryDescription, setGalleryDescription] = useState('');
  const [galleryImageUrl, setGalleryImageUrl] = useState('');
  const [galleryGenreId, setGalleryGenreId] = useState('878');
  const [galleryStatus, setGalleryStatus] = useState<'draft' | 'published'>('published');

  // Review Form State
  const [reviewFormOpen, setReviewFormOpen] = useState(false);
  const [editingReview, setEditingReview] = useState<CriticReview | null>(null);
  const [movieTitle, setMovieTitle] = useState('');
  const [movieId, setMovieId] = useState('');
  const [authorName, setAuthorName] = useState(user?.name || '');
  const [authorRole, setAuthorRole] = useState('Senior Film Curator');
  const [avatarUrl, setAvatarUrl] = useState(user?.avatarUrl || '');
  const [rating, setRating] = useState(8);
  const [reviewTitle, setReviewTitle] = useState('');
  const [reviewContent, setReviewContent] = useState('');
  const [reviewStatus, setReviewStatus] = useState<'draft' | 'published'>('published');

  // TMDB Movie Picker Search State
  const [pickerQuery, setPickerQuery] = useState('');
  const [pickerResults, setPickerResults] = useState<any[]>([]);
  const [pickerLoading, setPickerLoading] = useState(false);

  const fetchGalleries = async () => {
    try {
      const res = await apiClient.get('/discover-galleries?all=true');
      setGalleries(res.data);
    } catch (err: any) {
      console.error(err);
      setError('Failed to load discover galleries.');
    }
  };

  const fetchReviews = async () => {
    try {
      const res = await apiClient.get('/reviews?all=true');
      setReviews(res.data);
    } catch (err: any) {
      console.error(err);
      setError('Failed to load critic reviews.');
    }
  };

  const loadData = async () => {
    setLoading(true);
    setError('');
    setSuccess('');
    await Promise.all([fetchGalleries(), fetchReviews()]);
    setLoading(false);
  };

  useEffect(() => {
    loadData();
  }, []);

  // --- DISCOVER GALLERIES ACTIONS ---
  const handleSaveGallery = async (e: React.FormEvent) => {
    e.preventDefault();
    setSuccess('');
    setError('');
    const payload = {
      title: galleryTitle,
      badge: galleryBadge || 'CINEMA',
      description: galleryDescription,
      imageUrl: galleryImageUrl || 'https://images.unsplash.com/photo-1489599849927-2ee91cede3ba?auto=format&fit=crop&w=800&h=450&q=80',
      tmdbGenreId: galleryGenreId,
      status: galleryStatus
    };

    try {
      if (editingGallery) {
        await apiClient.put(`/discover-galleries/${editingGallery._id}`, payload);
        setSuccess('Discover gallery updated successfully.');
      } else {
        await apiClient.post('/discover-galleries', payload);
        setSuccess('Discover gallery created successfully.');
      }
      setGalleryFormOpen(false);
      setEditingGallery(null);
      resetGalleryForm();
      fetchGalleries();
    } catch (err: any) {
      setError(err.response?.data?.message || 'Error saving gallery.');
    }
  };

  const handleEditGallery = (g: DiscoverGallery) => {
    setEditingGallery(g);
    setGalleryTitle(g.title);
    setGalleryBadge(g.badge);
    setGalleryDescription(g.description);
    setGalleryImageUrl(g.imageUrl);
    setGalleryGenreId(g.tmdbGenreId);
    setGalleryStatus(g.status);
    setGalleryFormOpen(true);
  };

  const handleDeleteGallery = async (id: string) => {
    if (!window.confirm('Are you sure you want to delete this gallery?')) return;
    setSuccess('');
    setError('');
    try {
      await apiClient.delete(`/discover-galleries/${id}`);
      setSuccess('Gallery deleted successfully.');
      fetchGalleries();
    } catch (err) {
      setError('Failed to delete gallery.');
    }
  };

  const handleReorder = async (index: number, direction: 'up' | 'down') => {
    if (direction === 'up' && index === 0) return;
    if (direction === 'down' && index === galleries.length - 1) return;

    const listCopy = [...galleries];
    const targetIndex = direction === 'up' ? index - 1 : index + 1;
    const temp = listCopy[index];
    listCopy[index] = listCopy[targetIndex];
    listCopy[targetIndex] = temp;

    // Map new orders
    const payload = listCopy.map((g, i) => ({
      id: g._id,
      order: i
    }));

    // Update local state first for instant visual feedback
    setGalleries(listCopy);

    try {
      await apiClient.patch('/discover-galleries/reorder', { galleries: payload });
    } catch (err) {
      setError('Failed to save gallery order reorder.');
      fetchGalleries(); // reload if failed
    }
  };

  const resetGalleryForm = () => {
    setGalleryTitle('');
    setGalleryBadge('');
    setGalleryDescription('');
    setGalleryImageUrl('');
    setGalleryGenreId('878');
    setGalleryStatus('published');
    setEditingGallery(null);
  };

  // --- CRITICS REVIEWS ACTIONS ---
  const handlePickerSearch = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!pickerQuery.trim()) return;
    setPickerLoading(true);
    try {
      const res = await searchMovies(pickerQuery);
      setPickerResults(res.results || []);
    } catch (err) {
      console.error(err);
    } finally {
      setPickerLoading(false);
    }
  };

  const handleSelectMovie = (movie: any) => {
    setMovieTitle(movie.title);
    setMovieId(String(movie.id));
    setPickerResults([]);
    setPickerQuery('');
  };

  const handleSaveReview = async (e: React.FormEvent) => {
    e.preventDefault();
    setSuccess('');
    setError('');
    if (!movieId) {
      setError('Please select a target movie using the search picker.');
      return;
    }

    const payload = {
      movieTitle,
      movieId,
      authorName,
      authorRole,
      avatarUrl: avatarUrl || user?.avatarUrl || 'https://www.gstatic.com/labs-code/stitch/stitch-placeholder-300x300.svg',
      rating,
      content: reviewContent,
      title: reviewTitle,
      status: reviewStatus
    };

    try {
      if (editingReview) {
        await apiClient.put(`/reviews/${editingReview._id}`, payload);
        setSuccess('Critic review updated successfully.');
      } else {
        await apiClient.post('/reviews', payload);
        setSuccess('Critic review created successfully.');
      }
      setReviewFormOpen(false);
      setEditingReview(null);
      resetReviewForm();
      fetchReviews();
    } catch (err: any) {
      setError(err.response?.data?.message || 'Error saving critic review.');
    }
  };

  const handleEditReview = (r: CriticReview) => {
    setEditingReview(r);
    setMovieTitle(r.movieTitle);
    setMovieId(r.movieId);
    setAuthorName(r.authorName);
    setAuthorRole(r.authorRole);
    setAvatarUrl(r.avatarUrl);
    setRating(r.rating);
    setReviewTitle(r.title || '');
    setReviewContent(r.content);
    setReviewStatus(r.status);
    setReviewFormOpen(true);
  };

  const handleDeleteReview = async (id: string) => {
    if (!window.confirm('Are you sure you want to delete this critic review?')) return;
    setSuccess('');
    setError('');
    try {
      await apiClient.delete(`/reviews/${id}`);
      setSuccess('Critic review deleted successfully.');
      fetchReviews();
    } catch (err) {
      setError('Failed to delete review.');
    }
  };

  const resetReviewForm = () => {
    setMovieTitle('');
    setMovieId('');
    setAuthorName(user?.name || '');
    setAuthorRole('Senior Film Curator');
    setAvatarUrl(user?.avatarUrl || '');
    setRating(8);
    setReviewTitle('');
    setReviewContent('');
    setReviewStatus('published');
    setEditingReview(null);
  };

  if (loading) {
    return (
      <div className="space-y-6">
        <LoadingSkeleton type="text" />
      </div>
    );
  }

  return (
    <div className="space-y-8 pb-32">
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-end gap-6 pb-6 border-b border-white/10">
        <PageHeader
          title="Editorial Curation Panel"
          subtitle="Manage Discover Galleries list and Certified Critic Reviews"
        />

        {/* Tab Selectors */}
        <div className="flex bg-surface-container-low border border-white/10 rounded-xl p-1 shrink-0">
          <button
            onClick={() => { setActiveTab('galleries'); setSuccess(''); setError(''); }}
            className={`px-4 py-2 rounded-lg text-xs font-bold tracking-widest uppercase transition ${
              activeTab === 'galleries'
                ? 'bg-primary text-black'
                : 'text-on-surface-variant hover:text-white'
            }`}
          >
            Discover Galleries
          </button>
          <button
            onClick={() => { setActiveTab('reviews'); setSuccess(''); setError(''); }}
            className={`px-4 py-2 rounded-lg text-xs font-bold tracking-widest uppercase transition ${
              activeTab === 'reviews'
                ? 'bg-primary text-black'
                : 'text-on-surface-variant hover:text-white'
            }`}
          >
            Critic Reviews
          </button>
        </div>
      </div>

      {success && (
        <div className="bg-green-500/10 border border-green-500/20 text-green-400 p-4 rounded-xl text-sm font-semibold">
          {success}
        </div>
      )}

      {error && (
        <div className="bg-red-500/10 border border-red-500/20 text-red-400 p-4 rounded-xl text-sm font-semibold">
          {error}
        </div>
      )}

      {/* --- DISCOVER GALLERIES TAB --- */}
      {activeTab === 'galleries' && (
        <div className="space-y-6">
          <div className="flex justify-between items-center">
            <span className="text-xs text-on-surface-variant font-semibold uppercase tracking-widest">
              Curate Discover collections ({galleries.length} total)
            </span>
            {!galleryFormOpen && (
              <GoldButton icon="add" onClick={() => { resetGalleryForm(); setGalleryFormOpen(true); }}>
                Add Gallery
              </GoldButton>
            )}
          </div>

          {galleryFormOpen && (
            <form onSubmit={handleSaveGallery} className="glass-card rounded-xl p-8 border border-white/10 space-y-6">
              <h3 className="font-display text-heading-sm text-white uppercase border-b border-white/5 pb-4">
                {editingGallery ? 'Edit Discover Gallery' : 'Add New Discover Gallery'}
              </h3>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div className="space-y-2">
                  <label className="text-xs font-semibold text-on-surface-variant font-label-caps uppercase">Gallery Title</label>
                  <input
                    type="text"
                    value={galleryTitle}
                    onChange={(e) => setGalleryTitle(e.target.value)}
                    className="w-full bg-surface-container-low border border-white/10 rounded-xl px-4 py-3 text-sm text-on-surface outline-none focus:border-primary/50"
                    placeholder="e.g. Science & Cosmos Chronicles"
                    required
                  />
                </div>

                <div className="space-y-2">
                  <label className="text-xs font-semibold text-on-surface-variant font-label-caps uppercase">Category Badge / Short Tag</label>
                  <input
                    type="text"
                    value={galleryBadge}
                    onChange={(e) => setGalleryBadge(e.target.value)}
                    className="w-full bg-surface-container-low border border-white/10 rounded-xl px-4 py-3 text-sm text-on-surface outline-none focus:border-primary/50"
                    placeholder="e.g. DOCUMENTARY or SCI-FI"
                    required
                  />
                </div>

                <div className="space-y-2">
                  <label className="text-xs font-semibold text-on-surface-variant font-label-caps uppercase">TMDB Logic (Target Genre ID)</label>
                  <select
                    value={galleryGenreId}
                    onChange={(e) => setGalleryGenreId(e.target.value)}
                    className="w-full bg-surface-container-low border border-white/10 rounded-xl px-4 py-3 text-sm text-on-surface outline-none focus:border-primary/50 cursor-pointer"
                  >
                    {TMDB_GENRES.map((g) => (
                      <option key={g.id} value={g.id}>{g.name} (ID: {g.id})</option>
                    ))}
                  </select>
                </div>

                <div className="space-y-2">
                  <label className="text-xs font-semibold text-on-surface-variant font-label-caps uppercase">Curation Status</label>
                  <select
                    value={galleryStatus}
                    onChange={(e) => setGalleryStatus(e.target.value as any)}
                    className="w-full bg-surface-container-low border border-white/10 rounded-xl px-4 py-3 text-sm text-on-surface outline-none focus:border-primary/50 cursor-pointer"
                  >
                    <option value="published">Published (Visible on site)</option>
                    <option value="draft">Draft (Editorial eyes only)</option>
                  </select>
                </div>

                <div className="md:col-span-2 space-y-2">
                  <label className="text-xs font-semibold text-on-surface-variant font-label-caps uppercase">Cover Background Image URL</label>
                  <input
                    type="text"
                    value={galleryImageUrl}
                    onChange={(e) => setGalleryImageUrl(e.target.value)}
                    className="w-full bg-surface-container-low border border-white/10 rounded-xl px-4 py-3 text-sm text-on-surface outline-none focus:border-primary/50"
                    placeholder="https://images.unsplash.com/photo-..."
                  />
                </div>

                <div className="md:col-span-2 space-y-2">
                  <label className="text-xs font-semibold text-on-surface-variant font-label-caps uppercase">Description / Caption</label>
                  <textarea
                    value={galleryDescription}
                    onChange={(e) => setGalleryDescription(e.target.value)}
                    rows={3}
                    className="w-full bg-surface-container-low border border-white/10 rounded-xl px-4 py-3 text-sm text-on-surface outline-none focus:border-primary/50 resize-y"
                    placeholder="Provide a short cinematic summary..."
                    required
                  />
                </div>
              </div>

              <div className="flex gap-4">
                <GoldButton type="submit">
                  {editingGallery ? 'Update Gallery' : 'Save Gallery'}
                </GoldButton>
                <GlassButton type="button" onClick={() => { setGalleryFormOpen(false); resetGalleryForm(); }}>
                  Cancel
                </GlassButton>
              </div>
            </form>
          )}

          <div className="glass-card rounded-xl border border-white/10 overflow-hidden">
            <div className="overflow-x-auto">
              <table className="w-full text-left border-collapse text-sm">
                <thead>
                  <tr className="bg-white/5 border-b border-white/10 text-on-surface-variant font-semibold">
                    <th className="p-4 uppercase tracking-wider text-xs w-16">Sort</th>
                    <th className="p-4 uppercase tracking-wider text-xs">Badge / Title</th>
                    <th className="p-4 uppercase tracking-wider text-xs">Genre Match</th>
                    <th className="p-4 uppercase tracking-wider text-xs">Status</th>
                    <th className="p-4 uppercase tracking-wider text-xs">Last Edited</th>
                    <th className="p-4 uppercase tracking-wider text-xs text-right">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-white/5">
                  {galleries.map((gal, idx) => (
                    <tr key={gal._id} className="hover:bg-white/2 transition">
                      <td className="p-4">
                        <div className="flex flex-col gap-1">
                          <button
                            type="button"
                            onClick={() => handleReorder(idx, 'up')}
                            disabled={idx === 0}
                            className="material-symbols-outlined text-xs hover:text-primary disabled:opacity-30 disabled:hover:text-inherit"
                          >
                            keyboard_arrow_up
                          </button>
                          <button
                            type="button"
                            onClick={() => handleReorder(idx, 'down')}
                            disabled={idx === galleries.length - 1}
                            className="material-symbols-outlined text-xs hover:text-primary disabled:opacity-30 disabled:hover:text-inherit"
                          >
                            keyboard_arrow_down
                          </button>
                        </div>
                      </td>
                      <td className="p-4">
                        <div className="flex items-center gap-3">
                          <img
                            src={gal.imageUrl}
                            alt=""
                            className="w-12 h-8 rounded object-cover border border-white/10"
                          />
                          <div>
                            <span className="bg-primary/20 text-primary border border-primary/20 px-2 py-0.5 rounded text-[8px] tracking-wider uppercase font-semibold block w-max">
                              {gal.badge}
                            </span>
                            <div className="text-white font-medium mt-1">{gal.title}</div>
                          </div>
                        </div>
                      </td>
                      <td className="p-4 text-on-surface-variant font-mono">
                        {TMDB_GENRES.find((g) => g.id === gal.tmdbGenreId)?.name || 'Genre'} (ID: {gal.tmdbGenreId})
                      </td>
                      <td className="p-4">
                        <span className={`px-2 py-0.5 rounded text-[9px] uppercase font-bold tracking-wider ${
                          gal.status === 'published' 
                            ? 'bg-green-500/20 text-green-400 border border-green-500/20' 
                            : 'bg-white/5 text-on-surface-variant border border-white/5'
                        }`}>
                          {gal.status}
                        </span>
                      </td>
                      <td className="p-4 text-xs text-on-surface-variant">
                        <div>{gal.lastEditedBy?.name || 'Editorial Staff'}</div>
                        <div>{new Date(gal.updatedAt).toLocaleDateString()}</div>
                      </td>
                      <td className="p-4 text-right space-x-2">
                        <button
                          onClick={() => handleEditGallery(gal)}
                          className="px-2.5 py-1.5 rounded-lg border border-white/10 hover:border-primary/50 text-xs font-semibold uppercase tracking-wider hover:text-primary transition"
                        >
                          Edit
                        </button>
                        <button
                          onClick={() => handleDeleteGallery(gal._id)}
                          className="px-2.5 py-1.5 rounded-lg border border-red-500/20 hover:border-red-500/50 text-xs font-semibold uppercase tracking-wider text-red-400 transition"
                        >
                          Delete
                        </button>
                      </td>
                    </tr>
                  ))}
                  {galleries.length === 0 && (
                    <tr>
                      <td colSpan={6} className="p-8 text-center text-on-surface-variant">
                        No custom discover galleries found. Add one above!
                      </td>
                    </tr>
                  )}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      )}

      {/* --- CRITICS REVIEWS TAB --- */}
      {activeTab === 'reviews' && (
        <div className="space-y-6">
          <div className="flex justify-between items-center">
            <span className="text-xs text-on-surface-variant font-semibold uppercase tracking-widest">
              Manage Certified Critic Reviews ({reviews.length} total)
            </span>
            {!reviewFormOpen && (
              <GoldButton icon="add" onClick={() => { resetReviewForm(); setReviewFormOpen(true); }}>
                Add Review
              </GoldButton>
            )}
          </div>

          {reviewFormOpen && (
            <form onSubmit={handleSaveReview} className="glass-card rounded-xl p-8 border border-white/10 space-y-6">
              <h3 className="font-display text-heading-sm text-white uppercase border-b border-white/5 pb-4">
                {editingReview ? 'Edit Critic Review' : 'Create New Critic Review'}
              </h3>

              {/* Movie Search Picker */}
              <div className="glass-card rounded-xl p-5 border border-white/5 space-y-4">
                <span className="text-[10px] font-bold text-primary uppercase tracking-widest block">1. Search TMDB Target Title</span>
                <div className="flex gap-3">
                  <input
                    type="text"
                    value={pickerQuery}
                    onChange={(e) => setPickerQuery(e.target.value)}
                    className="flex-grow bg-surface-container-low border border-white/10 rounded-xl px-4 py-2.5 text-sm text-on-surface outline-none focus:border-primary/50"
                    placeholder="Search movie title (e.g. Interstellar)..."
                  />
                  <GlassButton type="button" onClick={handlePickerSearch} disabled={pickerLoading}>
                    {pickerLoading ? 'Searching...' : 'Search'}
                  </GlassButton>
                </div>

                {pickerResults.length > 0 && (
                  <div className="bg-surface-container-low/80 border border-white/10 rounded-xl max-h-48 overflow-y-auto divide-y divide-white/5">
                    {pickerResults.map((m) => (
                      <div
                        key={m.id}
                        onClick={() => handleSelectMovie(m)}
                        className="p-3 hover:bg-white/5 cursor-pointer flex gap-3 items-center text-xs transition"
                      >
                        {m.poster_path && (
                          <img
                            src={`https://image.tmdb.org/t/p/w92${m.poster_path}`}
                            alt=""
                            className="w-6 h-9 rounded object-cover"
                          />
                        )}
                        <div>
                          <div className="font-bold text-white">{m.title}</div>
                          <div className="text-on-surface-variant font-medium mt-0.5">{m.release_date?.slice(0, 4) || 'N/A'}</div>
                        </div>
                      </div>
                    ))}
                  </div>
                )}

                {(movieTitle || movieId) && (
                  <div className="flex items-center gap-4 bg-primary/10 border border-primary/20 p-3 rounded-lg text-xs">
                    <span className="material-symbols-outlined text-primary text-base">check_circle</span>
                    <div>
                      <span className="text-on-surface-variant">Selected Title:</span>{' '}
                      <strong className="text-white">{movieTitle}</strong> (TMDB ID: <strong className="text-primary font-mono">{movieId}</strong>)
                    </div>
                  </div>
                )}
              </div>

              {/* Review Details fields */}
              <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                <div className="space-y-2">
                  <label className="text-xs font-semibold text-on-surface-variant font-label-caps uppercase">Critic Name (Byline)</label>
                  <input
                    type="text"
                    value={authorName}
                    onChange={(e) => setAuthorName(e.target.value)}
                    className="w-full bg-surface-container-low border border-white/10 rounded-xl px-4 py-3 text-sm text-on-surface outline-none focus:border-primary/50"
                    placeholder="Your Display Name"
                    required
                  />
                </div>

                <div className="space-y-2">
                  <label className="text-xs font-semibold text-on-surface-variant font-label-caps uppercase">Critic Title / Credentials</label>
                  <input
                    type="text"
                    value={authorRole}
                    onChange={(e) => setAuthorRole(e.target.value)}
                    className="w-full bg-surface-container-low border border-white/10 rounded-xl px-4 py-3 text-sm text-on-surface outline-none focus:border-primary/50"
                    placeholder="e.g. Senior Critic, GridTech"
                    required
                  />
                </div>

                <div className="space-y-2">
                  <label className="text-xs font-semibold text-on-surface-variant font-label-caps uppercase">Rating score (0-10)</label>
                  <input
                    type="number"
                    step="0.1"
                    min="0"
                    max="10"
                    value={rating}
                    onChange={(e) => setRating(Number(e.target.value))}
                    className="w-full bg-surface-container-low border border-white/10 rounded-xl px-4 py-3 text-sm text-on-surface outline-none focus:border-primary/50"
                    required
                  />
                </div>

                <div className="space-y-2">
                  <label className="text-xs font-semibold text-on-surface-variant font-label-caps uppercase">Publish Status</label>
                  <select
                    value={reviewStatus}
                    onChange={(e) => setReviewStatus(e.target.value as any)}
                    className="w-full bg-surface-container-low border border-white/10 rounded-xl px-4 py-3 text-sm text-on-surface outline-none focus:border-primary/50 cursor-pointer"
                  >
                    <option value="published">Published</option>
                    <option value="draft">Draft (Saves as draft)</option>
                  </select>
                </div>

                <div className="md:col-span-2 space-y-2">
                  <label className="text-xs font-semibold text-on-surface-variant font-label-caps uppercase">Avatar URL (Optional)</label>
                  <input
                    type="text"
                    value={avatarUrl}
                    onChange={(e) => setAvatarUrl(e.target.value)}
                    className="w-full bg-surface-container-low border border-white/10 rounded-xl px-4 py-3 text-sm text-on-surface outline-none focus:border-primary/50"
                    placeholder="Defaults to your profile picture"
                  />
                </div>

                <div className="md:col-span-3 space-y-2">
                  <label className="text-xs font-semibold text-on-surface-variant font-label-caps uppercase">Review Headline / Summary</label>
                  <input
                    type="text"
                    value={reviewTitle}
                    onChange={(e) => setReviewTitle(e.target.value)}
                    className="w-full bg-surface-container-low border border-white/10 rounded-xl px-4 py-3 text-sm text-on-surface outline-none focus:border-primary/50"
                    placeholder="A visual masterpiece that redefines sci-fi noir..."
                    required
                  />
                </div>

                <div className="md:col-span-3 space-y-2">
                  <label className="text-xs font-semibold text-on-surface-variant font-label-caps uppercase">Review Critique Content</label>
                  <textarea
                    value={reviewContent}
                    onChange={(e) => setReviewContent(e.target.value)}
                    rows={5}
                    className="w-full bg-surface-container-low border border-white/10 rounded-xl px-4 py-3 text-sm text-on-surface outline-none focus:border-primary/50 resize-y"
                    placeholder="Write detailed film critique..."
                    required
                  />
                </div>
              </div>

              <div className="flex gap-4">
                <GoldButton type="submit">
                  {editingReview ? 'Save Updates' : 'Publish Review'}
                </GoldButton>
                <GlassButton type="button" onClick={() => { setReviewFormOpen(false); resetReviewForm(); }}>
                  Cancel
                </GlassButton>
              </div>
            </form>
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
                    <th className="p-4 uppercase tracking-wider text-xs">Status</th>
                    <th className="p-4 uppercase tracking-wider text-xs text-right">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-white/5">
                  {reviews.map((rev) => (
                    <tr key={rev._id} className="hover:bg-white/2 transition">
                      <td className="p-4">
                        <div className="font-semibold text-white">{rev.movieTitle}</div>
                        <div className="text-xs font-mono text-primary mt-0.5">ID: {rev.movieId}</div>
                      </td>
                      <td className="p-4">
                        <div className="flex items-center gap-3">
                          <img
                            src={rev.avatarUrl}
                            alt=""
                            className="w-8 h-8 rounded-full object-cover border border-white/15"
                          />
                          <div>
                            <div className="font-semibold text-white text-xs">{rev.authorName}</div>
                            <div className="text-[10px] text-on-surface-variant font-medium mt-0.5">{rev.authorRole}</div>
                          </div>
                        </div>
                      </td>
                      <td className="p-4 text-on-surface-variant truncate max-w-xs">{rev.title || 'N/A'}</td>
                      <td className="p-4 text-primary font-bold">{rev.rating.toFixed(1)}</td>
                      <td className="p-4">
                        <span className={`px-2 py-0.5 rounded text-[9px] uppercase font-bold tracking-wider ${
                          rev.status === 'published' 
                            ? 'bg-green-500/20 text-green-400 border border-green-500/20' 
                            : 'bg-white/5 text-on-surface-variant border border-white/5'
                        }`}>
                          {rev.status}
                        </span>
                      </td>
                      <td className="p-4 text-right space-x-2">
                        <button
                          onClick={() => handleEditReview(rev)}
                          className="px-2.5 py-1.5 rounded-lg border border-white/10 hover:border-primary/50 text-xs font-semibold uppercase tracking-wider hover:text-primary transition"
                        >
                          Edit
                        </button>
                        <button
                          onClick={() => handleDeleteReview(rev._id)}
                          className="px-2.5 py-1.5 rounded-lg border border-red-500/20 hover:border-red-500/50 text-xs font-semibold uppercase tracking-wider text-red-400 transition"
                        >
                          Delete
                        </button>
                      </td>
                    </tr>
                  ))}
                  {reviews.length === 0 && (
                    <tr>
                      <td colSpan={6} className="p-8 text-center text-on-surface-variant">
                        No critic reviews found. Add one above!
                      </td>
                    </tr>
                  )}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default EditorialManagement;
