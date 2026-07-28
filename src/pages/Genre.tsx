import React, { useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { useDiscoverMovies } from '@/hooks/useTMDB';
import getImageUrl from '@/utils/getImageUrl';
import MovieCard from '@/components/cards/MovieCard';
import LoadingSkeleton from '@/components/states/LoadingSkeleton';
import EmptyState from '@/components/states/EmptyState';
import PageHeader from '@/components/ui/PageHeader';
import Pagination from '@/components/ui/Pagination';

const GENRE_MAP: Record<string, string> = {
  '28': 'Action',
  '35': 'Comedy',
  '18': 'Drama',
  '27': 'Horror',
  '878': 'Sci-Fi',
  '53': 'Thriller',
  '16': 'Animation',
  '99': 'Documentary',
  '10759': 'Action & Adventure',
  '10765': 'Sci-Fi & Fantasy',
};

export const GenrePage: React.FC = () => {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const [page, setPage] = useState(1);

  const { data, isLoading, isError } = useDiscoverMovies(id || null, page);

  if (isLoading) {
    return (
      <div className="max-w-container mx-auto px-5 md:px-16 py-12 space-y-12">
        <LoadingSkeleton type="grid" count={12} />
      </div>
    );
  }

  if (isError || !id) {
    return (
      <div className="py-20">
        <EmptyState
          icon="movie_filter"
          title="Genre Not Found"
          description="We couldn't locate this category in our database."
          actionLabel="Go to Movies"
          onAction={() => navigate('/movies')}
        />
      </div>
    );
  }

  const movies = data?.results || [];
  const totalPages = data?.total_pages || 1;
  const genreName = GENRE_MAP[id] || 'Explore';

  return (
    <div className="max-w-container mx-auto px-5 md:px-16 py-12 space-y-8 pb-32">
      <PageHeader
        title={`${genreName} Movies`}
        subtitle={`Browse top rated and popular ${genreName.toLowerCase()} cinema`}
      />

      {movies.length > 0 ? (
        <>
          <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 xl:grid-cols-6 gap-6">
            {movies.map((movie) => (
              <MovieCard
                key={movie.id}
                id={String(movie.id)}
                title={movie.title}
                posterUrl={getImageUrl(movie.poster_path)}
                rating={movie.vote_average}
                genre={genreName}
                year={movie.release_date?.slice(0, 4)}
              />
            ))}
          </div>

          <Pagination
            page={page}
            totalPages={totalPages}
            onPageChange={(p) => setPage(p)}
          />
        </>
      ) : (
        <EmptyState
          icon="search_off"
          title="No Movies Found"
          description={`We couldn't find any movies for the ${genreName} genre right now.`}
          actionLabel="Go to Movies"
          onAction={() => navigate('/movies')}
        />
      )}
    </div>
  );
};

export default GenrePage;
