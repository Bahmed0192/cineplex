import React, { useEffect, useState } from 'react';
import { apiClient } from '@/api/apiClient';
import { Link } from 'react-router-dom';
import PageHeader from '@/components/ui/PageHeader';
import LoadingSkeleton from '@/components/states/LoadingSkeleton';
import { useAuthStore } from '@/store/authStore';

interface Stats {
  totalUsers?: number;
  totalReviews?: number;
  totalBlogs?: number;
  totalCommunityReviews?: number;
  totalGalleries?: number;
  pendingBlogs?: number;
  pendingReviews?: number;
}

interface StatCardProps {
  label: string;
  value: number | undefined;
  icon: string;
  accent?: 'gold' | 'green' | 'red' | 'blue';
  linkTo?: string;
}

const StatCard: React.FC<StatCardProps> = ({ label, value, icon, accent = 'gold', linkTo }) => {
  const accentStyles: Record<string, string> = {
    gold: 'text-primary bg-primary/10',
    green: 'text-green-400 bg-green-500/10',
    red: 'text-red-400 bg-red-500/10',
    blue: 'text-blue-400 bg-blue-500/10',
  };

  const card = (
    <div className={`glass-card rounded-xl p-6 border border-outline-variant/30 flex items-center justify-between hover:border-outline-variant/60 transition-all ${linkTo ? 'cursor-pointer' : ''}`}>
      <div className="space-y-1">
        <span className="text-on-surface-variant font-label-caps text-xs block uppercase tracking-wider">{label}</span>
        <span className="text-on-surface text-3xl font-bold font-title-md">
          {value !== undefined ? value.toLocaleString() : '—'}
        </span>
      </div>
      <span className={`material-symbols-outlined text-4xl ${accentStyles[accent]} p-3 rounded-xl`}>{icon}</span>
    </div>
  );

  if (linkTo) return <Link to={linkTo}>{card}</Link>;
  return card;
};

