import React from 'react';
import { Link, NavLink, Outlet } from 'react-router-dom';
import ProtectedRoute from '@/components/layout/ProtectedRoute';
import ToastContainer from '@/components/ui/Toast';

import { useAuthStore } from '@/store/authStore';

export const AdminLayout: React.FC = () => {
  const { user } = useAuthStore();
  const role = user?.role || 'user';

  const adminLinks = [
    { path: '/admin', label: 'Dashboard', icon: 'dashboard', end: true, allowed: ['admin', 'editor'] },
    { path: '/admin/users', label: 'User Accounts', icon: 'group', allowed: ['admin'] },
    { path: '/admin/curation', label: 'Curated Content', icon: 'auto_awesome', allowed: ['admin'] },
    { path: '/admin/reviews', label: 'Curate Reviews', icon: 'rate_review', allowed: ['admin'] },
    { path: '/admin/blogs', label: 'Curate Blogs', icon: 'edit_document', allowed: ['admin'] },
    { path: '/admin/moderation', label: 'Moderation Queue', icon: 'gavel', allowed: ['admin', 'editor'] },
    { path: '/admin/editorial', label: 'Editorial Panel', icon: 'border_color', allowed: ['admin', 'editor'] },
  ].filter(link => link.allowed.includes(role));

  return (
    <ProtectedRoute allowedRoles={['admin', 'editor']}>
      <div className="min-h-screen bg-background text-on-surface flex flex-col md:flex-row">
        {/* Sidebar Nav */}
        <aside className="w-full md:w-64 bg-surface-container-lowest border-b md:border-b-0 md:border-r border-outline-variant/30 p-6 flex flex-col gap-8 flex-shrink-0">
          <div className="flex items-center justify-between md:justify-start gap-4">
            <Link to="/" className="font-display text-display-sm tracking-widest text-primary uppercase">CINEPLEX</Link>
            <span className="bg-primary/10 text-primary border border-primary/20 px-2 py-0.5 rounded text-[10px] tracking-wider uppercase font-semibold font-label-caps">
              {role === 'admin' ? 'ADMIN' : 'EDITOR'}
            </span>
          </div>

          <nav className="flex md:flex-col gap-2 overflow-x-auto no-scrollbar md:overflow-x-visible pb-2 md:pb-0">
            {adminLinks.map((link) => (
              <NavLink
                key={link.path}
                to={link.path}
                end={link.end}
                className={({ isActive }) =>
                  `flex items-center gap-3 px-4 py-3 rounded-xl text-sm font-semibold tracking-wide uppercase transition whitespace-nowrap ${
                    isActive
                      ? 'bg-primary text-on-primary font-bold shadow-lg'
                      : 'text-on-surface-variant hover:bg-surface-container-high/60 hover:text-on-surface'
                  }`
                }
              >
                <span className="material-symbols-outlined text-base">{link.icon}</span>
                {link.label}
              </NavLink>
            ))}
          </nav>

          <div className="hidden md:block mt-auto pt-6 border-t border-outline-variant/20">
            <Link to="/" className="flex items-center gap-3 px-4 py-2.5 rounded-xl text-xs font-semibold text-on-surface-variant hover:text-on-surface hover:bg-surface-container-high/60 transition">
              <span className="material-symbols-outlined text-sm">arrow_back</span>
              Back to Site
            </Link>
          </div>
        </aside>

        {/* Admin Content Area */}
        <main className="flex-grow p-6 md:p-10 max-w-container mx-auto w-full overflow-x-hidden">
          <Outlet />
        </main>
        <ToastContainer />
      </div>
    </ProtectedRoute>
  );
};

export default AdminLayout;
