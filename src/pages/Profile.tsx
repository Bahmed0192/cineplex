import React, { useState, useEffect, useRef } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { useAuthStore } from '@/store/authStore';
import { useUIStore } from '@/store/uiStore';
import { useWatchlistStore } from '@/store/watchlistStore';
import { apiClient } from '@/api/apiClient';
import GoldButton from '@/components/ui/GoldButton';
import GlassButton from '@/components/ui/GlassButton';
import AppearanceSection from '@/components/profile/AppearanceSection';
import DeleteAccountModal from '@/components/profile/DeleteAccountModal';
import ReviewEditModal from '@/components/profile/ReviewEditModal';

interface MyBlog {
  _id: string;
  title: string;
  body?: string;
  content?: string;
  coverImage?: string;
  imageUrl?: string;
  category: string;
  readTime: string;
  status: 'draft' | 'pending_review' | 'published' | 'rejected';
  views: number;
  likesCount: number;
  rejectionReason?: string;
  editedAt?: string;
  createdAt: string;
}

interface MyReview {
  _id: string;
  title: string;
  body: string;
  rating: number;
  mediaType: 'movie' | 'tv';
  tmdbId: string;
  status: 'pending_review' | 'published' | 'rejected';
  rejectionReason?: string;
  createdAt: string;
}

interface UserNotification {
  _id: string;
  type: 'approval' | 'rejection' | 'edit';
  message: string;
  read: boolean;
  createdAt: string;
}

