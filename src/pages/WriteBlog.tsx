import React, { useState, useEffect, useRef } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { apiClient } from '@/api/apiClient';
import PageHeader from '@/components/ui/PageHeader';
import GoldButton from '@/components/ui/GoldButton';
import GlassButton from '@/components/ui/GlassButton';

export const WriteBlog: React.FC = () => {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();

  const [title, setTitle] = useState('');
  const [category, setCategory] = useState('EDITORIAL');
  const [readTime, setReadTime] = useState('5 min read');
  const [coverImage, setCoverImage] = useState('');
  const [body, setBody] = useState('');
  
  const [uploading, setUploading] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [loadingPost, setLoadingPost] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [status, setStatus] = useState<string | null>(null);
  const [rejectionReason, setRejectionReason] = useState<string | null>(null);

  const fileInputRef = useRef<HTMLInputElement>(null);

  // If ID exists, we are in Edit mode
  useEffect(() => {
    if (!id) return;

    const fetchPost = async () => {
      setLoadingPost(true);
      setError(null);
      try {
        const res = await apiClient.get(`/blogs/${id}`);
        const post = res.data;
        
        setTitle(post.title);
        setCategory(post.category);
        setReadTime(post.readTime);
        setCoverImage(post.coverImage || post.imageUrl);
        setBody(post.body || post.content);
        setStatus(post.status);
        setRejectionReason(post.rejectionReason);
      } catch (err: any) {
        setError('Failed to load blog post details.');
      } finally {
        setLoadingPost(false);
      }
    };

    fetchPost();
  }, [id]);

  const handleFileUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    setUploading(true);
    setError(null);

    const formData = new FormData();
    formData.append('image', file);

    try {
      const res = await apiClient.post('/upload', formData, {
        headers: { 'Content-Type': undefined }
      });
      setCoverImage(res.data.url);
    } catch (err: any) {
      setError(err.response?.data?.message || 'Failed to upload image to Cloudinary.');
    } finally {
      setUploading(false);
    }
  };

  const handleSubmit = async (submitStatus: 'pending_review' | 'draft') => {
    if (!title.trim() || !body.trim() || !coverImage.trim()) {
      setError('Please fill in all fields (Title, Cover Image, and Content).');
      return;
    }

    setSubmitting(true);
    setError(null);

    const payload = {
      title,
      category,
      readTime,
      coverImage,
      body,
      status: submitStatus
    };

    try {
      if (id) {
        await apiClient.patch(`/blogs/${id}`, payload);
      } else {
        await apiClient.post('/blogs', payload);
      }
      navigate('/profile');
    } catch (err: any) {
      setError(err.response?.data?.message || 'Failed to save blog post.');
    } finally {
      setSubmitting(false);
    }
  };

  if (loadingPost) {
    return (
      <div className="max-w-container mx-auto px-5 md:px-16 py-12 space-y-12">
        <div className="shimmer w-48 h-8 rounded-xl" />
        <div className="shimmer w-full h-96 rounded-xl animate-pulse" />
      </div>
    );
  }

  return (
    <div className="max-w-container mx-auto px-5 md:px-16 py-12 space-y-8 pb-32">
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-end gap-4 pb-6 border-b border-white/10">
        <PageHeader
          title={id ? 'Edit Blog Post' : 'Create Blog Post'}
          subtitle="Share your cinematic analysis and reviews with the Cineplex community"
        />

        {status && (
          <div className="flex items-center gap-2">
            <span className="text-[10px] text-on-surface-variant font-semibold uppercase tracking-wider">
              Current Status:
            </span>
            <span className={`text-[9px] font-bold px-2.5 py-0.5 rounded tracking-widest uppercase border ${
              status === 'published'
                ? 'bg-green-500/20 text-green-400 border-green-500/30'
                : status === 'rejected'
                ? 'bg-red-500/20 text-red-400 border-red-500/30'
                : status === 'pending_review'
                ? 'bg-amber-500/20 text-amber-400 border-amber-500/30'
                : 'bg-white/10 text-white border-white/20'
            }`}>
              {status === 'pending_review' ? 'Pending Review' : status}
            </span>
          </div>
        )}
      </div>

      {rejectionReason && (
        <div className="bg-red-500/10 border border-red-500/20 text-red-400 text-xs p-4 rounded-xl space-y-1 max-w-2xl">
          <span className="font-bold uppercase tracking-wider text-[10px] block">Rejection Note from Admin:</span>
          <p className="font-medium">{rejectionReason}</p>
        </div>
      )}

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8 items-start">
        {/* Left Column - Main Form */}
        <div className="lg:col-span-2 glass-card rounded-xl p-6 md:p-8 border border-white/10 space-y-6">
          {error && (
            <div className="bg-red-500/10 border border-red-500/20 text-red-400 text-xs p-3 rounded-lg text-center font-medium">
              {error}
            </div>
          )}

          {/* Title */}
          <div className="space-y-1">
            <label className="text-[10px] font-semibold text-on-surface-variant font-label-caps tracking-wider block uppercase">
              Blog Title
            </label>
            <input
              type="text"
              value={title}
              disabled={submitting}
              onChange={(e) => setTitle(e.target.value)}
              className="w-full bg-surface-container-low border border-white/10 rounded-xl px-4 py-3 text-sm text-on-surface outline-none focus:border-primary/50 disabled:opacity-50"
              placeholder="e.g. The Quiet Brilliance of Roger Deakins"
              required
            />
          </div>

          {/* Body Content */}
          <div className="space-y-1">
            <label className="text-[10px] font-semibold text-on-surface-variant font-label-caps tracking-wider block uppercase">
              Content Body
            </label>
            <textarea
              value={body}
              disabled={submitting}
              onChange={(e) => setBody(e.target.value)}
              rows={15}
              className="w-full bg-surface-container-low border border-white/10 rounded-xl px-4 py-3 text-sm text-on-surface outline-none focus:border-primary/50 disabled:opacity-50 resize-none font-mono"
              placeholder="Write your article analysis here in plain text..."
              required
            />
          </div>
        </div>

        {/* Right Column - Sidebar Parameters & Media */}
        <div className="glass-card rounded-xl p-6 border border-white/10 space-y-6">
          <h3 className="font-display text-heading-sm text-primary tracking-widest uppercase">Post Parameters</h3>

          {/* Category */}
          <div className="space-y-1">
            <label className="text-[10px] font-semibold text-on-surface-variant font-label-caps tracking-wider block uppercase">
              Category
            </label>
            <select
              value={category}
              disabled={submitting}
              onChange={(e) => setCategory(e.target.value)}
              className="w-full bg-surface-container-low border border-white/10 rounded-xl px-4 py-3 text-sm text-on-surface outline-none focus:border-primary/50 disabled:opacity-50 cursor-pointer"
            >
              <option value="EDITORIAL">EDITORIAL</option>
              <option value="CINEMATOGRAPHY">CINEMATOGRAPHY</option>
              <option value="PRODUCTION">PRODUCTION</option>
              <option value="FESTIVALS">FESTIVALS</option>
              <option value="INTERVIEW">INTERVIEW</option>
            </select>
          </div>

          {/* Read Time */}
          <div className="space-y-1">
            <label className="text-[10px] font-semibold text-on-surface-variant font-label-caps tracking-wider block uppercase">
              Estimated Read Time
            </label>
            <input
              type="text"
              value={readTime}
              disabled={submitting}
              onChange={(e) => setReadTime(e.target.value)}
              className="w-full bg-surface-container-low border border-white/10 rounded-xl px-4 py-3 text-sm text-on-surface outline-none focus:border-primary/50 disabled:opacity-50"
              placeholder="e.g. 5 min read"
              required
            />
          </div>

          {/* Cover Image URL & Upload */}
          <div className="space-y-2">
            <label className="text-[10px] font-semibold text-on-surface-variant font-label-caps tracking-wider block uppercase">
              Cover Image
            </label>
            <div className="flex gap-2">
              <input
                type="text"
                value={coverImage}
                disabled={submitting}
                onChange={(e) => setCoverImage(e.target.value)}
                className="w-full bg-surface-container-low border border-white/10 rounded-xl px-4 py-3 text-xs text-on-surface outline-none focus:border-primary/50 disabled:opacity-50"
                placeholder="https://images.unsplash.com/..."
                required
              />
              <button
                type="button"
                onClick={() => fileInputRef.current?.click()}
                disabled={uploading || submitting}
                className="bg-white/10 hover:bg-white/20 border border-white/15 px-3 rounded-xl flex items-center justify-center text-on-surface-variant hover:text-white transition-colors disabled:opacity-50"
                title="Upload image file"
              >
                <span className="material-symbols-outlined text-sm">upload_file</span>
              </button>
              <input
                ref={fileInputRef}
                type="file"
                accept="image/*"
                onChange={handleFileUpload}
                className="hidden"
              />
            </div>
            
            {uploading && (
              <div className="text-[10px] text-primary animate-pulse font-semibold uppercase tracking-wider">
                Uploading to Cloudinary...
              </div>
            )}

            {coverImage && (
              <div className="rounded-xl overflow-hidden aspect-video border border-white/5 shadow-inner mt-2">
                <img
                  src={coverImage}
                  alt="Cover preview"
                  className="w-full h-full object-cover"
                />
              </div>
            )}
          </div>

          {/* Actions */}
          <div className="space-y-2 pt-4">
            <GoldButton
              type="button"
              disabled={submitting || uploading}
              onClick={() => handleSubmit('pending_review')}
              className="w-full justify-center"
              icon="send"
            >
              {submitting ? 'Saving...' : 'SUBMIT FOR REVIEW'}
            </GoldButton>
            <GlassButton
              type="button"
              disabled={submitting || uploading}
              onClick={() => handleSubmit('draft')}
              className="w-full justify-center"
            >
              SAVE AS DRAFT
            </GlassButton>
          </div>
        </div>
      </div>
    </div>
  );
};

export default WriteBlog;
