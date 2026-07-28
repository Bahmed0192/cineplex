import React, { useEffect, useState } from 'react';
import { useParams, Link } from 'react-router-dom';
import { apiClient } from '@/api/apiClient';
import { useAuthStore } from '@/store/authStore';
import { useUIStore } from '@/store/uiStore';
import LoadingSkeleton from '@/components/states/LoadingSkeleton';
import EmptyState from '@/components/states/EmptyState';
import GoldButton from '@/components/ui/GoldButton';

interface BlogComment {
  _id: string;
  body: string;
  authorId: {
    name: string;
    avatarUrl?: string;
  };
  flagged: boolean;
  createdAt: string;
}

interface DetailBlog {
  _id: string;
  title: string;
  body?: string;
  content?: string;
  coverImage?: string;
  imageUrl?: string;
  category: string;
  readTime: string;
  date?: string;
  createdAt?: string;
  author: {
    name: string;
    avatarUrl?: string;
  };
  views: number;
  likesCount: number;
  isLiked: boolean;
}

export const BlogDetail: React.FC = () => {
  const { id } = useParams<{ id: string }>();
  const { isAuthenticated } = useAuthStore();
  const showToast = useUIStore((state) => state.showToast);
  const [blog, setBlog] = useState<DetailBlog | null>(null);
  const [comments, setComments] = useState<BlogComment[]>([]);
  const [newCommentBody, setNewCommentBody] = useState('');
  const [loading, setLoading] = useState(true);

  // Interaction feedback states
  const [isLiking, setIsLiking] = useState(false);
  const [isPostingComment, setIsPostingComment] = useState(false);
  const [copied, setCopied] = useState(false);
  const [flaggedCommentIds, setFlaggedCommentIds] = useState<string[]>([]);

  const fetchBlogAndComments = async () => {
    if (!id) return;
    try {
      const [blogRes, commentsRes] = await Promise.all([
        apiClient.get(`/blogs/${id}`),
        apiClient.get(`/blogs/${id}/comments`)
      ]);
      setBlog(blogRes.data);
      setComments(commentsRes.data || []);
    } catch (err) {
      console.error(err);
      setBlog(null);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchBlogAndComments();
  }, [id]);

  const handleLikeToggle = async () => {
    if (!blog || !id) return;
    if (!isAuthenticated) {
      showToast('Please sign in to like articles.', 'warning');
      return;
    }

    setIsLiking(true);
    try {
      await apiClient.post(`/blogs/${id}/like`);
      // Update like count locally
      setBlog((prev) => {
        if (!prev) return null;
        return {
          ...prev,
          isLiked: !prev.isLiked,
          likesCount: prev.isLiked ? prev.likesCount - 1 : prev.likesCount + 1
        };
      });
    } catch (err) {
      console.error(err);
    } finally {
      setIsLiking(false);
    }
  };

  const handleShare = () => {
    navigator.clipboard.writeText(window.location.href);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const handleAddComment = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newCommentBody.trim() || !id) return;

    setIsPostingComment(true);
    try {
      const res = await apiClient.post(`/blogs/${id}/comments`, { body: newCommentBody });
      // Prepend comment
      setComments(prev => [res.data, ...prev]);
      setNewCommentBody('');
    } catch (err: any) {
      showToast(err.response?.data?.message || 'Failed to post comment.', 'error');
    } finally {
      setIsPostingComment(false);
    }
  };

  const handleFlagComment = async (commentId: string) => {
    try {
      await apiClient.post(`/blogs/comments/${commentId}/flag`);
      setFlaggedCommentIds(prev => [...prev, commentId]);
      showToast('Comment flagged for admin moderation.', 'success');
    } catch (err) {
      console.error(err);
      showToast('Failed to flag comment.', 'error');
    }
  };

  if (loading) {
    return (
      <div className="max-w-[800px] mx-auto px-5 py-12 space-y-12">
        <LoadingSkeleton type="text" />
      </div>
    );
  }

  if (!blog) {
    return (
      <div className="py-20">
        <EmptyState
          icon="article"
          title="Article Not Found"
          description="We couldn't find the editorial post you are looking for."
          actionLabel="Go to Editorial"
          onAction={() => window.location.href = '/blog'}
        />
      </div>
    );
  }

  const articleText = blog.body || blog.content || '';

  return (
    <div className="max-w-[800px] mx-auto px-5 py-12 space-y-8 pb-32">
      {/* Back to Blog */}
      <Link to="/blog" className="inline-flex items-center gap-2 text-primary hover:underline text-xs font-label-caps tracking-widest uppercase">
        <span className="material-symbols-outlined text-sm">arrow_back</span> Back to Editorial
      </Link>

      {/* Header info */}
      <div className="space-y-4">
        <span className="bg-primary/10 text-primary border border-primary/20 px-3 py-0.5 rounded text-[10px] tracking-wider uppercase font-semibold font-label-caps w-max block">
          {blog.category.toUpperCase()}
        </span>
        <h1 className="font-display text-display-md text-white uppercase tracking-wider leading-tight">
          {blog.title}
        </h1>
        
        {/* Author badge */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 py-3 border-y border-white/5">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-full overflow-hidden border border-white/10 shrink-0">
              <img className="w-full h-full object-cover" src={blog.author.avatarUrl || 'https://www.gstatic.com/labs-code/stitch/stitch-placeholder-300x300.svg'} alt="" />
            </div>
            <div>
              <span className="text-white text-sm font-semibold block">{blog.author.name}</span>
              <span className="text-xs text-on-surface-variant/60 block">
                {blog.date || new Date(blog.createdAt || '').toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' })} • {blog.readTime}
              </span>
            </div>
          </div>

          {/* Views, Likes and Share Buttons Row */}
          <div className="flex items-center gap-4 text-xs font-semibold uppercase tracking-wider font-label-caps shrink-0">
            <span className="text-on-surface-variant/70 flex items-center gap-1">
              <span className="material-symbols-outlined text-sm">visibility</span>
              {blog.views} Views
            </span>

            <button
              onClick={handleLikeToggle}
              disabled={isLiking}
              className={`flex items-center gap-1 transition-colors ${
                blog.isLiked ? 'text-primary' : 'text-on-surface-variant hover:text-white'
              }`}
            >
              <span className="material-symbols-outlined text-sm">
                {blog.isLiked ? 'favorite' : 'favorite_border'}
              </span>
              {blog.likesCount} Likes
            </button>

            <button
              onClick={handleShare}
              className="text-on-surface-variant hover:text-white flex items-center gap-1 transition-colors relative"
            >
              <span className="material-symbols-outlined text-sm">share</span>
              {copied ? 'Copied!' : 'Share'}
            </button>
          </div>
        </div>
      </div>

      {/* Hero Cover */}
      <div className="aspect-video w-full rounded-xl overflow-hidden border border-white/10 relative">
        <img className="w-full h-full object-cover" src={blog.coverImage || blog.imageUrl} alt={blog.title} />
      </div>

      {/* Article text */}
      <article className="prose prose-invert text-on-surface-variant text-base leading-relaxed space-y-6">
        <p className="whitespace-pre-line text-justify">
          {articleText}
        </p>
      </article>

      {/* Comments Section */}
      <div className="border-t border-white/10 pt-10 space-y-8">
        <h3 className="font-display text-heading-md text-white uppercase tracking-wider">
          Comments ({comments.length})
        </h3>

        {/* Comment Form */}
        {isAuthenticated ? (
          <form onSubmit={handleAddComment} className="glass-card rounded-xl p-5 border border-white/10 space-y-3">
            <textarea
              value={newCommentBody}
              onChange={(e) => setNewCommentBody(e.target.value)}
              disabled={isPostingComment}
              rows={3}
              className="w-full bg-surface-container-low border border-white/10 rounded-xl px-4 py-3 text-sm text-on-surface outline-none focus:border-primary/50 disabled:opacity-50 resize-none"
              placeholder="Join the discussion..."
              required
            />
            <div className="flex justify-end">
              <GoldButton type="submit" disabled={isPostingComment} className="py-2 px-5 text-xs">
                {isPostingComment ? 'Posting...' : 'POST COMMENT'}
              </GoldButton>
            </div>
          </form>
        ) : (
          <p className="text-xs text-on-surface-variant/70 italic text-center py-4 bg-white/2 rounded-xl border border-white/5 uppercase tracking-wider">
            Please <Link to="/login" className="text-primary hover:underline">sign in</Link> to share comments.
          </p>
        )}

        {/* Comments List */}
        {comments.length === 0 ? (
          <p className="text-xs text-on-surface-variant/50 text-center py-6">
            No comments yet. Start the conversation!
          </p>
        ) : (
          <div className="space-y-4">
            {comments.map((comment) => (
              <div 
                key={comment._id} 
                className="glass-card rounded-xl p-4 border border-white/5 flex gap-3 items-start"
              >
                <img
                  src={comment.authorId?.avatarUrl || 'https://www.gstatic.com/labs-code/stitch/stitch-placeholder-300x300.svg'}
                  alt=""
                  className="w-7 h-7 rounded-full object-cover border border-white/10 shrink-0"
                />
                <div className="space-y-1 flex-grow min-w-0">
                  <div className="flex justify-between items-center">
                    <div>
                      <span className="text-white text-xs font-semibold block">{comment.authorId?.name}</span>
                      <span className="text-[9px] text-on-surface-variant">
                        {new Date(comment.createdAt).toLocaleDateString()}
                      </span>
                    </div>
                    
                    {/* Flag trigger */}
                    {!comment.flagged && !flaggedCommentIds.includes(comment._id) ? (
                      <button
                        onClick={() => handleFlagComment(comment._id)}
                        className="text-[9px] text-on-surface-variant hover:text-red-400 font-bold uppercase tracking-widest font-label-caps flex items-center gap-0.5"
                        title="Report inappropriate comment"
                      >
                        <span className="material-symbols-outlined text-[10px]">flag</span>
                        Report
                      </button>
                    ) : (
                      <span className="text-[8px] text-red-400/80 font-bold uppercase tracking-widest border border-red-500/10 bg-red-500/5 px-1.5 py-0.5 rounded font-label-caps">
                        Flagged
                      </span>
                    )}
                  </div>
                  <p className="text-on-surface-variant text-xs md:text-sm leading-relaxed whitespace-pre-line">
                    {comment.body}
                  </p>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

    </div>
  );
};

export default BlogDetail;
