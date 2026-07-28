import React, { useEffect, useState } from 'react';
import { apiClient } from '@/api/apiClient';
import PageHeader from '@/components/ui/PageHeader';
import LoadingSkeleton from '@/components/states/LoadingSkeleton';
import { useAuthStore } from '@/store/authStore';
import { useUIStore } from '@/store/uiStore';

interface User {
  _id: string;
  name: string;
  email: string;
  role: 'user' | 'editor' | 'admin';
  disabled: boolean;
  avatarUrl: string;
}

export const UserManagement: React.FC = () => {
  const { user: currentUser } = useAuthStore();
  const showToast = useUIStore((state) => state.showToast);
  const [users, setUsers] = useState<User[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [searchQuery, setSearchQuery] = useState('');

  const fetchUsers = async () => {
    try {
      const response = await apiClient.get('/admin/users');
      setUsers(response.data);
    } catch (err: any) {
      setError(err.response?.data?.message || 'Failed to load user accounts.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchUsers();
  }, []);

  const handleRoleChange = async (id: string, nextRole: 'user' | 'editor' | 'admin') => {
    try {
      await apiClient.patch(`/admin/users/${id}`, { role: nextRole });
      setUsers((prev) =>
        prev.map((u) => (u._id === id ? { ...u, role: nextRole } : u))
      );
    } catch (err: any) {
      showToast(err.response?.data?.message || 'Failed to update user role.', 'error');
    }
  };

  const handleStatusToggle = async (id: string, currentDisabled: boolean) => {
    const nextDisabled = !currentDisabled;
    try {
      await apiClient.patch(`/admin/users/${id}`, { disabled: nextDisabled });
      setUsers((prev) =>
        prev.map((u) => (u._id === id ? { ...u, disabled: nextDisabled } : u))
      );
    } catch (err: any) {
      showToast(err.response?.data?.message || 'Failed to toggle account status.', 'error');
    }
  };

  const filteredUsers = users.filter(
    (u) =>
      u.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
      u.email.toLowerCase().includes(searchQuery.toLowerCase())
  );

  if (loading) {
    return (
      <div className="space-y-6">
        <LoadingSkeleton type="text" />
      </div>
    );
  }

  return (
    <div className="space-y-8 pb-32">
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-end gap-4">
        <PageHeader
          title="User Accounts"
          subtitle="Promote roles or suspend/disable account login permissions"
        />
        <div className="relative w-full sm:w-64">
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="w-full bg-surface-container border border-outline-variant/40 rounded-full px-5 py-2 text-sm text-on-surface focus:border-primary/50 outline-none pr-10"
            placeholder="Search by name or email..."
          />
          <span className="material-symbols-outlined absolute right-4 top-1/2 -translate-y-1/2 text-on-surface-variant text-sm">search</span>
        </div>
      </div>

      {error && (
        <div className="bg-red-500/10 border border-red-500/20 text-red-400 p-4 rounded-xl">
          {error}
        </div>
      )}

      <div className="glass-card rounded-xl border border-outline-variant/30 overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse text-sm">
            <thead>
              <tr className="bg-surface-container-high/50 border-b border-outline-variant/30 text-on-surface-variant font-semibold">
                <th className="p-4 uppercase tracking-wider text-xs">Profile</th>
                <th className="p-4 uppercase tracking-wider text-xs">Email</th>
                <th className="p-4 uppercase tracking-wider text-xs">Role</th>
                <th className="p-4 uppercase tracking-wider text-xs">Status</th>
                <th className="p-4 uppercase tracking-wider text-xs text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-outline-variant/20">
              {filteredUsers.map((user) => (
                <tr key={user._id} className="hover:bg-surface-container-high/40 transition">
                  <td className="p-4 flex items-center gap-3">
                    <img
                      src={user.avatarUrl}
                      alt={user.name}
                      className="w-8 h-8 rounded-full object-cover border border-outline-variant/30"
                    />
                    <span className="text-on-surface font-medium">{user.name}</span>
                  </td>
                  <td className="p-4 text-on-surface-variant">{user.email}</td>
                  <td className="p-4">
                    <span className={`px-2.5 py-0.5 rounded text-[10px] uppercase font-semibold ${
                      user.role === 'admin' 
                        ? 'bg-primary/20 text-primary border border-primary/20' 
                        : 'bg-surface-container-high/60 text-on-surface-variant border border-outline-variant/30'
                    }`}>
                      {user.role}
                    </span>
                  </td>
                  <td className="p-4">
                    <span className={`px-2.5 py-0.5 rounded text-[10px] uppercase font-semibold ${
                      user.disabled 
                        ? 'bg-red-500/20 text-red-400 border border-red-500/20' 
                        : 'bg-green-500/20 text-green-400 border border-green-500/20'
                    }`}>
                      {user.disabled ? 'Suspended' : 'Active'}
                    </span>
                  </td>
                  <td className="p-4 text-right space-x-2">
                    <select
                      value={user.role}
                      disabled={user._id === currentUser?.id}
                      onChange={(e) => handleRoleChange(user._id, e.target.value as any)}
                      className="bg-surface-container border border-outline-variant/40 rounded-lg px-2.5 py-1 text-xs text-on-surface outline-none focus:border-primary/50 cursor-pointer disabled:opacity-50"
                    >
                      <option value="user">User</option>
                      <option value="editor">Editor</option>
                      <option value="admin">Admin</option>
                    </select>
                    <button
                      onClick={() => handleStatusToggle(user._id, user.disabled)}
                      disabled={user._id === currentUser?.id}
                      className={`px-3 py-1.5 rounded-lg border text-xs font-semibold uppercase tracking-wider transition disabled:opacity-50 ${
                        user.disabled 
                          ? 'border-green-500/20 hover:border-green-500/50 text-green-400' 
                          : 'border-red-500/20 hover:border-red-500/50 text-red-400'
                      }`}
                    >
                      {user.disabled ? 'Activate' : 'Suspend'}
                    </button>
                  </td>
                </tr>
              ))}
              {filteredUsers.length === 0 && (
                <tr>
                  <td colSpan={5} className="p-8 text-center text-on-surface-variant">
                    No users found matching your search.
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

export default UserManagement;
