import mongoose from 'mongoose';

const blogLikeSchema = new mongoose.Schema({
  userId: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  postId: { type: mongoose.Schema.Types.ObjectId, ref: 'Blog', required: true }
}, { timestamps: true });

// Ensure unique compound index so a user can only like a post once
blogLikeSchema.index({ userId: 1, postId: 1 }, { unique: true });

export const BlogLike = mongoose.model('BlogLike', blogLikeSchema);
export default BlogLike;
