import mongoose from 'mongoose';

const watchlistSchema = new mongoose.Schema({
  userId: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  tmdbId: { type: String, required: true },
  mediaType: { type: String, enum: ['movie', 'tv'], required: true },
  title: { type: String, required: true },
  posterPath: { type: String, required: true },
  rating: { type: Number, required: true },
  releaseYear: { type: String, default: '' },
}, { timestamps: true });

// Prevent duplicate watchlist bookmarks per account
watchlistSchema.index({ userId: 1, tmdbId: 1 }, { unique: true });

export const Watchlist = mongoose.model('Watchlist', watchlistSchema);
export default Watchlist;
