import mongoose from 'mongoose';

const reviewSchema = new mongoose.Schema({
  movieTitle: { type: String, required: true },
  movieId: { type: String, required: true },
  authorName: { type: String, required: true },
  authorRole: { type: String, required: true },
  avatarUrl: { type: String, required: true },
  rating: { type: Number, required: true, min: 0, max: 10 },
  date: { type: String, required: true },
  content: { type: String, required: true },
  title: { type: String },
  status: { type: String, enum: ['draft', 'published'], default: 'published' },
  lastEditedBy: { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
  lastEditedAt: { type: Date }
}, { timestamps: true });

export const Review = mongoose.model('Review', reviewSchema);
export default Review;
