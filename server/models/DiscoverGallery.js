import mongoose from 'mongoose';

const discoverGallerySchema = new mongoose.Schema({
  title: { type: String, required: true },
  badge: { type: String, required: true }, // e.g. 'SCI-FI', 'THRILLER'
  description: { type: String, default: '' },
  imageUrl: { type: String, default: '' },
  tmdbGenreId: { type: String, required: true },
  order: { type: Number, default: 0 },
  status: { type: String, enum: ['draft', 'published'], default: 'published' },
  lastEditedBy: { type: mongoose.Schema.Types.ObjectId, ref: 'User' }
}, { timestamps: true });

export const DiscoverGallery = mongoose.model('DiscoverGallery', discoverGallerySchema);
export default DiscoverGallery;
