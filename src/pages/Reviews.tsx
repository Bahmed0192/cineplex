import React, { useEffect, useState } from 'react';
import { getCuratedReviews } from '@/api/curation';
import type { BackendReview } from '@/api/curation';
import { apiClient } from '@/api/apiClient';
import ReviewCard from '@/components/cards/ReviewCard';
import LoadingSkeleton from '@/components/states/LoadingSkeleton';
import PageHeader from '@/components/ui/PageHeader';
import GoldButton from '@/components/ui/GoldButton';

export const Reviews: React.FC = () => {
  const [reviews, setReviews] = useState<BackendReview[]>([]);
  const [communityReviews, setCommunityReviews] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [loadingCommunity, setLoadingCommunity] = useState(false);
  const [activeTab, setActiveTab] = useState<'critics' | 'community'>('critics');
  
  const [searchQuery, setSearchQuery] = useState('');
  const [sortBy, setSortBy] = useState('date-desc');
  const [visibleCount, setVisibleCount] = useState(6);

  // Fetch Certified Critic Reviews
  useEffect(() => {
    const fetchReviews = async () => {
      try {
        const data = await getCuratedReviews();
        setReviews(data);
      } catch (err) {
        console.error(err);
      } finally {
        setLoading(false);
      }
    };
    fetchReviews();
  }, []);

  // Fetch Community Reviews when switching tabs
  useEffect(() => {
    if (activeTab !== 'community') return;

    const fetchCommunityReviews = async () => {
      setLoadingCommunity(true);
      try {
        const res = await apiClient.get('/reviews/community/all');
        setCommunityReviews(res.data.reviews || []);
      } catch (err) {
        console.error('Failed to load community reviews:', err);
      } finally {
        setLoadingCommunity(false);
      }
    };

    fetchCommunityReviews();
  }, [activeTab]);

  // Filter and Sort for Certified Reviews
  const filteredReviews = reviews
    .filter(
      (rev) =>
        rev.movieTitle.toLowerCase().includes(searchQuery.toLowerCase()) ||
        rev.authorName.toLowerCase().includes(searchQuery.toLowerCase()) ||
        rev.content.toLowerCase().includes(searchQuery.toLowerCase())
    )
    .sort((a, b) => {
      if (sortBy === 'rating-desc') return b.rating - a.rating;
      if (sortBy === 'rating-asc') return a.rating - b.rating;
      if (sortBy === 'date-asc') return new Date(a.date).getTime() - new Date(b.date).getTime();
      return new Date(b.date).getTime() - new Date(a.date).getTime();
    });

  // Filter and Sort for Community Reviews
  const filteredCommunity = communityReviews
    .filter(
      (rev) =>
        (rev.title || '').toLowerCase().includes(searchQuery.toLowerCase()) ||
        (rev.body || '').toLowerCase().includes(searchQuery.toLowerCase()) ||
        (rev.userId?.name || '').toLowerCase().includes(searchQuery.toLowerCase())
    )
    .sort((a, b) => {
      if (sortBy === 'rating-desc') return b.rating - a.rating;
      if (sortBy === 'rating-asc') return a.rating - b.rating;
      if (sortBy === 'date-asc') return new Date(a.createdAt).getTime() - new Date(b.createdAt).getTime();
      return new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime();
    });

  const currentList = activeTab === 'critics' ? filteredReviews : filteredCommunity;
  const visibleReviews = currentList.slice(0, visibleCount);
  const hasMore = currentList.length > visibleCount;
  const isSparse = currentList.length < 3;

  if (loading) {
    return (
      <div className="max-w-container mx-auto px-5 md:px-16 py-12 space-y-12">
        <LoadingSkeleton type="grid" count={6} />
      </div>
    );
  }

  return (
    <div className="max-w-container mx-auto px-5 md:px-16 py-12 space-y-8 pb-32">
      <div className="flex flex-col md:flex-row justify-between items-start md:items-end gap-6 pb-6 border-b border-outline-variant/30">
        <PageHeader
          title="Critics & Reviews"
          subtitle="Explore analysis from our certified critics and the Cineplex community"
        />
        
        {/* Tab Selectors */}
        <div className="flex bg-surface-container-low border border-outline-variant/30 rounded-xl p-1 shrink-0">
          <button
            onClick={() => { setActiveTab('critics'); setVisibleCount(6); }}
            className={`px-4 py-2 rounded-lg text-xs font-bold tracking-widest uppercase transition ${
              activeTab === 'critics'
                ? 'bg-primary text-background'
                : 'text-on-surface-variant hover:text-on-surface'
            }`}
          >
            Certified Critics
          </button>
          <button
            onClick={() => { setActiveTab('community'); setVisibleCount(6); }}
            className={`px-4 py-2 rounded-lg text-xs font-bold tracking-widest uppercase transition ${
              activeTab === 'community'
                ? 'bg-primary text-background'
                : 'text-on-surface-variant hover:text-on-surface'
            }`}
          >
            Community
          </button>
        </div>
      </div>

      {/* Controls Bar */}
      <div className="flex flex-col sm:flex-row items-center gap-4 justify-between bg-surface-container-lowest border border-outline-variant/20 p-4 rounded-xl">
        <span className="text-xs text-on-surface-variant font-semibold uppercase tracking-widest">
          Showing {currentList.length} reviews
        </span>

        <div className="flex flex-col sm:flex-row items-center gap-4 w-full sm:w-auto">
          <div className="relative w-full sm:w-64">
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => { setSearchQuery(e.target.value); setVisibleCount(6); }}
              className="w-full bg-surface-container-low border border-outline-variant/40 rounded-full px-5 py-2 text-sm text-on-surface focus:border-primary/50 outline-none pr-10"
              placeholder="Search reviews..."
            />
            <span className="material-symbols-outlined absolute right-4 top-1/2 -translate-y-1/2 text-on-surface-variant text-sm">search</span>
          </div>
          
          <select
            value={sortBy}
            onChange={(e) => setSortBy(e.target.value)}
            className="w-full sm:w-auto bg-surface-container-low border border-outline-variant/40 rounded-full px-5 py-2 text-sm text-on-surface-variant focus:border-primary/50 outline-none cursor-pointer"
          >
            <option value="date-desc">SORT BY: NEWEST</option>
            <option value="date-asc">SORT BY: OLDEST</option>
            <option value="rating-desc">SORT BY: HIGHEST RATING</option>
            <option value="rating-asc">SORT BY: LOWEST RATING</option>
          </select>
        </div>
      </div>

      {loadingCommunity ? (
        <div className="space-y-6">
          <LoadingSkeleton type="grid" count={3} />
        </div>
      ) : visibleReviews.length > 0 ? (
        <div className="space-y-12">
          {/* Sparse-state grid centering */}
          <div className={`grid gap-6 ${
            isSparse 
              ? 'max-w-4xl mx-auto grid-cols-1 md:grid-cols-2 justify-center' 
              : 'grid-cols-1 md:grid-cols-2 lg:grid-cols-3'
          }`}>
            {activeTab === 'critics' ? (
              (visibleReviews as BackendReview[]).map((rev) => (
                <ReviewCard
                  key={rev._id}
                  id={rev._id}
                  authorName={rev.authorName}
                  authorRole={rev.authorRole}
                  avatarUrl={rev.avatarUrl}
                  rating={rev.rating}
                  date={rev.date}
                  content={rev.content}
                  title={rev.title}
                  movieId={rev.movieId}
                />
              ))
            ) : (
              visibleReviews.map((rev) => (
                <ReviewCard
                  key={rev._id}
                  id={rev._id}
                  authorName={rev.userId?.name || 'Anonymous User'}
                  authorRole="Community Reviewer"
                  avatarUrl={rev.userId?.avatarUrl || 'https://www.gstatic.com/labs-code/stitch/stitch-placeholder-300x300.svg'}
                  rating={rev.rating}
                  date={new Date(rev.createdAt).toLocaleDateString()}
                  content={rev.body}
                  title={rev.title}
                  movieId={rev.tmdbId}
                />
              ))
            )}

            {/* Subtle "more reviews coming" card placeholder for low reviews count */}
            {activeTab === 'critics' && filteredReviews.length < 5 && (
              <div className="rounded-xl border border-dashed border-outline-variant/30 p-8 flex flex-col items-center justify-center text-center bg-surface-container-lowest/50 min-h-[220px]">
                <span className="material-symbols-outlined text-3xl text-primary/45 mb-2">rate_review</span>
                <h4 className="font-display text-base text-on-surface-variant uppercase tracking-wider">Critiques Incoming</h4>
                <p className="text-on-surface-variant text-xs mt-2 max-w-xs leading-relaxed">
                  Certified Cineplex critics are continuously reviewing hot releases. More reports will populate shortly!
                </p>
              </div>
            )}
          </div>

          {/* Load More Trigger Button */}
          {hasMore && (
            <div className="flex justify-center pt-4">
              <GoldButton onClick={() => setVisibleCount((prev) => prev + 6)}>
                LOAD MORE REVIEWS
              </GoldButton>
            </div>
          )}
        </div>
      ) : (
        <div className="glass-card rounded-xl p-12 text-center text-on-surface-variant max-w-xl mx-auto border border-outline-variant/30">
          <span className="material-symbols-outlined text-4xl text-primary/40 mb-3">search_off</span>
          <h3 className="text-on-surface font-semibold mb-1">No Reviews Found</h3>
          <p className="text-sm">We couldn't find any reviews matching "{searchQuery}". Try a different filter.</p>
        </div>
      )}
    </div>
  );
};

export default Reviews;
