import React, { useEffect, useState } from 'react';
import { apiClient } from '@/api/apiClient';
import PageHeader from '@/components/ui/PageHeader';
import LoadingSkeleton from '@/components/states/LoadingSkeleton';
import GoldButton from '@/components/ui/GoldButton';
import { useUIStore } from '@/store/uiStore';

interface Blog {
  _id: string;
  title: string;
  imageUrl: string;
  date: string;
  author: {
    name: string;
    avatarUrl: string;
  };
  content: string;
  category: string;
  readTime: string;
}

export const BlogManagement: React.FC = () => {
  const showToast = useUIStore((state) => state.showToast);
  const [blogs, setBlogs] = useState<Blog[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [editingBlog, setEditingBlog] = useState<Blog | null>(null);

  // Form states
  const [title, setTitle] = useState('');
  const [imageUrl, setImageUrl] = useState('');
  const [category, setCategory] = useState('');
  const [readTime, setReadTime] = useState('');
  const [content, setContent] = useState('');
  const [authorName, setAuthorName] = useState('');
  const [authorAvatar, setAuthorAvatar] = useState('');

  const [formOpen, setFormOpen] = useState(false);

  const fetchBlogs = async () => {
    try {
      const response = await apiClient.get('/blogs');
      const data = response.data;
      setBlogs(Array.isArray(data) ? data : data.blogs || []);
    } catch (err: any) {
      setError('Failed to load curated articles.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchBlogs();
  }, []);

  const resetForm = () => {
    setTitle('');
    setImageUrl('');
    setCategory('');
    setReadTime('');
    setContent('');
    setAuthorName('');
    setAuthorAvatar('');
    setEditingBlog(null);
    setFormOpen(false);
  };

  const handleEditClick = (blog: Blog) => {
    setEditingBlog(blog);
    setTitle(blog.title);
    setImageUrl(blog.imageUrl);
    setCategory(blog.category);
    setReadTime(blog.readTime);
    setContent(blog.content);
    setAuthorName(blog.author.name);
    setAuthorAvatar(blog.author.avatarUrl);
    setFormOpen(true);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const payload = {
      title,
      imageUrl: imageUrl || 'https://lh3.googleusercontent.com/aida-public/AB6AXuCUl6ISlZVXuMs27RHp459JpdkD1u3lTeH9C7Y6JUb6MFURpXW0T2V3zeMtTkft4SQuPwXiZd5pQyCylsKKKnFXqgeqUcqLoROok6ulhB74-OfRBgZAWCzGF9xpqJI9Lqiz-wdJS99mKtQSss0O1r2pNddpQfMIBcDng6wVe_vqb_WK7Ec07D6T45ZykhXBLsGvzCVjMaGTaZbukE5B0fVOq4NLoXSoUtPrPZDBg1BE2vP9hKO61KFV2HP0F7aGxEukJpusByTfMJZZ',
      category: category.toUpperCase() || 'EDITORIAL',
      readTime: readTime || '5 min read',
      content,
      date: new Date().toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' }),
      author: {
        name: authorName || 'Sarah Jenkins',
        avatarUrl: authorAvatar || 'https://www.gstatic.com/labs-code/stitch/stitch-placeholder-300x300.svg',
      },
    };

    try {
      if (editingBlog) {
        const response = await apiClient.put(`/blogs/${editingBlog._id}`, payload);
        setBlogs((prev) => prev.map((b) => (b._id === editingBlog._id ? response.data : b)));
      } else {
        const response = await apiClient.post('/blogs', payload);
        setBlogs((prev) => [response.data, ...prev]);
      }
      resetForm();
    } catch (err: any) {
      showToast(err.response?.data?.message || 'Error saving article.', 'error');
    }
  };

  const handleDelete = async (id: string) => {
    if (!window.confirm('Are you sure you want to delete this curated article?')) return;
    try {
      await apiClient.delete(`/blogs/${id}`);
      setBlogs((prev) => prev.filter((b) => b._id !== id));
    } catch (err: any) {
      showToast('Failed to delete article.', 'error');
    }
  };

  if (loading) {
    return <LoadingSkeleton type="text" />;
  }

  return (
    <div className="space-y-8 pb-32">
      <div className="flex justify-between items-end">
        <PageHeader
          title="Curate Blog Hub"
          subtitle="Publish or edit editorial movie articles displayed on the blogs page"
        />
        {!formOpen && (
          <GoldButton icon="add" onClick={() => setFormOpen(true)}>
            New Article
          </GoldButton>
        )}
      </div>

      {formOpen && (
        <form onSubmit={handleSubmit} className="glass-card rounded-xl p-8 border border-outline-variant/30 space-y-6">
          <h3 className="font-display text-heading-sm text-on-surface uppercase border-b border-outline-variant/20 pb-4">
            {editingBlog ? 'Edit Curated Article' : 'Write New Article'}
          </h3>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            <div className="md:col-span-2 space-y-2">
              <label className="text-xs font-semibold text-on-surface-variant font-label-caps uppercase">Article Title</label>
              <input
                type="text"
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                className="w-full bg-surface-container-low border border-outline-variant/40 rounded-xl px-4 py-3 text-sm text-on-surface outline-none focus:border-primary/50"
                placeholder="e.g. Cinematic Lighting Secrets of Volumetric Sets"
                required
              />
            </div>
            <div className="space-y-2">
              <label className="text-xs font-semibold text-on-surface-variant font-label-caps uppercase">Cover Image URL</label>
              <input
                type="text"
                value={imageUrl}
                onChange={(e) => setImageUrl(e.target.value)}
                className="w-full bg-surface-container-low border border-outline-variant/40 rounded-xl px-4 py-3 text-sm text-on-surface outline-none focus:border-primary/50"
                placeholder="https://..."
              />
            </div>

            <div className="space-y-2">
              <label className="text-xs font-semibold text-on-surface-variant font-label-caps uppercase">Category</label>
              <input
                type="text"
                value={category}
                onChange={(e) => setCategory(e.target.value)}
                className="w-full bg-surface-container-low border border-outline-variant/40 rounded-xl px-4 py-3 text-sm text-on-surface outline-none focus:border-primary/50"
                placeholder="e.g. CINEMATOGRAPHY"
                required
              />
            </div>
            <div className="space-y-2">
              <label className="text-xs font-semibold text-on-surface-variant font-label-caps uppercase">Estimated Read Time</label>
              <input
                type="text"
                value={readTime}
                onChange={(e) => setReadTime(e.target.value)}
                className="w-full bg-surface-container-low border border-outline-variant/40 rounded-xl px-4 py-3 text-sm text-on-surface outline-none focus:border-primary/50"
                placeholder="e.g. 5 min read"
                required
              />
            </div>
            <div className="space-y-2" />

            <div className="space-y-2">
              <label className="text-xs font-semibold text-on-surface-variant font-label-caps uppercase">Author Name</label>
              <input
                type="text"
                value={authorName}
                onChange={(e) => setAuthorName(e.target.value)}
                className="w-full bg-surface-container-low border border-outline-variant/40 rounded-xl px-4 py-3 text-sm text-on-surface outline-none focus:border-primary/50"
                placeholder="Sarah Jenkins"
                required
              />
            </div>
            <div className="md:col-span-2 space-y-2">
              <label className="text-xs font-semibold text-on-surface-variant font-label-caps uppercase">Author Avatar URL</label>
              <input
                type="text"
                value={authorAvatar}
                onChange={(e) => setAuthorAvatar(e.target.value)}
                className="w-full bg-surface-container-low border border-outline-variant/40 rounded-xl px-4 py-3 text-sm text-on-surface outline-none focus:border-primary/50"
                placeholder="https://..."
              />
            </div>

            <div className="md:col-span-3 space-y-2">
              <label className="text-xs font-semibold text-on-surface-variant font-label-caps uppercase">Article Content</label>
              <textarea
                value={content}
                onChange={(e) => setContent(e.target.value)}
                rows={8}
                className="w-full bg-surface-container-low border border-outline-variant/40 rounded-xl px-4 py-3 text-sm text-on-surface outline-none focus:border-primary/50 resize-y"
                placeholder="Write full article here..."
                required
              />
            </div>
          </div>

          <div className="flex gap-4">
            <GoldButton type="submit">
              {editingBlog ? 'Save Curation' : 'Publish Article'}
            </GoldButton>
            <button
              type="button"
              onClick={resetForm}
              className="px-6 py-2.5 bg-surface-container-high/50 border border-outline-variant/30 hover:border-outline-variant/60 text-on-surface rounded-xl text-sm font-semibold transition"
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

      <div className="glass-card rounded-xl border border-outline-variant/30 overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse text-sm">
            <thead>
              <tr className="bg-surface-container-high/50 border-b border-outline-variant/30 text-on-surface-variant font-semibold">
                <th className="p-4 uppercase tracking-wider text-xs">Title</th>
                <th className="p-4 uppercase tracking-wider text-xs">Author</th>
                <th className="p-4 uppercase tracking-wider text-xs">Category</th>
                <th className="p-4 uppercase tracking-wider text-xs">Read Time</th>
                <th className="p-4 uppercase tracking-wider text-xs text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-outline-variant/20">
              {blogs.map((b) => (
                <tr key={b._id} className="hover:bg-surface-container-high/40 transition">
                  <td className="p-4 text-on-surface font-medium truncate max-w-xs">{b.title}</td>
                  <td className="p-4 text-on-surface-variant">{b.author.name}</td>
                  <td className="p-4">
                    <span className="bg-surface-container-high/60 border border-outline-variant/30 text-on-surface-variant px-2.5 py-0.5 rounded text-[10px] uppercase font-semibold">
                      {b.category}
                    </span>
                  </td>
                  <td className="p-4 text-on-surface-variant">{b.readTime}</td>
                  <td className="p-4 text-right space-x-2">
                    <button
                      onClick={() => handleEditClick(b)}
                      className="px-3 py-1.5 rounded-lg border border-outline-variant/30 hover:border-primary/50 text-xs font-semibold uppercase tracking-wider hover:text-primary transition"
                    >
                      Edit
                    </button>
                    <button
                      onClick={() => handleDelete(b._id)}
                      className="px-3 py-1.5 rounded-lg border border-red-500/20 hover:border-red-500/50 text-xs font-semibold uppercase tracking-wider text-red-400 transition"
                    >
                      Delete
                    </button>
                  </td>
                </tr>
              ))}
              {blogs.length === 0 && (
                <tr>
                  <td colSpan={5} className="p-8 text-center text-on-surface-variant">
                    No articles published. Publish one above!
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

export default BlogManagement;