export const Dashboard: React.FC = () => {
  const { user } = useAuthStore();
  const isEditor = user?.role === 'editor';
  const [stats, setStats] = useState<Stats | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    const fetchStats = async () => {
      try {
        const response = await apiClient.get('/admin/stats');
        setStats(response.data);
      } catch (err: any) {
        setError(err.response?.data?.message || 'Failed to load dashboard statistics.');
      } finally {
        setLoading(false);
      }
    };
    fetchStats();
  }, []);

  if (loading) {
    return (
      <div className="space-y-6">
        <LoadingSkeleton type="text" />
      </div>
    );
  }

  if (error) {
    return (
      <div className="bg-red-500/10 border border-red-500/20 text-red-400 p-4 rounded-xl">
        {error}
      </div>
    );
  }

  return (
    <div className="space-y-8 pb-32">
      <PageHeader
        title={isEditor ? 'Editorial Dashboard' : 'Admin Dashboard'}
        subtitle={isEditor
          ? 'Manage Discover Galleries and Certified Critic Reviews'
          : 'Manage Cineplex curation, users, and moderation queue'
        }
      />

      {/* Stats Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-3 gap-6">
        {/* Only show Total Users to admins */}
        {!isEditor && (
          <StatCard
            label="Total System Users"
            value={stats?.totalUsers}
            icon="group"
            accent="gold"
            linkTo="/admin/users"
          />
        )}

        <StatCard
          label="Curated Critic Reviews"
          value={stats?.totalReviews}
          icon="rate_review"
          accent="gold"
          linkTo="/admin/editorial"
        />

        <StatCard
          label="Published Blog Posts"
          value={stats?.totalBlogs}
          icon="edit_document"
          accent="blue"
        />

        <StatCard
          label="Community Reviews"
          value={stats?.totalCommunityReviews}
          icon="forum"
          accent="green"
        />

        <StatCard
          label="Discover Galleries"
          value={stats?.totalGalleries}
          icon="photo_library"
          accent="gold"
          linkTo="/admin/editorial"
        />

        {/* Pending items — clickable shortcuts to moderation */}
        {!isEditor && (
          <>
            <StatCard
              label="Blogs Pending Review"
              value={stats?.pendingBlogs}
              icon="pending_actions"
              accent={stats?.pendingBlogs && stats.pendingBlogs > 0 ? 'red' : 'green'}
              linkTo="/admin/moderation"
            />
            <StatCard
              label="Reviews Pending Review"
              value={stats?.pendingReviews}
              icon="hourglass_top"
              accent={stats?.pendingReviews && stats.pendingReviews > 0 ? 'red' : 'green'}
              linkTo="/admin/moderation"
            />
          </>
        )}
      </div>

      {/* Quick Actions Panel */}
      <div className="glass-card rounded-xl p-8 border border-white/10 space-y-6">
        <h2 className="font-display text-heading-md text-white uppercase tracking-wider">
          Quick Actions
        </h2>
        <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-4">
          <Link
            to="/admin/editorial"
            className="flex items-center gap-3 p-4 rounded-xl bg-primary/10 border border-primary/20 hover:border-primary/40 hover:bg-primary/15 transition-all group"
          >
            <span className="material-symbols-outlined text-primary text-xl">edit_note</span>
            <div>
              <div className="text-white text-sm font-bold group-hover:text-primary transition-colors">Manage Galleries</div>
              <div className="text-on-surface-variant text-[10px]">Edit Discover collections</div>
            </div>
          </Link>
          <Link
            to="/admin/editorial"
            className="flex items-center gap-3 p-4 rounded-xl bg-white/5 border border-white/10 hover:border-white/20 hover:bg-white/8 transition-all group"
          >
            <span className="material-symbols-outlined text-on-surface-variant text-xl group-hover:text-white transition-colors">reviews</span>
            <div>
              <div className="text-white text-sm font-bold">Write Critic Review</div>
              <div className="text-on-surface-variant text-[10px]">Publish certified critic review</div>
            </div>
          </Link>
          {!isEditor && (
            <>
              <Link
                to="/admin/moderation"
                className="flex items-center gap-3 p-4 rounded-xl bg-white/5 border border-white/10 hover:border-white/20 hover:bg-white/8 transition-all group"
              >
                <span className="material-symbols-outlined text-on-surface-variant text-xl group-hover:text-white transition-colors">shield_check</span>
                <div>
                  <div className="text-white text-sm font-bold">Moderation Queue</div>
                  <div className="text-on-surface-variant text-[10px]">Review pending submissions</div>
                </div>
              </Link>
              <Link
                to="/admin/users"
                className="flex items-center gap-3 p-4 rounded-xl bg-white/5 border border-white/10 hover:border-white/20 hover:bg-white/8 transition-all group"
              >
                <span className="material-symbols-outlined text-on-surface-variant text-xl group-hover:text-white transition-colors">manage_accounts</span>
                <div>
                  <div className="text-white text-sm font-bold">User Management</div>
                  <div className="text-on-surface-variant text-[10px]">Manage roles and permissions</div>
                </div>
              </Link>
            </>
          )}
        </div>
      </div>

      {/* Overview description */}
      <div className="glass-card rounded-xl p-8 border border-white/10 space-y-4">
        <h2 className="font-display text-heading-md text-white uppercase tracking-wider">
          {isEditor ? 'Editorial Role Overview' : 'Curation Overview'}
        </h2>
        <p className="text-on-surface-variant text-sm leading-relaxed max-w-2xl">
          {isEditor
            ? 'As an Editor, you have full control over Discover Galleries and Certified Critic Reviews. You can also view the moderation queue. To promote users or resolve moderation items, contact a site Administrator.'
            : 'Use the left navigation sidebar to curate resources. You can manage editorial articles, critics reviews, user roles, or review the moderation queue. Changes are reflected in real-time on the main user interface.'
          }
        </p>
      </div>
    </div>
  );
};

export default Dashboard;