export const ProfilePage: React.FC = () => {
  const { user, logout, updateProfile } = useAuthStore();
  const showToast = useUIStore((state) => state.showToast);
  const { items, fetchWatchlist } = useWatchlistStore();
  const navigate = useNavigate();

  // Profile Edit fields
  const [name, setName] = useState(user?.name || '');
  const [email, setEmail] = useState(user?.email || '');
  const [avatarUrl, setAvatarUrl] = useState(user?.avatarUrl || '');
  const [bio, setBio] = useState(user?.bio || '');
  const [isEditing, setIsEditing] = useState(false);
  const [profileError, setProfileError] = useState<string | null>(null);
  const [isSavingProfile, setIsSavingProfile] = useState(false);
  const [uploadingAvatar, setUploadingAvatar] = useState(false);

  // Password fields & Security drawer
  const [securityOpen, setSecurityOpen] = useState(false);
  const [currentPassword, setCurrentPassword] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [passwordError, setPasswordError] = useState<string | null>(null);
  const [passwordSuccess, setPasswordSuccess] = useState<string | null>(null);
  const [isChangingPassword, setIsChangingPassword] = useState(false);

  // Tab State: 'activity' | 'blogs' | 'reviews' | 'watchlist'
  const [activeTab, setActiveTab] = useState<'activity' | 'blogs' | 'reviews' | 'watchlist'>('activity');

  // Lists fetched from DB
  const [myBlogs, setMyBlogs] = useState<MyBlog[]>([]);
  const [myReviews, setMyReviews] = useState<MyReview[]>([]);
  const [notifications, setNotifications] = useState<UserNotification[]>([]);
  const [loadingContent, setLoadingContent] = useState(true);

  // Delete account modal state
  const [deleteModalOpen, setDeleteModalOpen] = useState(false);
  const [deletingAccount, setDeletingAccount] = useState(false);

  // Editing review modal state
  const [editingReview, setEditingReview] = useState<MyReview | null>(null);
  const [editRating, setEditRating] = useState(8);
  const [editTitle, setEditTitle] = useState('');
  const [editBody, setEditBody] = useState('');
  const [editReviewError, setEditReviewError] = useState<string | null>(null);
  const [isSavingReview, setIsSavingReview] = useState(false);

  const fileInputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    if (!user) {
      navigate('/login');
      return;
    }
    setName(user.name);
    setEmail(user.email);
    setAvatarUrl(user.avatarUrl);
    setBio(user.bio || '');
    
    const fetchUserContent = async () => {
      setLoadingContent(true);
      try {
        const [blogsRes, reviewsRes, notifRes] = await Promise.all([
          apiClient.get('/blogs/mine'),
          apiClient.get('/reviews/community/mine'),
          apiClient.get('/notifications')
        ]);
        setMyBlogs(blogsRes.data || []);
        setMyReviews(reviewsRes.data || []);
        setNotifications(notifRes.data || []);
      } catch (err) {
        console.error('Failed to load user content:', err);
      } finally {
        setLoadingContent(false);
      }
    };

    fetchUserContent();
    fetchWatchlist();
  }, [user, navigate, fetchWatchlist]);

  // Password strength helper
  const getPasswordStrength = (pass: string) => {
    if (!pass) return { label: '', percent: 0, color: 'bg-outline-variant' };
    if (pass.length < 6) return { label: 'Weak', percent: 33, color: 'bg-red-500' };
    if (pass.length < 10 || !/\d/.test(pass) || !/[A-Z]/.test(pass)) {
      return { label: 'Medium', percent: 66, color: 'bg-amber-500' };
    }
    return { label: 'Strong', percent: 100, color: 'bg-green-500' };
  };

  const passwordStrength = getPasswordStrength(newPassword);

  // Handle avatar upload
  const handleAvatarUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    setUploadingAvatar(true);
    setProfileError(null);

    const formData = new FormData();
    formData.append('image', file);

    try {
      const res = await apiClient.post('/upload', formData, {
        headers: { 'Content-Type': undefined }
      });
      const secureUrl = res.data.url;
      setAvatarUrl(secureUrl);
      await updateProfile({ name, email, avatarUrl: secureUrl });
      showToast('Profile picture updated!', 'success');
    } catch (err: any) {
      setProfileError(err.response?.data?.message || 'Failed to upload profile picture.');
    } finally {
      setUploadingAvatar(false);
    }
  };

  // Save Profile details
  const handleSaveProfile = async (e: React.FormEvent) => {
    e.preventDefault();
    setProfileError(null);
    setIsSavingProfile(true);

    try {
      await updateProfile({ name, email, avatarUrl, bio });
      setIsEditing(false);
      showToast('Profile updated successfully.', 'success');
    } catch (err: any) {
      setProfileError(err.message || 'Failed to update profile.');
    } finally {
      setIsSavingProfile(false);
    }
  };

  // Change password handler
  const handleChangePassword = async (e: React.FormEvent) => {
    e.preventDefault();
    setPasswordError(null);
    setPasswordSuccess(null);

    if (newPassword !== confirmPassword) {
      setPasswordError('New passwords do not match.');
      return;
    }

    setIsChangingPassword(true);
    try {
      await apiClient.put('/auth/password', { currentPassword, newPassword });
      setPasswordSuccess('Password changed successfully.');
      setCurrentPassword('');
      setNewPassword('');
      setConfirmPassword('');
      showToast('Password updated successfully.', 'success');
    } catch (err: any) {
      setPasswordError(err.response?.data?.message || 'Failed to change password.');
    } finally {
      setIsChangingPassword(false);
    }
  };

  // Deactivate account
  const handleDeleteAccount = async () => {
    setDeletingAccount(true);
    try {
      await apiClient.delete('/auth/account');
      window.location.href = '/login';
    } catch (err) {
      console.error(err);
      showToast('Failed to deactivate account.', 'error');
    } finally {
      setDeletingAccount(false);
      setDeleteModalOpen(false);
    }
  };

  // Notifications read handler
  const handleMarkNotifRead = async (id: string) => {
    try {
      await apiClient.patch(`/notifications/${id}/read`);
      setNotifications((prev) => prev.filter((n) => n._id !== id));
    } catch (err) {
      console.error(err);
    }
  };

  // Delete blog
  const handleDeleteBlog = async (id: string) => {
    if (!confirm('Are you sure you want to delete this blog post?')) return;
    try {
      await apiClient.delete(`/blogs/${id}`);
      setMyBlogs((prev) => prev.filter((b) => b._id !== id));
      showToast('Blog post deleted.', 'info');
    } catch (err) {
      console.error(err);
      showToast('Failed to delete blog post.', 'error');
    }
  };

  // Open review editor
  const handleOpenEditReview = (rev: MyReview) => {
    setEditingReview(rev);
    setEditRating(rev.rating);
    setEditTitle(rev.title);
    setEditBody(rev.body);
    setEditReviewError(null);
  };

  // Save edited review
  const handleSaveReviewEdit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!editingReview) return;

    setIsSavingReview(true);
    setEditReviewError(null);

    try {
      await apiClient.patch(`/reviews/community/${editingReview._id}`, {
        rating: editRating,
        title: editTitle,
        body: editBody
      });
      const res = await apiClient.get('/reviews/community/mine');
      setMyReviews(res.data || []);
      setEditingReview(null);
      showToast('Review updated!', 'success');
    } catch (err: any) {
      setEditReviewError(err.response?.data?.message || 'Failed to update review.');
    } finally {
      setIsSavingReview(false);
    }
  };

  // Delete review
  const handleDeleteReview = async (id: string) => {
    if (!confirm('Are you sure you want to delete this review?')) return;
    try {
      await apiClient.delete(`/reviews/community/${id}`);
      setMyReviews((prev) => prev.filter((r) => r._id !== id));
      showToast('Review deleted.', 'info');
    } catch (err) {
      console.error(err);
      showToast('Failed to delete review.', 'error');
    }
  };

  const handleSignOut = async () => {
    try {
      await logout();
      window.location.href = '/login';
    } catch (err) {
      window.location.href = '/login';
    }
  };

  // Generate recent activity items for timeline
  const activityItems = [
    ...myReviews.map((r) => ({
      id: r._id,
      type: 'review',
      title: `Reviewed "${r.title}" (${r.rating}/10)`,
      date: new Date(r.createdAt).toLocaleDateString(undefined, { month: 'short', day: 'numeric', year: 'numeric' }),
      icon: 'rate_review',
    })),
    ...myBlogs.map((b) => ({
      id: b._id,
      type: 'blog',
      title: `Published blog "${b.title}"`,
      date: new Date(b.createdAt).toLocaleDateString(undefined, { month: 'short', day: 'numeric', year: 'numeric' }),
      icon: 'article',
    })),
  ].sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime());

  return (
    <div className="max-w-container mx-auto px-4 sm:px-6 md:px-12 py-8 space-y-8 pb-32">
      
      {/* ── 1. CINEMATIC PROFILE HERO ── */}
      <section className="relative rounded-3xl overflow-hidden glass-card border border-outline-variant/30 shadow-2xl">
        {/* Cover Background */}
        <div className="h-44 sm:h-60 w-full relative bg-gradient-to-r from-surface-container-high via-surface-container to-surface-container-high overflow-hidden">
          <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_top_right,_var(--tw-gradient-stops))] from-primary/20 via-transparent to-transparent opacity-70" />
          <img
            src="https://images.unsplash.com/photo-1489599849927-2ee91cede3ba?q=80&w=1600&auto=format&fit=crop"
            alt="Cinematic cover"
            className="w-full h-full object-cover opacity-35 mix-blend-overlay"
          />
          <div className="absolute inset-0 bg-gradient-to-t from-surface via-surface/40 to-transparent" />
        </div>

        {/* Hero Content Container */}
        <div className="relative px-6 sm:px-10 pb-8 -mt-16 sm:-mt-20 flex flex-col md:flex-row items-start md:items-end justify-between gap-6">
          <div className="flex flex-col sm:flex-row items-center sm:items-end gap-5 text-center sm:text-left w-full md:w-auto">
            {/* Avatar with Camera Upload Hover */}
            <div className="relative w-28 h-28 sm:w-36 sm:h-36 rounded-2xl overflow-hidden border-4 border-surface shadow-2xl group shrink-0 bg-surface-container-high">
              <img
                className="w-full h-full object-cover"
                src={avatarUrl || 'https://www.gstatic.com/labs-code/stitch/stitch-placeholder-300x300.svg'}
                alt={user?.name || 'Profile Avatar'}
              />
              <button
                onClick={() => fileInputRef.current?.click()}
                disabled={uploadingAvatar}
                className="absolute inset-0 bg-black/65 backdrop-blur-xs opacity-0 group-hover:opacity-100 flex flex-col items-center justify-center text-white transition-opacity duration-300 cursor-pointer disabled:opacity-50"
              >
                <span className="material-symbols-outlined text-2xl">photo_camera</span>
                <span className="text-[10px] uppercase font-bold tracking-wider mt-1">Upload</span>
              </button>
              <input
                ref={fileInputRef}
                type="file"
                accept="image/*"
                onChange={handleAvatarUpload}
                className="hidden"
              />
              {uploadingAvatar && (
                <div className="absolute inset-0 bg-black/75 flex items-center justify-center">
                  <span className="text-[10px] text-primary animate-pulse font-semibold uppercase tracking-wider">
                    Uploading...
                  </span>
                </div>
              )}
            </div>

            {/* Name, Badges & Details */}
            <div className="space-y-2 pb-1">
              <div className="flex flex-wrap items-center justify-center sm:justify-start gap-2">
                <h1 className="text-on-surface text-2xl sm:text-3xl font-bold font-title-md tracking-tight flex items-center gap-2">
                  {user?.name}
                  {/* Verified Badge */}
                  <span className="material-symbols-outlined text-primary text-xl" title="Verified Cineplex Account">
                    verified
                  </span>
                </h1>

                {/* Role Badge */}
                <span className={`text-[10px] font-bold px-2.5 py-0.5 rounded-full uppercase tracking-widest border ${
                  user?.role === 'admin'
                    ? 'bg-primary/20 text-primary border-primary/40'
                    : user?.role === 'editor'
                    ? 'bg-purple-500/20 text-purple-400 border-purple-500/40'
                    : 'bg-surface-container-high text-on-surface-variant border-outline-variant/30'
                }`}>
                  {user?.role === 'admin' ? 'ADMINISTRATOR' : user?.role === 'editor' ? 'EDITORIAL STAFF' : 'CRITIC MEMBER'}
                </span>
              </div>

              <div className="flex flex-wrap items-center justify-center sm:justify-start gap-3 text-xs text-on-surface-variant font-medium">
                <span>@{user?.name.toLowerCase().replace(/\s+/g, '')}</span>
                <span>•</span>
                <span>{user?.email}</span>
                <span>•</span>
                <span className="flex items-center gap-1">
                  <span className="material-symbols-outlined text-sm text-primary">calendar_month</span>
                  Member since July 2024
                </span>
              </div>

              {user?.bio && (
                <p className="text-xs text-on-surface-variant max-w-xl italic line-clamp-2 pt-1">
                  "{user.bio}"
                </p>
              )}
            </div>
          </div>

          {/* Quick Actions */}
          <div className="flex items-center gap-3 w-full sm:w-auto justify-center">
            {isEditing ? (
              <GlassButton onClick={() => setIsEditing(false)} className="text-xs py-2.5 px-4">
                Close Form
              </GlassButton>
            ) : (
              <GoldButton onClick={() => setIsEditing(true)} icon="edit" className="text-xs py-2.5 px-6">
                Edit Profile
              </GoldButton>
            )}
          </div>
        </div>

        {/* Quick Statistics Bar */}
        <div className="border-t border-outline-variant/20 bg-surface-container-low/60 px-6 sm:px-10 py-4 grid grid-cols-3 sm:grid-cols-6 gap-4 text-center">
          <div className="space-y-0.5 group cursor-pointer" onClick={() => setActiveTab('reviews')}>
            <span className="text-on-surface-variant text-[10px] font-bold uppercase tracking-widest block">Reviews</span>
            <span className="text-on-surface text-lg sm:text-xl font-bold font-title-md group-hover:text-primary transition-colors">
              {myReviews.length}
            </span>
          </div>
          <div className="space-y-0.5 group cursor-pointer" onClick={() => setActiveTab('watchlist')}>
            <span className="text-on-surface-variant text-[10px] font-bold uppercase tracking-widest block">Watchlist</span>
            <span className="text-on-surface text-lg sm:text-xl font-bold font-title-md group-hover:text-primary transition-colors">
              {items.length}
            </span>
          </div>
          <div className="space-y-0.5 group cursor-pointer" onClick={() => setActiveTab('blogs')}>
            <span className="text-on-surface-variant text-[10px] font-bold uppercase tracking-widest block">Blogs</span>
            <span className="text-on-surface text-lg sm:text-xl font-bold font-title-md group-hover:text-primary transition-colors">
              {myBlogs.length}
            </span>
          </div>
          <div className="space-y-0.5">
            <span className="text-on-surface-variant text-[10px] font-bold uppercase tracking-widest block">Favorites</span>
            <span className="text-on-surface text-lg sm:text-xl font-bold font-title-md">
              {items.slice(0, 3).length}
            </span>
          </div>
          <div className="space-y-0.5">
            <span className="text-on-surface-variant text-[10px] font-bold uppercase tracking-widest block">Custom Lists</span>
            <span className="text-on-surface text-lg sm:text-xl font-bold font-title-md">1</span>
          </div>
          <div className="space-y-0.5">
            <span className="text-on-surface-variant text-[10px] font-bold uppercase tracking-widest block">Followers</span>
            <span className="text-on-surface text-lg sm:text-xl font-bold font-title-md">12</span>
          </div>
        </div>
      </section>

      {/* Notifications Banner Bar */}
      {notifications.length > 0 && (
        <div className="space-y-2">
          <div className="flex items-center justify-between">
            <span className="text-[11px] font-bold text-primary uppercase tracking-widest block">
              Notifications ({notifications.length})
            </span>
          </div>
          <div className="space-y-2">
            {notifications.map((notif) => (
              <div 
                key={notif._id}
                className="glass-card rounded-2xl p-4 border border-primary/30 bg-primary/5 flex items-center justify-between gap-4 shadow-sm"
              >
                <div className="flex items-center gap-3">
                  <span className="material-symbols-outlined text-primary text-xl shrink-0 animate-pulse">notifications</span>
                  <p className="text-on-surface text-xs sm:text-sm font-medium">{notif.message}</p>
                </div>
                <button 
                  onClick={() => handleMarkNotifRead(notif._id)}
                  className="text-[10px] text-primary font-bold hover:underline uppercase tracking-widest shrink-0"
                >
                  Dismiss
                </button>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* ── 2. MAIN DASHBOARD 2-COLUMN LAYOUT ── */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
        
        {/* ── LEFT COLUMN (40% / 5 cols) ── */}
        <div className="lg:col-span-5 space-y-6">
          
          {/* Personal Information Settings Card */}
          <div className="glass-card rounded-2xl p-6 border border-outline-variant/30 space-y-4 shadow-md">
            <div className="flex items-center justify-between border-b border-outline-variant/20 pb-4">
              <div className="flex items-center gap-2.5">
                <span className="material-symbols-outlined text-primary text-xl">account_circle</span>
                <h3 className="font-display text-heading-sm text-on-surface uppercase tracking-wider">
                  Personal Information
                </h3>
              </div>
              {!isEditing && (
                <button 
                  onClick={() => setIsEditing(true)}
                  className="text-[11px] text-primary font-bold uppercase tracking-widest hover:underline"
                >
                  Edit
                </button>
              )}
            </div>

            {isEditing ? (
              <form onSubmit={handleSaveProfile} className="space-y-4 pt-1">
                {profileError && (
                  <div className="text-red-400 text-xs bg-red-500/10 p-2.5 rounded-lg border border-red-500/20">
                    {profileError}
                  </div>
                )}
                <div className="space-y-1">
                  <label className="text-[10px] font-semibold text-on-surface-variant tracking-wider uppercase block">Full Name</label>
                  <input
                    type="text"
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    className="w-full bg-surface-container-low border border-outline-variant/40 rounded-xl px-3.5 py-2.5 text-xs text-on-surface outline-none focus:border-primary/50"
                    placeholder="Full Name"
                    required
                  />
                </div>

                <div className="space-y-1">
                  <label className="text-[10px] font-semibold text-on-surface-variant tracking-wider uppercase block">Email Address</label>
                  <input
                    type="email"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    className="w-full bg-surface-container-low border border-outline-variant/40 rounded-xl px-3.5 py-2.5 text-xs text-on-surface outline-none focus:border-primary/50"
                    placeholder="Email Address"
                    required
                  />
                </div>

                <div className="space-y-1">
                  <label className="text-[10px] font-semibold text-on-surface-variant tracking-wider uppercase block">Bio & Critic Credentials</label>
                  <textarea
                    value={bio}
                    onChange={(e) => setBio(e.target.value)}
                    rows={3}
                    className="w-full bg-surface-container-low border border-outline-variant/40 rounded-xl px-3.5 py-2.5 text-xs text-on-surface outline-none focus:border-primary/50 resize-y"
                    placeholder="A brief bio about your film taste or critic background..."
                    maxLength={250}
                  />
                </div>

                <div className="flex gap-2 pt-2">
                  <GoldButton type="submit" className="py-2.5 px-4 text-xs flex-grow justify-center" disabled={isSavingProfile}>
                    {isSavingProfile ? 'Saving...' : 'Save Changes'}
                  </GoldButton>
                  <GlassButton type="button" onClick={() => setIsEditing(false)} className="py-2.5 px-4 text-xs flex-grow justify-center">
                    Cancel
                  </GlassButton>
                </div>
              </form>
            ) : (
              <div className="space-y-3 pt-1 text-xs">
                <div className="flex justify-between py-1.5 border-b border-outline-variant/10">
                  <span className="text-on-surface-variant font-medium">Full Name</span>
                  <span className="text-on-surface font-semibold">{user?.name}</span>
                </div>
                <div className="flex justify-between py-1.5 border-b border-outline-variant/10">
                  <span className="text-on-surface-variant font-medium">Email Address</span>
                  <span className="text-on-surface font-semibold">{user?.email}</span>
                </div>
                <div className="flex justify-between py-1.5 border-b border-outline-variant/10">
                  <span className="text-on-surface-variant font-medium">Account Role</span>
                  <span className="text-primary font-bold uppercase">{user?.role}</span>
                </div>
                <div className="py-1">
                  <span className="text-on-surface-variant font-medium block mb-1">Bio</span>
                  <p className="text-on-surface leading-relaxed text-xs italic">
                    {user?.bio || 'No bio provided yet.'}
                  </p>
                </div>
              </div>
            )}
          </div>

          {/* Compact Appearance Section */}
          <AppearanceSection />

          {/* Security & Credentials Collapsible Card */}
          <div className="glass-card rounded-2xl p-6 border border-outline-variant/30 space-y-4 shadow-md">
            <button
              onClick={() => setSecurityOpen(!securityOpen)}
              className="w-full flex items-center justify-between text-left group"
            >
              <div className="flex items-center gap-2.5">
                <span className="material-symbols-outlined text-primary text-xl">shield_lock</span>
                <h3 className="font-display text-heading-sm text-on-surface uppercase tracking-wider">
                  Security & Password
                </h3>
              </div>
              <span className={`material-symbols-outlined text-on-surface-variant group-hover:text-primary transition-transform duration-300 ${securityOpen ? 'rotate-180' : ''}`}>
                expand_more
              </span>
            </button>

            {securityOpen ? (
              <form onSubmit={handleChangePassword} className="space-y-4 pt-2 border-t border-outline-variant/20">
                {passwordError && (
                  <div className="bg-red-500/10 border border-red-500/20 text-red-400 text-xs p-2.5 rounded-xl font-medium text-center">
                    {passwordError}
                  </div>
                )}
                {passwordSuccess && (
                  <div className="bg-green-500/10 border border-green-500/20 text-green-400 text-xs p-2.5 rounded-xl font-medium text-center">
                    {passwordSuccess}
                  </div>
                )}

                <div className="space-y-1">
                  <label className="text-[10px] font-semibold text-on-surface-variant tracking-wider uppercase block">Current Password</label>
                  <input
                    type="password"
                    value={currentPassword}
                    onChange={(e) => setCurrentPassword(e.target.value)}
                    className="w-full bg-surface-container-low border border-outline-variant/40 rounded-xl px-3.5 py-2.5 text-xs text-on-surface outline-none focus:border-primary/50"
                    placeholder="••••••••"
                    required
                  />
                </div>

                <div className="space-y-1.5">
                  <div className="flex justify-between items-center">
                    <label className="text-[10px] font-semibold text-on-surface-variant tracking-wider uppercase block">New Password</label>
                    {newPassword && (
                      <span className={`text-[10px] font-bold ${passwordStrength.color.replace('bg-', 'text-')}`}>
                        {passwordStrength.label}
                      </span>
                    )}
                  </div>
                  <input
                    type="password"
                    value={newPassword}
                    onChange={(e) => setNewPassword(e.target.value)}
                    className="w-full bg-surface-container-low border border-outline-variant/40 rounded-xl px-3.5 py-2.5 text-xs text-on-surface outline-none focus:border-primary/50"
                    placeholder="••••••••"
                    required
                  />
                  {newPassword && (
                    <div className="w-full bg-surface-container-high h-1.5 rounded-full overflow-hidden">
                      <div 
                        className={`h-full transition-all duration-300 ${passwordStrength.color}`}
                        style={{ width: `${passwordStrength.percent}%` }}
                      />
                    </div>
                  )}
                </div>

                <div className="space-y-1">
                  <label className="text-[10px] font-semibold text-on-surface-variant tracking-wider uppercase block">Confirm New Password</label>
                  <input
                    type="password"
                    value={confirmPassword}
                    onChange={(e) => setConfirmPassword(e.target.value)}
                    className={`w-full bg-surface-container-low border rounded-xl px-3.5 py-2.5 text-xs text-on-surface outline-none transition ${
                      confirmPassword && newPassword !== confirmPassword
                        ? 'border-red-500/50 focus:border-red-500'
                        : 'border-outline-variant/40 focus:border-primary/50'
                    }`}
                    placeholder="••••••••"
                    required
                  />
                  {confirmPassword && newPassword !== confirmPassword && (
                    <p className="text-red-400 text-[10px] font-medium mt-1">Passwords do not match</p>
                  )}
                  {confirmPassword && newPassword === confirmPassword && (
                    <p className="text-green-400 text-[10px] font-medium mt-1">✓ Passwords match</p>
                  )}
                </div>

                <GoldButton type="submit" disabled={isChangingPassword} className="w-full justify-center py-2.5 text-xs">
                  {isChangingPassword ? 'Updating...' : 'Update Password'}
                </GoldButton>

                {/* Additional Security Badges */}
                <div className="pt-3 space-y-2 border-t border-outline-variant/10 text-xs">
                  <div className="flex items-center justify-between p-2.5 rounded-xl bg-surface-container-low/60 border border-outline-variant/20">
                    <div className="flex items-center gap-2">
                      <span className="material-symbols-outlined text-sm text-on-surface-variant">phonelink_lock</span>
                      <span className="text-on-surface font-medium">Two-Factor Auth</span>
                    </div>
                    <span className="text-[9px] font-bold px-2 py-0.5 rounded bg-amber-500/10 text-amber-500 border border-amber-500/20 uppercase tracking-widest">
                      Coming Soon
                    </span>
                  </div>

                  <div className="flex items-center justify-between p-2.5 rounded-xl bg-surface-container-low/60 border border-outline-variant/20">
                    <div className="flex items-center gap-2">
                      <span className="material-symbols-outlined text-sm text-on-surface-variant">devices</span>
                      <span className="text-on-surface font-medium">Active Sessions</span>
                    </div>
                    <span className="text-[10px] text-green-500 font-semibold flex items-center gap-1">
                      <span className="w-1.5 h-1.5 rounded-full bg-green-500 animate-pulse" />
                      1 Active (Windows)
                    </span>
                  </div>
                </div>
              </form>
            ) : (
              <div className="flex justify-between items-center text-xs text-on-surface-variant">
                <span>Last updated 30 days ago</span>
                <span className="text-primary font-medium hover:underline cursor-pointer" onClick={() => setSecurityOpen(true)}>
                  Manage Password
                </span>
              </div>
            )}
          </div>

        </div>

        {/* ── RIGHT COLUMN (60% / 7 cols) ── */}
        <div className="lg:col-span-7 space-y-6">
          
          {/* Curation & Activity Navigation Tabs */}
          <div className="glass-card rounded-2xl p-2 border border-outline-variant/30 flex border-b border-outline-variant/10 gap-1 overflow-x-auto">
            {(['activity', 'reviews', 'blogs', 'watchlist'] as const).map((tab) => (
              <button
                key={tab}
                onClick={() => setActiveTab(tab)}
                className={`py-2.5 px-4 rounded-xl font-display text-xs tracking-wider uppercase transition-all duration-300 flex items-center gap-2 shrink-0 ${
                  activeTab === tab 
                    ? 'bg-primary text-on-primary font-bold shadow-sm' 
                    : 'text-on-surface-variant hover:text-on-surface hover:bg-surface-container-high/40'
                }`}
              >
                <span className="material-symbols-outlined text-base">
                  {tab === 'activity' ? 'timeline' : tab === 'reviews' ? 'rate_review' : tab === 'blogs' ? 'article' : 'bookmark'}
                </span>
                <span>{tab}</span>
              </button>
            ))}
          </div>

          {loadingContent ? (
            <div className="space-y-4">
              <div className="shimmer w-full h-32 rounded-2xl" />
              <div className="shimmer w-full h-32 rounded-2xl" />
            </div>
          ) : (
            <div className="space-y-6">

              {/* ── TAB 1: RECENT ACTIVITY TIMELINE ── */}
              {activeTab === 'activity' && (
                <div className="glass-card rounded-2xl p-6 border border-outline-variant/30 space-y-6 shadow-md">
                  <div className="flex items-center justify-between border-b border-outline-variant/20 pb-4">
                    <h3 className="font-display text-heading-sm text-on-surface uppercase tracking-wider flex items-center gap-2">
                      <span className="material-symbols-outlined text-primary text-xl">history</span>
                      Recent Activity Timeline
                    </h3>
                    <span className="text-[10px] text-on-surface-variant font-semibold uppercase tracking-widest">
                      Live Stream
                    </span>
                  </div>

                  {activityItems.length === 0 ? (
                    <div className="py-12 text-center space-y-3 max-w-sm mx-auto">
                      <div className="w-12 h-12 rounded-full bg-primary/10 border border-primary/20 flex items-center justify-center mx-auto text-primary">
                        <span className="material-symbols-outlined text-2xl">event_note</span>
                      </div>
                      <h4 className="text-on-surface text-sm font-semibold">No Recent Activity</h4>
                      <p className="text-on-surface-variant text-xs leading-relaxed">
                        Start interacting with Cineplex by reviewing movies, reading articles, or saving titles to your watchlist.
                      </p>
                      <div className="pt-2">
                        <Link to="/movies">
                          <GoldButton className="mx-auto text-xs py-2 px-4">
                            Explore Movies
                          </GoldButton>
                        </Link>
                      </div>
                    </div>
                  ) : (
                    <div className="relative pl-6 space-y-6 before:absolute before:left-2.5 before:top-2 before:bottom-2 before:w-0.5 before:bg-outline-variant/30">
                      {activityItems.map((act) => (
                        <div key={act.id} className="relative flex items-start gap-4 group">
                          <div className="absolute -left-6 top-0.5 w-5 h-5 rounded-full bg-surface border-2 border-primary flex items-center justify-center shadow-xs">
                            <span className="material-symbols-outlined text-[10px] text-primary">{act.icon}</span>
                          </div>
                          <div className="space-y-1">
                            <p className="text-on-surface text-xs font-semibold group-hover:text-primary transition-colors">
                              {act.title}
                            </p>
                            <span className="text-[10px] text-on-surface-variant block">{act.date}</span>
                          </div>
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              )}

              {/* ── TAB 2: REVIEWS ── */}
              {activeTab === 'reviews' && (
                <div className="space-y-4">
                  <div className="flex justify-between items-center">
                    <span className="text-xs text-on-surface-variant font-semibold uppercase tracking-widest">
                      My Critiques ({myReviews.length})
                    </span>
                  </div>

                  {myReviews.length === 0 ? (
                    <div className="glass-card rounded-2xl p-12 text-center border border-outline-variant/30 space-y-4 max-w-md mx-auto">
                      <div className="w-14 h-14 rounded-full bg-primary/10 border border-primary/20 flex items-center justify-center mx-auto text-primary">
                        <span className="material-symbols-outlined text-3xl">rate_review</span>
                      </div>
                      <div className="space-y-1">
                        <h4 className="text-on-surface text-base font-bold">No Reviews Submitted Yet</h4>
                        <p className="text-on-surface-variant text-xs leading-relaxed">
                          Share your thoughts and rate films to build your critic record on Cineplex.
                        </p>
                      </div>
                      <Link to="/movies">
                        <GoldButton icon="movie" className="mx-auto text-xs py-2 px-5 mt-2">
                          Browse Movies to Review
                        </GoldButton>
                      </Link>
                    </div>
                  ) : (
                    <div className="grid gap-4">
                      {myReviews.map((rev) => (
                        <div key={rev._id} className="glass-card rounded-2xl p-5 border border-outline-variant/30 space-y-3 hover:border-primary/40 transition-all shadow-sm relative group">
                          <div className="flex justify-between items-start">
                            <div className="space-y-1">
                              <div className="flex items-center gap-2">
                                <span className={`text-[8px] font-bold px-2 py-0.5 rounded tracking-widest uppercase border ${
                                  rev.status === 'published'
                                    ? 'bg-green-500/20 text-green-400 border-green-500/30'
                                    : rev.status === 'rejected'
                                    ? 'bg-red-500/20 text-red-400 border-red-500/30'
                                    : 'bg-amber-500/20 text-amber-400 border-amber-500/30'
                                }`}>
                                  {rev.status === 'pending_review' ? 'Pending Review' : rev.status}
                                </span>
                                <span className="text-xs text-primary font-bold">
                                  ★ {rev.rating}/10
                                </span>
                              </div>
                              <h4 className="text-on-surface text-sm font-bold group-hover:text-primary transition-colors">{rev.title}</h4>
                            </div>

                            <div className="flex gap-2">
                              <button 
                                onClick={() => handleOpenEditReview(rev)} 
                                className="text-on-surface-variant hover:text-on-surface p-1 transition-colors" 
                                title="Edit review"
                              >
                                <span className="material-symbols-outlined text-lg">edit</span>
                              </button>
                              <button 
                                onClick={() => handleDeleteReview(rev._id)} 
                                className="text-on-surface-variant hover:text-red-400 p-1 transition-colors" 
                                title="Delete review"
                              >
                                <span className="material-symbols-outlined text-lg">delete</span>
                              </button>
                            </div>
                          </div>
                          
                          <p className="text-on-surface-variant text-xs line-clamp-3 leading-relaxed">
                            {rev.body}
                          </p>

                          {rev.status === 'rejected' && rev.rejectionReason && (
                            <p className="text-[10px] text-red-400 bg-red-500/5 px-3 py-1.5 rounded-xl border border-red-500/20 italic">
                              Reason: {rev.rejectionReason}
                            </p>
                          )}
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              )}

              {/* ── TAB 3: BLOGS ── */}
              {activeTab === 'blogs' && (
                <div className="space-y-4">
                  <div className="flex justify-between items-center">
                    <span className="text-xs text-on-surface-variant font-semibold uppercase tracking-widest">
                      My Written Articles ({myBlogs.length})
                    </span>
                    <Link to="/write-blog">
                      <GoldButton icon="add" className="py-2 px-4 text-xs">
                        NEW POST
                      </GoldButton>
                    </Link>
                  </div>

                  {myBlogs.length === 0 ? (
                    <div className="glass-card rounded-2xl p-12 text-center border border-outline-variant/30 space-y-4 max-w-md mx-auto">
                      <div className="w-14 h-14 rounded-full bg-primary/10 border border-primary/20 flex items-center justify-center mx-auto text-primary">
                        <span className="material-symbols-outlined text-3xl">article</span>
                      </div>
                      <div className="space-y-1">
                        <h4 className="text-on-surface text-base font-bold">No Articles Written</h4>
                        <p className="text-on-surface-variant text-xs leading-relaxed">
                          Share your insights, film theories, or news with the Cineplex community.
                        </p>
                      </div>
                      <Link to="/write-blog">
                        <GoldButton icon="edit_note" className="mx-auto text-xs py-2 px-5 mt-2">
                          Write First Article
                        </GoldButton>
                      </Link>
                    </div>
                  ) : (
                    <div className="grid gap-4">
                      {myBlogs.map((blog) => (
                        <div key={blog._id} className="glass-card rounded-2xl p-4 border border-outline-variant/30 flex flex-col sm:flex-row gap-4 items-start hover:border-primary/40 transition-all shadow-sm">
                          <img 
                            src={blog.coverImage || blog.imageUrl || 'https://images.unsplash.com/photo-1489599849927-2ee91cede3ba?q=80&w=400'} 
                            alt="" 
                            className="w-full sm:w-28 aspect-video sm:aspect-auto sm:h-20 object-cover rounded-xl border border-outline-variant/20 shrink-0" 
                          />
                          <div className="space-y-1.5 flex-grow min-w-0 w-full">
                            <div className="flex items-center gap-2">
                              <span className={`text-[8px] font-bold px-2 py-0.5 rounded tracking-widest uppercase border ${
                                blog.status === 'published'
                                  ? 'bg-green-500/20 text-green-400 border-green-500/30'
                                  : blog.status === 'rejected'
                                  ? 'bg-red-500/20 text-red-400 border-red-500/30'
                                  : blog.status === 'pending_review'
                                  ? 'bg-amber-500/20 text-amber-400 border-amber-500/30'
                                  : 'bg-surface-container-high text-on-surface'
                              }`}>
                                {blog.status === 'pending_review' ? 'Pending Review' : blog.status}
                              </span>
                              <span className="text-[10px] text-on-surface-variant font-semibold">{blog.category}</span>
                            </div>
                            <h4 className="text-on-surface text-sm font-bold truncate w-full">{blog.title}</h4>

                            {blog.status === 'published' && (
                              <div className="flex items-center gap-3 text-[10px] text-on-surface-variant font-semibold pt-1">
                                <span>{blog.views} Views</span>
                                <span>•</span>
                                <span>{blog.likesCount} Likes</span>
                              </div>
                            )}

                            {blog.status === 'rejected' && blog.rejectionReason && (
                              <p className="text-[10px] text-red-400 bg-red-500/5 px-2.5 py-1 rounded-lg border border-red-500/20 italic">
                                Reason: {blog.rejectionReason}
                              </p>
                            )}
                          </div>

                          <div className="flex sm:flex-col gap-2 shrink-0 w-full sm:w-auto justify-end sm:justify-start pt-2 sm:pt-0 border-t sm:border-t-0 border-outline-variant/10">
                            {(blog.status === 'draft' || blog.status === 'pending_review' || blog.status === 'rejected') && (
                              <Link to={`/write-blog/${blog._id}`}>
                                <button className="text-on-surface-variant hover:text-on-surface p-1 transition-colors" title="Edit post">
                                  <span className="material-symbols-outlined text-lg">edit</span>
                                </button>
                              </Link>
                            )}
                            <button 
                              onClick={() => handleDeleteBlog(blog._id)} 
                              className="text-on-surface-variant hover:text-red-400 p-1 transition-colors" 
                              title="Delete post"
                            >
                              <span className="material-symbols-outlined text-lg">delete</span>
                            </button>
                          </div>
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              )}

              {/* ── TAB 4: WATCHLIST ── */}
              {activeTab === 'watchlist' && (
                <div className="space-y-4">
                  <div className="flex justify-between items-center">
                    <span className="text-xs text-on-surface-variant font-semibold uppercase tracking-widest">
                      Saved Watchlist ({items.length})
                    </span>
                    {items.length > 0 && (
                      <Link to="/watchlist">
                        <button className="text-xs text-primary font-bold hover:underline uppercase tracking-widest">
                          View Full List →
                        </button>
                      </Link>
                    )}
                  </div>

                  {items.length === 0 ? (
                    <div className="glass-card rounded-2xl p-12 text-center border border-outline-variant/30 space-y-4 max-w-md mx-auto">
                      <div className="w-14 h-14 rounded-full bg-primary/10 border border-primary/20 flex items-center justify-center mx-auto text-primary">
                        <span className="material-symbols-outlined text-3xl">bookmark</span>
                      </div>
                      <div className="space-y-1">
                        <h4 className="text-on-surface text-base font-bold">Watchlist Empty</h4>
                        <p className="text-on-surface-variant text-xs leading-relaxed">
                          Bookmark your favorite movies and TV series to keep track of what you want to watch.
                        </p>
                      </div>
                      <Link to="/movies">
                        <GoldButton icon="search" className="mx-auto text-xs py-2 px-5 mt-2">
                          Discover Content
                        </GoldButton>
                      </Link>
                    </div>
                  ) : (
                    <div className="grid grid-cols-2 sm:grid-cols-3 gap-4">
                      {items.slice(0, 6).map((item) => (
                        <Link 
                          to={`/${item.type === 'movie' ? 'movies' : 'series'}/${item.id}`} 
                          key={item.id}
                          className="glass-card rounded-2xl overflow-hidden border border-outline-variant/30 hover:border-primary/50 transition-all flex flex-col group shadow-sm"
                        >
                          <div className="aspect-[2/3] w-full overflow-hidden border-b border-outline-variant/20 relative">
                            <img 
                              src={item.posterUrl} 
                              alt={item.title} 
                              className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-105" 
                            />
                            <div className="absolute top-2 right-2 bg-black/70 backdrop-blur-xs px-2 py-0.5 rounded text-[8px] font-bold text-primary border border-white/10 tracking-widest uppercase">
                              {item.type}
                            </div>
                          </div>
                          <div className="p-3 flex-grow flex items-center justify-between gap-2">
                            <h5 className="text-on-surface text-xs font-bold truncate uppercase tracking-wider group-hover:text-primary transition-colors">{item.title}</h5>
                            <span className="text-[10px] text-primary font-bold shrink-0">★ {item.rating ? item.rating.toFixed(1) : 'N/A'}</span>
                          </div>
                        </Link>
                      ))}
                    </div>
                  )}
                </div>
              )}

            </div>
          )}
        </div>
      </div>

      {/* ── 3. BOTTOM SECTION: DANGER ZONE & ADMIN Quick Link ── */}
      <section className="space-y-6 pt-4 border-t border-outline-variant/20">
        
        {/* Admin Quick Link */}
        {(user?.role === 'admin' || user?.role === 'editor') && (
          <div className="glass-card rounded-2xl p-5 border border-primary/30 bg-primary/5 flex flex-col sm:flex-row items-center justify-between gap-4">
            <div className="flex items-center gap-3 text-center sm:text-left">
              <div className="w-10 h-10 rounded-xl bg-primary/20 border border-primary/30 flex items-center justify-center text-primary shrink-0">
                <span className="material-symbols-outlined">shield</span>
              </div>
              <div>
                <h4 className="text-on-surface font-bold text-sm">Privileged Access Granted</h4>
                <p className="text-on-surface-variant text-xs">
                  You have access to the Cineplex {user.role === 'admin' ? 'Admin Dashboard' : 'Editorial Control Panel'}.
                </p>
              </div>
            </div>
            <Link to="/admin" className="shrink-0 w-full sm:w-auto">
              <GoldButton icon="admin_panel_settings" className="text-xs py-2 px-5 w-full justify-center">
                {user.role === 'admin' ? 'Open Admin Panel' : 'Open Editorial Panel'}
              </GoldButton>
            </Link>
          </div>
        )}

        {/* Danger Zone */}
        <div className="glass-card rounded-2xl p-6 border border-red-500/30 bg-red-500/5 space-y-4 shadow-md">
          <div className="flex items-center gap-2.5 text-red-400 border-b border-red-500/20 pb-3">
            <span className="material-symbols-outlined text-xl">warning</span>
            <h3 className="font-display text-heading-sm uppercase tracking-wider text-red-400">
              Account Danger Zone
            </h3>
          </div>

          <div className="flex flex-col sm:flex-row items-center justify-between gap-4">
            <div className="space-y-1 text-center sm:text-left">
              <h4 className="text-on-surface text-xs font-bold">Sign Out or Deactivate</h4>
              <p className="text-on-surface-variant text-xs">
                Signing out will end your current session. Deactivating will soft-disable account access.
              </p>
            </div>

            <div className="flex items-center gap-3 w-full sm:w-auto justify-end">
              <GlassButton onClick={handleSignOut} className="text-xs py-2.5 px-5">
                Sign Out
              </GlassButton>
              <button
                onClick={() => setDeleteModalOpen(true)}
                className="bg-red-500/15 hover:bg-red-500/25 border border-red-500/40 text-red-400 font-bold px-4 py-2.5 rounded-xl text-xs uppercase tracking-wider transition-all"
              >
                Deactivate Account
              </button>
            </div>
          </div>
        </div>
      </section>

      {/* Account Deactivation Modal */}
      <DeleteAccountModal
        isOpen={deleteModalOpen}
        deletingAccount={deletingAccount}
        onClose={() => setDeleteModalOpen(false)}
        onConfirm={handleDeleteAccount}
      />

      {/* Inline Review Editor Modal */}
      <ReviewEditModal
        editingReview={editingReview}
        editRating={editRating}
        editTitle={editTitle}
        editBody={editBody}
        editReviewError={editReviewError}
        isSavingReview={isSavingReview}
        onClose={() => setEditingReview(null)}
        onRatingChange={setEditRating}
        onTitleChange={setEditTitle}
        onBodyChange={setEditBody}
        onSubmit={handleSaveReviewEdit}
      />
    </div>
  );
};

export default ProfilePage;
