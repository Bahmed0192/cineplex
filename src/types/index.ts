export interface Movie {
  id: string;
  title: string;
  posterUrl: string;
  backdropUrl: string;
  rating: number;
  genre: string;
  duration: string;
  year: string;
  description: string;
  director: string;
  language: string;
  budget: string;
  boxOffice: string;
  releaseDate: string;
  cast: {
    id: string;
    name: string;
    avatarUrl: string;
    characterName: string;
  }[];
  reviews: {
    id: string;
    authorName: string;
    authorRole: string;
    avatarUrl: string;
    rating: number;
    date: string;
    content: string;
    title?: string;
  }[];
}

export interface Series {
  id: string;
  title: string;
  posterUrl: string;
  genre: string;
  rating: number;
  subtitle: string;
  layout?: 'wide' | 'standard';
  episodeTag?: string;
  description?: string;
}

export interface Actor {
  id: string;
  name: string;
  avatarUrl: string;
  bio: string;
  birthPlace: string;
  birthDate: string;
  awards: string[];
  filmography: {
    id: string;
    title: string;
    role: string;
    year: string;
    rating: number;
  }[];
}

export interface Blog {
  id: string;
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
