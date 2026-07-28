import mongoose from 'mongoose';

const curationSchema = new mongoose.Schema({
  type: { type: String, required: true, unique: true }, // e.g. 'hero_movie', 'collection_cyberpunk', etc.
  title: { type: String },
  movieIds: { type: [String], default: [] },
  metadata: { type: Map, of: String }
}, { timestamps: true });

export const Curation = mongoose.model('Curation', curationSchema);
export default Curation;
