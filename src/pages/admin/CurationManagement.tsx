import React, { useEffect, useState } from 'react';
import { apiClient } from '@/api/apiClient';
import PageHeader from '@/components/ui/PageHeader';
import LoadingSkeleton from '@/components/states/LoadingSkeleton';
import GoldButton from '@/components/ui/GoldButton';

export const CurationManagement: React.FC = () => {
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');

  // Hero Movie Curation form state
  const [heroId, setHeroId] = useState('');
  const [heroTitle, setHeroTitle] = useState('');
  const [heroType, setHeroType] = useState<'movie' | 'tv'>('movie');
  
  // Cyberpunk Curation form state
  const [cyberpunkIds, setCyberpunkIds] = useState('');
  // Noir Curation form state
  const [noirIds, setNoirIds] = useState('');

  useEffect(() => {
    const fetchCuration = async () => {
      try {
        const res = await apiClient.get('/curation');
        
        // Find existing configurations
        const heroItem = res.data.find((item: any) => item.type === 'hero');
        if (heroItem) {
          setHeroId(heroItem.movieIds[0] || '');
          setHeroTitle(heroItem.title || '');
          setHeroType(heroItem.metadata?.mediaType || 'movie');
        }

        const cyberpunkItem = res.data.find((item: any) => item.type === 'cyberpunk');
        if (cyberpunkItem) {
          setCyberpunkIds(cyberpunkItem.movieIds.join(', '));
        }

        const noirItem = res.data.find((item: any) => item.type === 'noir');
        if (noirItem) {
          setNoirIds(noirItem.movieIds.join(', '));
        }
      } catch (err) {
        setError('Failed to load curation settings.');
      } finally {
        setLoading(false);
      }
    };

    fetchCuration();
  }, []);

  const handleSaveHero = async (e: React.FormEvent) => {
    e.preventDefault();
    setSuccess('');
    setError('');
    try {
      await apiClient.post('/curation', {
        type: 'hero',
        title: heroTitle,
        movieIds: heroId ? [heroId.trim()] : [],
        metadata: { mediaType: heroType }
      });
      setSuccess('Hero movie curation updated successfully.');
    } catch (err) {
      setError('Failed to save hero curation.');
    }
  };

  const handleSaveCollections = async (e: React.FormEvent) => {
    e.preventDefault();
    setSuccess('');
    setError('');
    try {
      const cyberpunkList = cyberpunkIds.split(',').map((id) => id.trim()).filter(Boolean);
      const noirList = noirIds.split(',').map((id) => id.trim()).filter(Boolean);

      await apiClient.post('/curation', {
        type: 'cyberpunk',
        title: 'Cyberpunk & Neon Aesthetics',
        movieIds: cyberpunkList,
      });

      await apiClient.post('/curation', {
        type: 'noir',
        title: 'Noir Legends & Detectives',
        movieIds: noirList,
      });

      setSuccess('Curated movie collections updated successfully.');
    } catch (err) {
      setError('Failed to save collections curation.');
    }
  };

  if (loading) {
    return <LoadingSkeleton type="text" />;
  }

  return (
    <div className="space-y-8 pb-32">
      <PageHeader
        title="Curate Homepage & Collections"
        subtitle="Manage featured homepage movie IDs and pins mapped from TMDB"
      />

      {success && (
        <div className="bg-green-500/10 border border-green-500/20 text-green-400 p-4 rounded-xl text-sm font-semibold">
          {success}
        </div>
      )}

      {error && (
        <div className="bg-red-500/10 border border-red-500/20 text-red-400 p-4 rounded-xl text-sm font-semibold">
          {error}
        </div>
      )}

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
        {/* Curate Hero Movie Form */}
        <form onSubmit={handleSaveHero} className="glass-card rounded-xl p-8 border border-white/10 space-y-6">
          <h3 className="font-display text-heading-sm text-white uppercase border-b border-white/5 pb-4">
            Curate Pinned Hero Movie
          </h3>
          <p className="text-xs text-on-surface-variant leading-relaxed">
            Specify a TMDB movie ID to pin as the main featured hero banner on the public Homepage. If empty, the homepage will default to the top trending title.
          </p>

          <div className="space-y-4">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div className="space-y-2">
                <label className="text-xs font-semibold text-on-surface-variant font-label-caps uppercase">TMDB Media ID</label>
                <input
                  type="text"
                  value={heroId}
                  onChange={(e) => setHeroId(e.target.value)}
                  className="w-full bg-surface-container-low border border-white/10 rounded-xl px-4 py-3 text-sm text-on-surface outline-none focus:border-primary/50"
                  placeholder="e.g. 27205"
                />
              </div>

              <div className="space-y-2">
                <label className="text-xs font-semibold text-on-surface-variant font-label-caps uppercase">Media Type</label>
                <select
                  value={heroType}
                  onChange={(e) => setHeroType(e.target.value as 'movie' | 'tv')}
                  className="w-full bg-surface-container-low border border-white/10 rounded-xl px-4 py-3 text-sm text-on-surface outline-none focus:border-primary/50 cursor-pointer"
                >
                  <option value="movie">Movie</option>
                  <option value="tv">TV / Series</option>
                </select>
              </div>
            </div>

            <div className="space-y-2">
              <label className="text-xs font-semibold text-on-surface-variant font-label-caps uppercase">Custom Display Headline (Optional)</label>
              <input
                type="text"
                value={heroTitle}
                onChange={(e) => setHeroTitle(e.target.value)}
                className="w-full bg-surface-container-low border border-white/10 rounded-xl px-4 py-3 text-sm text-on-surface outline-none focus:border-primary/50"
                placeholder="Custom title overlay"
              />
            </div>
          </div>

          <GoldButton type="submit" className="w-full justify-center py-3">
            Save Hero Curation
          </GoldButton>
        </form>

        {/* Curate Collections Form */}
        <form onSubmit={handleSaveCollections} className="glass-card rounded-xl p-8 border border-white/10 space-y-6">
          <h3 className="font-display text-heading-sm text-white uppercase border-b border-white/5 pb-4">
            Curate Theme Collections
          </h3>
          <p className="text-xs text-on-surface-variant leading-relaxed">
            Enter lists of TMDB movie IDs (comma-separated) to populate custom curated galleries displayed in discover feeds.
          </p>

          <div className="space-y-4">
            <div className="space-y-2">
              <label className="text-xs font-semibold text-on-surface-variant font-label-caps uppercase">Cyberpunk & Neon Aesthetics IDs</label>
              <input
                type="text"
                value={cyberpunkIds}
                onChange={(e) => setCyberpunkIds(e.target.value)}
                className="w-full bg-surface-container-low border border-white/10 rounded-xl px-4 py-3 text-sm text-on-surface outline-none focus:border-primary/50"
                placeholder="e.g. 878, 103, 1982"
              />
            </div>

            <div className="space-y-2">
              <label className="text-xs font-semibold text-on-surface-variant font-label-caps uppercase">Noir Legends & Detectives IDs</label>
              <input
                type="text"
                value={noirIds}
                onChange={(e) => setNoirIds(e.target.value)}
                className="w-full bg-surface-container-low border border-white/10 rounded-xl px-4 py-3 text-sm text-on-surface outline-none focus:border-primary/50"
                placeholder="e.g. 53, 27205, 9821"
              />
            </div>
          </div>

          <GoldButton type="submit" className="w-full justify-center py-3">
            Save Theme Collections
          </GoldButton>
        </form>
      </div>
    </div>
  );
};

export default CurationManagement;
