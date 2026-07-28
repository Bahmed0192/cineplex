import mongoose from 'mongoose';

const communityReviewSchema = new mongoose.Schema({
  userId: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  tmdbId: { type: String, required: true },
  mediaType: { type: String, enum: ['movie', 'tv'], required: true },
  rating: { type: Number, required: true, min: 1, max: 10 },
  title: { type: String, required: true },
  body: { type: String, required: true },
  status: { 
    type: String, 
    enum: ['pending_review', 'published', 'rejected'], 
    default: 'pending_review' 
  },
  isDeleted: { type: Boolean, default: false },
  deletedAt: { type: Date },
  // Audit fields
  editedBy: { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
  editedAt: { type: Date },
  moderatedBy: { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
  moderatedAt: { type: Date },
  rejectionReason: { type: String }
}, { timestamps: true });

export const CommunityReview = mongoose.model('CommunityReview', communityReviewSchema);
export default CommunityReview;
