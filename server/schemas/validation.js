import { z } from 'zod';

export const registerSchema = z.object({
  name: z.string().min(2, 'Name must be at least 2 characters'),
  email: z.string().email('Invalid email address'),
  password: z.string().min(6, 'Password must be at least 6 characters'),
});

export const loginSchema = z.object({
  email: z.string().email('Invalid email address'),
  password: z.string().min(1, 'Password is required'),
});

export const profileUpdateSchema = z.object({
  name: z.string().min(2, 'Name must be at least 2 characters').optional(),
  email: z.string().email('Invalid email address').optional(),
  avatarUrl: z.string().url('Invalid avatar URL').optional().or(z.literal('')),
  bio: z.string().max(250, 'Bio must be under 250 characters').optional().or(z.literal('')),
});

export const watchlistSchema = z.object({
  tmdbId: z.string().min(1, 'TMDB ID is required'),
  mediaType: z.enum(['movie', 'tv'], { errorMap: () => ({ message: 'Media type must be either movie or tv' }) }),
  title: z.string().min(1, 'Title is required'),
  posterPath: z.string().min(1, 'Poster path is required'),
  rating: z.number().min(0).max(10),
  releaseYear: z.string().optional().default(''),
});

export const reviewSchema = z.object({
  movieTitle: z.string().min(1, 'Movie title is required'),
  movieId: z.string().min(1, 'Movie ID is required'),
  authorName: z.string().min(1, 'Author name is required'),
  authorRole: z.string().min(1, 'Author role is required'),
  avatarUrl: z.string().url('Invalid avatar URL').optional().or(z.literal('')),
  rating: z.number().min(0).max(10),
  content: z.string().min(10, 'Critique content must be at least 10 characters'),
  title: z.string().optional().or(z.literal('')),
  status: z.enum(['draft', 'published']).optional(),
});

export const blogSchema = z.object({
  title: z.string().min(3, 'Title must be at least 3 characters'),
  imageUrl: z.string().url('Invalid image URL').optional().or(z.literal('')),
  category: z.string().min(1, 'Category is required'),
  readTime: z.string().min(1, 'Read time is required'),
  content: z.string().min(20, 'Article content must be at least 20 characters'),
  authorName: z.string().min(1, 'Author name is required'),
  authorAvatar: z.string().url('Invalid author avatar URL').optional().or(z.literal('')),
});
