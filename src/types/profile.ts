export interface MyBlog {
  _id: string;
  title: string;
  body?: string;
  content?: string;
  coverImage?: string;
  imageUrl?: string;
  category: string;
  readTime: string;
  status: 'draft' | 'pending_review' | 'published' | 'rejected';
  views: number;
  likesCount: number;
  rejectionReason?: string;
  editedAt?: string;
  createdAt: string;
}

export interface MyReview {
  _id: string;
  title: string;
  body: string;
  rating: number;
  mediaType: 'movie' | 'tv';
  tmdbId: string;
  status: 'pending_review' | 'published' | 'rejected';
  rejectionReason?: string;
  createdAt: string;
}

export interface UserNotification {
  _id: string;
  type: 'approval' | 'rejection' | 'edit';
  message: string;
  read: boolean;
  createdAt: string;
}
