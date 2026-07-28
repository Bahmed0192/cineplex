import { tmdbFetch } from './tmdbClient';

export interface TMDBPersonDetails {
  id: number;
  name: string;
  biography: string;
  birthday: string | null;
  place_of_birth: string | null;
  profile_path: string | null;
  movie_credits?: {
    cast: {
      id: number;
      title: string;
      character: string;
      release_date: string;
      vote_average: number;
      poster_path: string | null;
    }[];
  };
  tv_credits?: {
    cast: {
      id: number;
      name: string;
      character: string;
      first_air_date: string;
      vote_average: number;
      poster_path: string | null;
    }[];
  };
}

export const getPersonDetails = async (id: string | number): Promise<TMDBPersonDetails> => {
  return tmdbFetch<TMDBPersonDetails>(`/person/${id}?append_to_response=movie_credits,tv_credits`);
};
export default getPersonDetails;
