import React, { useEffect, useState } from 'react';
import { apiClient } from '@/api/apiClient';
import PageHeader from '@/components/ui/PageHeader';
import GoldButton from '@/components/ui/GoldButton';
import GlassButton from '@/components/ui/GlassButton';
import { useAuthStore } from '@/store/authStore';
import { useUIStore } from '@/store/uiStore';

interface PendingBlog {
  _id: string;
  title: string;
  body?: string;
  content?: string;
  coverImage?: string;
  imageUrl?: string;
  category: string;
  readTime: string;
  author: {
    _id: string;
    name: string;
    avatarUrl?: string;
  };
  createdAt: string;
}

interface PendingReview {
  _id: string;
  title: string;
  body: string;
  rating: number;
  mediaType: 'movie' | 'tv';
  tmdbId: string;
  author: {
    _id: string;
    name: string;
    avatarUrl?: string;
  };
  createdAt: string;
}

interface FlaggedComment {
  _id: string;
  body: string;
  postId: {
    _id: string;
    title: string;
  };
  authorId: {
    _id: string;
    name: string;
    avatarUrl?: string;
  };
  flagged: boolean;
  createdAt: string;
}

export const ModerationQueue: React.FC = () => {
  const { user } = useAuthStore();
  const showToast = useUIStore((state) => state.showToast);
  const isEditor = user?.role === 'editor';
  const [blogs, setBlogs] = useState<PendingBlog[]>([]);
  const [reviews, setReviews] = useState<PendingReview[]>([]);
  const [comments, setComments] = useState<FlaggedComment[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  // Tab State: 'blogs' | 'reviews' | 'comments'
  const [activeTab, setActiveTab] = useState<'blogs' | 'reviews' | 'comments'>('blogs');

  // Inline editing states for Blogs
  const [editingBlogId, setEditingBlogId] = useState<string | null>(null);
  const [editBlogTitle, setEditBlogTitle] = useState('');
  const [editBlogBody, setEditBlogBody] = useState('');

  // Inline editing states for Reviews
  const [editingReviewId, setEditingReviewId] = useState<string | null>(null);
  const [editReviewTitle, setEditReviewTitle] = useState('');
  const [editReviewBody, setEditReviewBody] = useState('');
  const [editReviewRating, setEditReviewRating] = useState(8);

  // Rejection reason input states
  const [rejectionTargetId, setRejectionTargetId] = useState<string | null>(null);
  const [rejectionReason, setRejectionReason] = useState('');

  // Action status (to disable actions while submitting)
  const [actionInProgress, setActionInProgress] = useState(false);

  const fetchData = async () => {
    setLoading(true);
    setError(null);
    try {
      const [blogsRes, reviewsRes, commentsRes] = await Promise.all([
        apiClient.get('/admin/moderation/blogs'),
        apiClient.get('/admin/moderation/reviews'),
        apiClient.get('/admin/moderation/comments'),
      ]);
      setBlogs(blogsRes.data.blogs || blogsRes.data || []);
      setReviews(reviewsRes.data.reviews || reviewsRes.data || []);
      setComments(commentsRes.data.comments || commentsRes.data || []);
    } catch (err) {
      setError('Failed to fetch moderation queue details.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchData();
  }, []);

  // Blogs action handlers
  const handleApproveBlog = async (id: string) => {
    setActionInProgress(true);
    setError(null);
    try {
      const payload: any = { action: 'approve' };
      if (editingBlogId === id) {
        payload.title = editBlogTitle;
        payload.body = editBlogBody;
      }
      await apiClient.patch(`/admin/moderation/blogs/${id}`, payload);
      setBlogs(prev => prev.filter(b => b._id !== id));
      setEditingBlogId(null);
    } catch (err: any) {
      setError(err.response?.data?.message || 'Failed to approve blog post.');
    } finally {
      setActionInProgress(false);
    }
  };

  const handleRejectBlog = async (id: string) => {
    if (!rejectionReason.trim()) {
      showToast('Please provide a reason for rejecting the post.', 'warning');
      return;
    }
    setActionInProgress(true);
    setError(null);
    try {
      await apiClient.patch(`/admin/moderation/blogs/${id}`, {
        action: 'reject',
        reason: rejectionReason,
      });
      setBlogs(prev => prev.filter(b => b._id !== id));
      setRejectionTargetId(null);
      setRejectionReason('');
    } catch (err: any) {
      setError(err.response?.data?.message || 'Failed to reject blog post.');
    } finally {
      setActionInProgress(false);
    }
  };

  // Reviews action handlers
  const handleApproveReview = async (id: string) => {
    setActionInProgress(true);
    setError(null);
    try {
      const payload: any = { action: 'approve' };
      if (editingReviewId === id) {
        payload.title = editReviewTitle;
        payload.body = editReviewBody;
        payload.rating = editReviewRating;
      }
      await apiClient.patch(`/admin/moderation/reviews/${id}`, payload);
      setReviews(prev => prev.filter(r => r._id !== id));
      setEditingReviewId(null);
    } catch (err: any) {
      setError(err.response?.data?.message || 'Failed to approve review.');
    } finally {
      setActionInProgress(false);
    }
  };

  const handleRejectReview = async (id: string) => {
    if (!rejectionReason.trim()) {
      showToast('Please provide a reason for rejecting the review.', 'warning');
      return;
    }
    setActionInProgress(true);
    setError(null);
    try {
      await apiClient.patch(`/admin/moderation/reviews/${id}`, {
        action: 'reject',
        reason: rejectionReason,
      });
      setReviews(prev => prev.filter(r => r._id !== id));
      setRejectionTargetId(null);
      setRejectionReason('');
    } catch (err: any) {
      setError(err.response?.data?.message || 'Failed to reject review.');
    } finally {
      setActionInProgress(false);
    }
  };

  // Comments action handlers
  const handleCommentAction = async (id: string, action: 'keep' | 'delete') => {
    setActionInProgress(true);
    setError(null);
    try {
      await apiClient.patch(`/admin/moderation/comments/${id}`, { action });
      setComments(prev => prev.filter(c => c._id !== id));
    } catch (err: any) {
      setError(err.response?.data?.message || 'Failed to moderate comment.');
    } finally {
      setActionInProgress(false);
    }
  };

  const startEditingBlog = (blog: PendingBlog) => {
    setEditingBlogId(blog._id);
    setEditBlogTitle(blog.title);
    setEditBlogBody(blog.body || blog.content || '');
  };

  const startEditingReview = (rev: PendingReview) => {
    setEditingReviewId(rev._id);
    setEditReviewTitle(rev.title);
    setEditReviewBody(rev.body);
    setEditReviewRating(rev.rating);
  };

  return (
    <div className="space-y-8 pb-32">
      <div className="flex flex-col md:flex-row justify-between items-start md:items-end gap-6 pb-6 border-b border-white/10">
        <PageHeader
          title="Moderation Queue"
          subtitle="Audit and edit user submitted content before it goes live on the platform"
        />
        
        {/* Simple Tab Selectors */}
        <div className="flex flex-wrap gap-2">
          {(['blogs', 'reviews', 'comments'] as const).map((tab) => (
            <button
              key={tab}
              onClick={() => { setActiveTab(tab); setError(null); }}
              className={`px-4 py-2 rounded-xl text-xs font-bold tracking-widest uppercase transition border ${
                activeTab === tab
                  ? 'bg-primary border-primary text-black'
                  : 'bg-surface-container-low border-white/10 text-on-surface-variant hover:text-white'
              }`}
            >
              {tab === 'comments' ? 'Flagged Comments' : `${tab} Queue`}
            </button>
          ))}
        </div>
      </div>

      {error && (
        <div className="bg-red-500/10 border border-red-500/20 text-red-400 text-xs p-3 rounded-lg text-center font-medium max-w-2xl mx-auto">
          {error}
        </div>
      )}

      {isEditor && (
        <div className="flex items-center gap-3 bg-amber-500/10 border border-amber-500/20 text-amber-400 p-4 rounded-xl text-sm font-semibold">
          <span className="material-symbols-outlined text-base shrink-0">visibility</span>
          <span>
            <strong>View Only Mode</strong> — As an Editor, you can review the moderation queue but cannot approve, reject, or delete submissions. Contact an Admin to resolve items.
          </span>
          <span className="ml-auto shrink-0 bg-amber-500/20 border border-amber-500/30 text-amber-300 text-[9px] uppercase font-bold tracking-widest px-2 py-1 rounded">
            Editor
          </span>
        </div>
      )}

      {loading ? (
        <div className="space-y-6">
          <div className="shimmer w-full h-32 rounded-xl animate-pulse" />
          <div className="shimmer w-full h-32 rounded-xl animate-pulse" />
        </div>
      ) : (
        <div className="space-y-6">
          
          {/* Blogs Queue */}
          {activeTab === 'blogs' && (
            <div className="space-y-6">
              <span className="text-xs text-on-surface-variant font-semibold uppercase tracking-widest block">
                Pending Blogs ({blogs.length})
              </span>

              {blogs.length === 0 ? (
                <div className="glass-card rounded-xl p-12 text-center text-on-surface-variant border border-white/10 max-w-md mx-auto">
                  All blogs audited! The queue is clean.
                </div>
              ) : (
                <div className="grid gap-6">
                  {blogs.map((blog) => (
                    <div key={blog._id} className="glass-card rounded-xl p-6 border border-white/10 space-y-4">
                      {/* Author Bar */}
                      <div className="flex justify-between items-center pb-3 border-b border-white/5">
                        <div className="flex items-center gap-3">
                          <img
                            src={blog.author.avatarUrl || 'https://www.gstatic.com/labs-code/stitch/stitch-placeholder-300x300.svg'}
                            alt=""
                            className="w-8 h-8 rounded-full object-cover border border-white/10"
                          />
                          <div>
                            <span className="text-white text-xs font-semibold block">{blog.author.name}</span>
                            <span className="text-[10px] text-on-surface-variant">Submitted {new Date(blog.createdAt).toLocaleDateString()}</span>
                          </div>
                        </div>
                        <span className="bg-primary/20 text-primary border border-primary/30 px-2.5 py-0.5 rounded text-[8px] tracking-widest font-bold uppercase font-label-caps">
                          {blog.category}
                        </span>
                      </div>

                      {editingBlogId === blog._id ? (
                        /* Edit Form */
                        <div className="space-y-4">
                          <div className="space-y-1">
                            <label className="text-[9px] font-semibold text-on-surface-variant uppercase tracking-wider block">Title</label>
                            <input
                              type="text"
                              value={editBlogTitle}
                              onChange={(e) => setEditBlogTitle(e.target.value)}
                              className="w-full bg-surface-container-low border border-white/10 rounded-xl px-4 py-2 text-sm text-white outline-none focus:border-primary/50"
                            />
                          </div>
                          <div className="space-y-1">
                            <label className="text-[9px] font-semibold text-on-surface-variant uppercase tracking-wider block">Body Content</label>
                            <textarea
                              value={editBlogBody}
                              onChange={(e) => setEditBlogBody(e.target.value)}
                              rows={6}
                              className="w-full bg-surface-container-low border border-white/10 rounded-xl px-4 py-2 text-xs text-white outline-none focus:border-primary/50 resize-none font-mono"
                            />
                          </div>
                          <div className="flex gap-2">
                            <GlassButton onClick={() => setEditingBlogId(null)} className="py-1 px-3 text-xs">
                              Cancel Edit
                            </GlassButton>
                          </div>
                        </div>
                      ) : (
                        /* Read Layout */
                        <div className="flex flex-col md:flex-row gap-4 items-start">
                          {blog.coverImage && (
                            <img
                              src={blog.coverImage}
                              alt=""
                              className="w-full md:w-32 aspect-video object-cover rounded-lg border border-white/5 shrink-0"
                            />
                          )}
                          <div className="space-y-2 flex-grow">
                            <h4 className="text-white font-semibold text-sm uppercase tracking-wide">{blog.title}</h4>
                            <p className="text-on-surface-variant text-xs line-clamp-3 leading-relaxed">
                              {blog.body || blog.content}
                            </p>
                          </div>
                        </div>
                      )}

                      {/* Moderation Controls */}
                      <div className="flex flex-wrap items-center gap-3 pt-3 border-t border-white/5">
                        {!isEditor && editingBlogId !== blog._id && (
                          <button
                            onClick={() => startEditingBlog(blog)}
                            className="bg-white/5 hover:bg-white/10 border border-white/10 text-on-surface-variant hover:text-white px-3 py-1.5 rounded-lg text-[10px] uppercase font-bold tracking-widest transition-colors flex items-center gap-1.5"
                          >
                            <span className="material-symbols-outlined text-xs">edit</span>
                            Edit Content
                          </button>
                        )}
                        
                        <div className="ml-auto flex items-center gap-2">
                          {!isEditor && (rejectionTargetId === blog._id ? (
                            <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-2 w-full sm:max-w-md">
                              <input
                                type="text"
                                value={rejectionReason}
                                onChange={(e) => setRejectionReason(e.target.value)}
                                className="bg-surface-container-low border border-red-500/30 rounded-xl px-3 py-1.5 text-xs text-white outline-none focus:border-red-500/50 w-full sm:w-auto flex-grow"
                                placeholder="Rejection reason..."
                              />
                              <div className="flex gap-2 justify-end shrink-0">
                                <button
                                  onClick={() => handleRejectBlog(blog._id)}
                                  disabled={actionInProgress}
                                  className="bg-red-500/20 hover:bg-red-500/30 border border-red-500/40 text-red-300 font-bold px-3 py-1.5 rounded-xl text-[10px] uppercase tracking-widest transition-colors"
                                >
                                  Confirm Reject
                                </button>
                                <button
                                  onClick={() => setRejectionTargetId(null)}
                                  className="text-on-surface-variant text-xs hover:text-white px-2"
                                >
                                  Cancel
                                </button>
                              </div>
                            </div>
                          ) : (
                            <>
                              <button
                                onClick={() => setRejectionTargetId(blog._id)}
                                className="bg-red-500/10 hover:bg-red-500/20 border border-red-500/20 text-red-400 font-bold px-4 py-1.5 rounded-xl text-[10px] uppercase tracking-widest transition-colors"
                              >
                                Reject
                              </button>
                              <GoldButton
                                onClick={() => handleApproveBlog(blog._id)}
                                disabled={actionInProgress}
                                className="py-1.5 px-4 text-[10px]"
                              >
                                {editingBlogId === blog._id ? 'Save & Approve' : 'Approve & Publish'}
                              </GoldButton>
                            </>
                          ))}
                          {isEditor && (
                            <span className="text-[9px] text-amber-400/70 font-semibold uppercase tracking-widest bg-amber-500/10 border border-amber-500/20 px-2 py-1 rounded">
                              View Only
                            </span>
                          )}
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          )}

          {/* Reviews Queue */}
          {activeTab === 'reviews' && (
            <div className="space-y-6">
              <span className="text-xs text-on-surface-variant font-semibold uppercase tracking-widest block">
                Pending Reviews ({reviews.length})
              </span>

              {reviews.length === 0 ? (
                <div className="glass-card rounded-xl p-12 text-center text-on-surface-variant border border-white/10 max-w-md mx-auto">
                  All reviews audited! The queue is clean.
                </div>
              ) : (
                <div className="grid gap-6">
                  {reviews.map((rev) => (
                    <div key={rev._id} className="glass-card rounded-xl p-6 border border-white/10 space-y-4">
                      {/* Author Bar */}
                      <div className="flex justify-between items-center pb-3 border-b border-white/5">
                        <div className="flex items-center gap-3">
                          <img
                            src={rev.author.avatarUrl || 'https://www.gstatic.com/labs-code/stitch/stitch-placeholder-300x300.svg'}
                            alt=""
                            className="w-8 h-8 rounded-full object-cover border border-white/10"
                          />
                          <div>
                            <span className="text-white text-xs font-semibold block">{rev.author.name}</span>
                            <span className="text-[10px] text-on-surface-variant">Submitted {new Date(rev.createdAt).toLocaleDateString()}</span>
                          </div>
                        </div>
                        <span className="bg-primary/20 text-primary border border-primary/30 px-2.5 py-0.5 rounded text-[8px] tracking-widest font-bold uppercase font-label-caps">
                          TMDB ID: {rev.tmdbId} ({rev.mediaType})
                        </span>
                      </div>

                      {editingReviewId === rev._id ? (
                        /* Edit Form */
                        <div className="space-y-4">
                          <div className="grid grid-cols-3 gap-4">
                            <div className="col-span-2 space-y-1">
                              <label className="text-[9px] font-semibold text-on-surface-variant uppercase tracking-wider block">Headline</label>
                              <input
                                type="text"
                                value={editReviewTitle}
                                onChange={(e) => setEditReviewTitle(e.target.value)}
                                className="w-full bg-surface-container-low border border-white/10 rounded-xl px-4 py-2 text-sm text-white outline-none focus:border-primary/50"
                              />
                            </div>
                            <div className="col-span-1 space-y-1">
                              <label className="text-[9px] font-semibold text-on-surface-variant uppercase tracking-wider block">Rating (1-10)</label>
                              <select
                                value={editReviewRating}
                                onChange={(e) => setEditReviewRating(Number(e.target.value))}
                                className="w-full bg-surface-container-low border border-white/10 rounded-xl px-4 py-2.5 text-xs text-white outline-none focus:border-primary/50 cursor-pointer"
                              >
                                {[1,2,3,4,5,6,7,8,9,10].map(n => (
                                  <option key={n} value={n}>{n}/10</option>
                                ))}
                              </select>
                            </div>
                          </div>
                          <div className="space-y-1">
                            <label className="text-[9px] font-semibold text-on-surface-variant uppercase tracking-wider block">Content Body</label>
                            <textarea
                              value={editReviewBody}
                              onChange={(e) => setEditReviewBody(e.target.value)}
                              rows={4}
                              className="w-full bg-surface-container-low border border-white/10 rounded-xl px-4 py-2 text-xs text-white outline-none focus:border-primary/50 resize-none"
                            />
                          </div>
                          <div className="flex gap-2">
                            <GlassButton onClick={() => setEditingReviewId(null)} className="py-1 px-3 text-xs">
                              Cancel Edit
                            </GlassButton>
                          </div>
                        </div>
                      ) : (
                        /* Read Layout */
                        <div className="space-y-2">
                          <div className="flex items-center gap-2">
                            <span className="text-primary font-bold text-xs">★ {rev.rating}/10</span>
                            <h4 className="text-white font-semibold text-sm uppercase tracking-wide">{rev.title}</h4>
                          </div>
                          <p className="text-on-surface-variant text-xs leading-relaxed">
                            {rev.body}
                          </p>
                        </div>
                      )}

                      {/* Moderation Controls */}
                      <div className="flex flex-wrap items-center gap-3 pt-3 border-t border-white/5">
                        {!isEditor && editingReviewId !== rev._id && (
                          <button
                            onClick={() => startEditingReview(rev)}
                            className="bg-white/5 hover:bg-white/10 border border-white/10 text-on-surface-variant hover:text-white px-3 py-1.5 rounded-lg text-[10px] uppercase font-bold tracking-widest transition-colors flex items-center gap-1.5"
                          >
                            <span className="material-symbols-outlined text-xs">edit</span>
                            Edit Content
                          </button>
                        )}
                        
                        <div className="ml-auto flex items-center gap-2">
                          {!isEditor && (rejectionTargetId === rev._id ? (
                            <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-2 w-full sm:max-w-md">
                              <input
                                type="text"
                                value={rejectionReason}
                                onChange={(e) => setRejectionReason(e.target.value)}
                                className="bg-surface-container-low border border-red-500/30 rounded-xl px-3 py-1.5 text-xs text-white outline-none focus:border-red-500/50 w-full sm:w-auto flex-grow"
                                placeholder="Rejection reason..."
                              />
                              <div className="flex gap-2 justify-end shrink-0">
                                <button
                                  onClick={() => handleRejectReview(rev._id)}
                                  disabled={actionInProgress}
                                  className="bg-red-500/20 hover:bg-red-500/30 border border-red-500/40 text-red-300 font-bold px-3 py-1.5 rounded-xl text-[10px] uppercase tracking-widest transition-colors"
                                >
                                  Confirm Reject
                                </button>
                                <button
                                  onClick={() => setRejectionTargetId(null)}
                                  className="text-on-surface-variant text-xs hover:text-white px-2"
                                >
                                  Cancel
                                </button>
                              </div>
                            </div>
                          ) : (
                            <>
                              <button
                                onClick={() => setRejectionTargetId(rev._id)}
                                className="bg-red-500/10 hover:bg-red-500/20 border border-red-500/20 text-red-400 font-bold px-4 py-1.5 rounded-xl text-[10px] uppercase tracking-widest transition-colors"
                              >
                                Reject
                              </button>
                              <GoldButton
                                onClick={() => handleApproveReview(rev._id)}
                                disabled={actionInProgress}
                                className="py-1.5 px-4 text-[10px]"
                              >
                                {editingReviewId === rev._id ? 'Save & Approve' : 'Approve & Publish'}
                              </GoldButton>
                            </>
                          ))}
                          {isEditor && (
                            <span className="text-[9px] text-amber-400/70 font-semibold uppercase tracking-widest bg-amber-500/10 border border-amber-500/20 px-2 py-1 rounded">
                              View Only
                            </span>
                          )}
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          )}

          {/* Flagged Comments Queue */}
          {activeTab === 'comments' && (
            <div className="space-y-6">
              <span className="text-xs text-on-surface-variant font-semibold uppercase tracking-widest block">
                Flagged Comments ({comments.length})
              </span>

              {comments.length === 0 ? (
                <div className="glass-card rounded-xl p-12 text-center text-on-surface-variant border border-white/10 max-w-md mx-auto">
                  All flagged comments audited! The queue is clean.
                </div>
              ) : (
                <div className="grid gap-4">
                  {comments.map((comment) => (
                    <div key={comment._id} className="glass-card rounded-xl p-4 border border-white/10 space-y-3 relative hover:border-white/20 transition-all flex justify-between items-start gap-4">
                      <div className="space-y-2 flex-grow min-w-0">
                        <div className="flex items-center gap-3">
                          <img
                            src={comment.authorId?.avatarUrl || 'https://www.gstatic.com/labs-code/stitch/stitch-placeholder-300x300.svg'}
                            alt=""
                            className="w-7 h-7 rounded-full object-cover border border-white/10"
                          />
                          <div>
                            <span className="text-white text-xs font-semibold block">{comment.authorId?.name}</span>
                            <span className="text-[10px] text-on-surface-variant">Posted {new Date(comment.createdAt).toLocaleDateString()}</span>
                          </div>
                        </div>

                        <p className="text-on-surface-variant text-xs italic bg-white/5 border border-white/10 p-3 rounded-lg">
                          "{comment.body}"
                        </p>

                        <div className="flex items-center gap-2 text-[10px] text-red-400 font-semibold uppercase tracking-wider">
                          <span className="material-symbols-outlined text-[12px] animate-pulse">flag</span>
                          Flagged by Community reviewers
                        </div>
                      </div>

                      <div className="flex flex-col gap-2 shrink-0 self-center">
                        {!isEditor ? (
                          <>
                            <button
                              onClick={() => handleCommentAction(comment._id, 'keep')}
                              disabled={actionInProgress}
                              className="bg-green-500/10 hover:bg-green-500/20 border border-green-500/20 text-green-400 font-bold px-4 py-2 rounded-xl text-[10px] uppercase tracking-widest transition-colors w-28 text-center"
                            >
                              Dismiss Flags
                            </button>
                            <button
                              onClick={() => handleCommentAction(comment._id, 'delete')}
                              disabled={actionInProgress}
                              className="bg-red-500/10 hover:bg-red-500/20 border border-red-500/20 text-red-400 font-bold px-4 py-2 rounded-xl text-[10px] uppercase tracking-widest transition-colors w-28 text-center"
                            >
                              Remove
                            </button>
                          </>
                        ) : (
                          <span className="text-[9px] text-amber-400/70 font-semibold uppercase tracking-widest bg-amber-500/10 border border-amber-500/20 px-2 py-1.5 rounded text-center">
                            View Only
                          </span>
                        )}
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          )}

        </div>
      )}
    </div>
  );
};

export default ModerationQueue;
