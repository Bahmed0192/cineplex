import React, { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { apiClient } from '@/api/apiClient';
import GoldButton from '@/components/ui/GoldButton';
import PageHeader from '@/components/ui/PageHeader';

interface DiscoverGallery {
  _id: string;
  title: string;
  description: string;
  badge: string;
  imageUrl: string;
  tmdbGenreId: string;
  order: number;
  status: 'draft' | 'published';
}

// --- TEMPORARY EMPTY-STATE FALLBACK ---
// These static mock galleries are shown ONLY when the API returns zero published galleries.
// They serve as placeholder data until real galleries have been created by an editor.
// TODO: Remove this once editorial galleries are published.
const STATIC_FALLBACK_GALLERIES: DiscoverGallery[] = [
  {
    _id: '878',
    title: 'Cyberpunk & Neon Aesthetics',
    description: 'Luminous circuitry, foggy night skylines, and retro-futuristic audio synthesis.',
    badge: 'SCI-FI',
    imageUrl: 'https://images.unsplash.com/photo-1578894381163-e72c17f2d45f?auto=format&fit=crop&w=800&h=450&q=80',
    tmdbGenreId: '878',
    order: 0,
    status: 'published',
  },
  {
    _id: '53',
    title: 'Noir Legends & Detectives',
    description: 'High-contrast shadows, rain-soaked streets, and gravel-voiced detectives.',
    badge: 'THRILLER',
    imageUrl: 'https://images.unsplash.com/photo-1534447677768-be436bb09401?auto=format&fit=crop&w=800&h=450&q=80',
    tmdbGenreId: '53',
    order: 1,
    status: 'published',
  },
  {
    _id: '99',
    title: 'Science & Cosmos Chronicles',
    description: 'The absolute silence of vacuum, glowing stars, and voyages into deep space.',
    badge: 'DOCUMENTARY',
    imageUrl: 'https://images.unsplash.com/photo-1451187580459-43490279c0fa?auto=format&fit=crop&w=800&h=450&q=80',
    tmdbGenreId: '99',
    order: 2,
    status: 'published',
  },
  {
    _id: '18',
    title: 'Minimalist Indie Masterpieces',
    description: 'Subtle human dramas, gorgeous film grains, and heartfelt local narratives.',
    badge: 'DRAMA',
    imageUrl: 'https://images.unsplash.com/photo-1489599849927-2ee91cede3ba?auto=format&fit=crop&w=800&h=450&q=80',
    tmdbGenreId: '18',
    order: 3,
    status: 'published',
  }
];
// --- END FALLBACK ---

const GALLERY_ACCENT_COLORS: Record<string, string> = {
  '878': 'rgba(212, 175, 55, 0.15)',
  '53': 'rgba(255, 255, 255, 0.05)',
  '99': 'rgba(212, 175, 55, 0.08)',
  '18': 'rgba(255, 255, 255, 0.08)',
};

export const Discover: React.FC = () => {
  const navigate = useNavigate();
  const [galleries, setGalleries] = useState<DiscoverGallery[]>([]);
  const [loading, setLoading] = useState(true);
  const [usingFallback, setUsingFallback] = useState(false);

  useEffect(() => {
    const fetchGalleries = async () => {
      try {
        const res = await apiClient.get('/discover-galleries');
        const data: DiscoverGallery[] = res.data || [];
        if (data.length > 0) {
          setGalleries(data);
          setUsingFallback(false);
        } else {
          // No real galleries exist yet — use static fallback (removable once editorial galleries are created)
          setGalleries(STATIC_FALLBACK_GALLERIES);
          setUsingFallback(true);
        }
      } catch {
        // On API error also use fallback
        setGalleries(STATIC_FALLBACK_GALLERIES);
        setUsingFallback(true);
      } finally {
        setLoading(false);
      }
    };

    fetchGalleries();
  }, []);

  if (loading) {
    return (
      <div className="max-w-container mx-auto px-5 md:px-16 py-12">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
          {[1, 2, 3].map((i) => (
            <div key={i} className="shimmer h-[320px] rounded-xl animate-pulse" />
          ))}
        </div>
      </div>
    );
  }

  return (
    <div className="max-w-container mx-auto px-5 md:px-16 py-12 space-y-12 pb-32">
      <PageHeader
        title="Discover Curated Galleries"
        subtitle="Theme-based cinematic collections handpicked by editorial curators"
      />

      <div className={`grid gap-8 ${
        galleries.length <= 2
          ? 'max-w-4xl mx-auto grid-cols-1 md:grid-cols-2 justify-center'
          : 'grid-cols-1 md:grid-cols-2 lg:grid-cols-3'
      }`}>
        {galleries.map((col) => {
          const accentColor = GALLERY_ACCENT_COLORS[col.tmdbGenreId] || 'rgba(212, 175, 55, 0.10)';
          return (
            <div
              key={col._id}
              className="relative group rounded-xl overflow-hidden border border-white/10 h-[320px] shadow-2xl cursor-pointer"
              onClick={() => navigate(`/genre/${col.tmdbGenreId}`)}
            >
              {/* Background Image */}
              <img
                className="absolute inset-0 w-full h-full object-cover transition-transform duration-700 group-hover:scale-105"
                src={col.imageUrl}
                alt={col.title}
                loading="lazy"
              />
              {/* Dark glassmorphic gradient overlay */}
              <div className="absolute inset-0 bg-gradient-to-t from-[#0A0F1E] via-[#0A0F1E]/50 to-transparent" />
              <div
                className="absolute inset-0 transition-opacity duration-500 opacity-20 group-hover:opacity-40"
                style={{ background: accentColor }}
              />

              <div className="absolute bottom-6 left-6 right-6 flex flex-col justify-end gap-2 z-10">
                <span className="bg-primary/20 text-primary border border-primary/30 px-3 py-0.5 rounded-full text-[10px] tracking-wider uppercase font-semibold w-max font-label-caps">
                  {col.badge}
                </span>
                <h3 className="font-display text-display-sm text-white group-hover:text-primary transition-colors">
                  {col.title}
                </h3>
                <p className="text-on-surface-variant text-sm line-clamp-2 max-w-md">
                  {col.description}
                </p>
                <div className="pt-2 opacity-0 group-hover:opacity-100 transition-opacity duration-300">
                  <GoldButton className="py-2 px-5 text-xs">
                    EXPLORE COLLECTION
                  </GoldButton>
                </div>
              </div>
            </div>
          );
        })}

        {/* Curation Coming Soon Placeholder Card */}
        <div className="relative rounded-xl border border-dashed border-white/15 h-[320px] flex flex-col items-center justify-center p-8 text-center bg-white/2">
          <span className="material-symbols-outlined text-4xl text-primary/50 mb-3 animate-pulse">auto_awesome</span>
          <h3 className="font-display text-heading-sm text-white/70 uppercase tracking-wider">More Galleries Coming</h3>
          <p className="text-on-surface-variant text-xs mt-2 max-w-xs leading-relaxed">
            Our editorial film critics are hard at work assembling fresh thematic cinema collections. Stay tuned!
          </p>
        </div>
      </div>

      {/* Debug hint in dev — only shown if using fallback (remove or keep as is) */}
      {usingFallback && (
        <p className="text-[9px] text-on-surface-variant/30 text-center uppercase tracking-widest">
          Showing editorial placeholder galleries — create real galleries in the Admin Editorial panel.
        </p>
      )}
    </div>
  );
};

export default Discover;
