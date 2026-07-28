import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { getCuratedBlogs } from '@/api/curation';
import type { BackendBlog } from '@/api/curation';
import LoadingSkeleton from '@/components/states/LoadingSkeleton';
import PageHeader from '@/components/ui/PageHeader';
import GoldButton from '@/components/ui/GoldButton';
import { useAuthStore } from '@/store/authStore';

export const BlogHub: React.FC = () => {
  const [blogs, setBlogs] = useState<BackendBlog[]>([]);
  const [loading, setLoading] = useState(true);
  const [visibleCount, setVisibleCount] = useState(6);
  const isAuthenticated = useAuthStore((state) => state.isAuthenticated);

  useEffect(() => {
    const fetchBlogs = async () => {
      try {
        const data = await getCuratedBlogs();
        const parsed = Array.isArray(data) ? data : (data as any).blogs || [];
        setBlogs(parsed);
      } catch (err) {
        console.error(err);
      } finally {
        setLoading(false);
      }
    };
    fetchBlogs();
  }, []);

  if (loading) {
    return (
      <div className="max-w-container mx-auto px-5 md:px-16 py-12 space-y-12">
        <LoadingSkeleton type="grid" count={3} />
      </div>
    );
  }

  const featured = blogs[0];
  const secondary = blogs.slice(1);
  const visibleSecondary = secondary.slice(0, visibleCount);
  const hasMore = secondary.length > visibleCount;
  
  const isSparse = secondary.length < 3;

  return (
    <div className="max-w-container mx-auto px-5 md:px-16 py-12 space-y-12 pb-32">
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-end gap-4 pb-4 border-b border-outline-variant/30">
        <PageHeader
          title="Editorial Hub"
          subtitle="Deep dives into cinematography, production technology, and filmmaker profiles"
        />
        {isAuthenticated && (
          <Link to="/write-blog">
            <GoldButton icon="edit" className="w-full sm:w-auto">
              WRITE A BLOG POST
            </GoldButton>
          </Link>
        )}
      </div>

      {/* Featured Article Card */}
      {featured ? (
        <Link to={`/blog/${featured._id}`} className="group relative block h-[380px] md:h-[450px] rounded-xl overflow-hidden border border-outline-variant/20 shadow-2xl cursor-pointer">
          <img
            className="absolute inset-0 w-full h-full object-cover transition-transform duration-750 group-hover:scale-102"
            src={featured.imageUrl}
            alt={featured.title}
          />
          <div className="absolute inset-0 bg-gradient-to-t from-black via-black/40 to-transparent" />
          <div className="absolute bottom-6 left-6 right-6 space-y-3 z-10">
            <span className="bg-primary/20 text-primary border border-primary/30 px-3 py-1 rounded-full text-[10px] tracking-wider uppercase font-semibold w-max font-label-caps">
              FEATURED STORY
            </span>
            <h2 className="font-display text-display-sm md:text-display-md text-white group-hover:text-primary transition-colors uppercase leading-none">
              {featured.title}
            </h2>
            <p className="text-on-surface-variant text-xs md:text-sm max-w-2xl line-clamp-2">
              {featured.content}
            </p>
            <div className="flex items-center gap-4 text-[10px] md:text-xs text-on-surface-variant pt-2">
              <span>By {featured.author.name}</span>
              <span>•</span>
              <span>{featured.date}</span>
              <span>•</span>
              <span>{featured.readTime}</span>
            </div>
          </div>
        </Link>
      ) : (
        <div className="glass-card rounded-xl p-12 text-center text-on-surface-variant border border-outline-variant/30 max-w-md mx-auto">
          No articles are currently published. Check back soon!
        </div>
      )}


      {/* Standard Articles Grid */}
      {featured && (
        <div className="space-y-8">
          <div className="border-b border-outline-variant/30 pb-3">
            <h3 className="font-display text-heading-sm text-on-surface uppercase tracking-wider">Latest Stories</h3>
          </div>
          
          <div className={`grid gap-8 ${
            isSparse
              ? 'max-w-4xl mx-auto grid-cols-1 md:grid-cols-2 justify-center'
              : 'grid-cols-1 md:grid-cols-2 lg:grid-cols-3'
          }`}>
            {visibleSecondary.map((blog) => (
              <Link to={`/blog/${blog._id}`} key={blog._id} className="group glass-card rounded-xl overflow-hidden border border-outline-variant/20 flex flex-col cursor-pointer hover:border-outline-variant/50 transition-all duration-300">
                <div className="h-48 overflow-hidden relative">
                  <img
                    className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-105"
                    src={blog.imageUrl}
                    alt={blog.title}
                    loading="lazy"
                  />
                  <span className="absolute top-4 left-4 bg-surface-container-highest/90 backdrop-blur-md text-primary text-[10px] px-2.5 py-0.5 rounded font-semibold tracking-wider font-label-caps border border-outline-variant/20 uppercase">
                    {blog.category}
                  </span>
                </div>
                
                <div className="p-6 flex-grow flex flex-col justify-between gap-4">
                  <div className="space-y-2">
                    <h3 className="text-on-surface font-title-md text-base group-hover:text-primary transition-colors line-clamp-2 font-semibold">
                      {blog.title}
                    </h3>
                    <p className="text-on-surface-variant text-xs leading-relaxed line-clamp-3">
                      {blog.content}
                    </p>
                  </div>
                  
                  <div className="flex items-center gap-3 pt-2 text-[11px] text-on-surface-variant/60 border-t border-outline-variant/20">
                    <div className="w-6 h-6 rounded-full overflow-hidden border border-outline-variant/30">
                      <img className="w-full h-full object-cover" src={blog.author.avatarUrl} alt="" />
                    </div>
                    <span>{blog.author.name}</span>
                    <span>•</span>
                    <span>{blog.readTime}</span>
                  </div>
                </div>
              </Link>
            ))}

            {/* Editorial Hub Coming Soon Placeholder Card */}
            {blogs.length < 4 && (
              <div className="rounded-xl border border-dashed border-outline-variant/30 p-8 flex flex-col items-center justify-center text-center bg-surface-container-lowest/50 min-h-[300px]">
                <span className="material-symbols-outlined text-3xl text-primary/45 mb-2">article</span>
                <h4 className="font-display text-base text-on-surface-variant uppercase tracking-wider">Analysis Pending</h4>
                <p className="text-on-surface-variant text-xs mt-2 max-w-xs leading-relaxed">
                  Our film editors are drafting cinematographic case studies and exclusive director interviews. More pieces coming soon!
                </p>
              </div>
            )}
          </div>

          {/* Load More Button */}
          {hasMore && (
            <div className="flex justify-center pt-4">
              <GoldButton onClick={() => setVisibleCount((prev) => prev + 6)}>
                LOAD MORE ARTICLES
              </GoldButton>
            </div>
          )}
        </div>
      )}
    </div>
  );
};

export default BlogHub;
