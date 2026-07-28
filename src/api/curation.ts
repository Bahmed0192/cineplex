import { apiClient } from './apiClient';

export interface BackendReview {
  _id: string;
  movieTitle: string;
  movieId: string;
  authorName: string;
  authorRole: string;
  avatarUrl: string;
  rating: number;
  date: string;
  content: string;
  title?: string;
}

export interface BackendBlog {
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

export const getCuratedReviews = async (): Promise<BackendReview[]> => {
  const res = await apiClient.get('/reviews');
  return res.data;
};

export const getCuratedBlogs = async (): Promise<BackendBlog[]> => {
  const res = await apiClient.get('/blogs');
  return Array.isArray(res.data) ? res.data : res.data.blogs || [];
};

export const getCuratedBlogById = async (id: string): Promise<BackendBlog> => {
  const res = await apiClient.get(`/blogs/${id}`);
  return res.data;
};
