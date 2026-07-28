import mongoose from 'mongoose';

const blogSchema = new mongoose.Schema({
  title: { type: String, required: true },
  imageUrl: { type: String, required: true }, // Cover image legacy
  coverImage: { type: String }, // Cover image new (Cloudinary/external URL)
  date: { type: String, required: true }, // Formatted text date
  author: {
    name: { type: String },
    avatarUrl: { type: String }
  },
  authorId: { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
  content: { type: String, required: true }, // Blog body legacy
  body: { type: String }, // Blog body new
  category: { type: String, required: true, default: 'EDITORIAL' },
  readTime: { type: String, required: true, default: '5 min read' },
  status: { 
    type: String, 
    enum: ['draft', 'pending_review', 'published', 'rejected'], 
    default: 'published' 
  },
  views: { type: Number, default: 0 },
  publishedAt: { type: Date },
  isDeleted: { type: Boolean, default: false },
  deletedAt: { type: Date },
  // Audit fields
  editedBy: { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
  editedAt: { type: Date },
  moderatedBy: { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
  moderatedAt: { type: Date },
  rejectionReason: { type: String }
}, { timestamps: true });

// Align aliases on save
blogSchema.pre('save', function (next) {
  if (this.body && !this.content) {
    this.content = this.body;
  } else if (this.content && !this.body) {
    this.body = this.content;
  }
  
  if (this.coverImage && !this.imageUrl) {
    this.imageUrl = this.coverImage;
  } else if (this.imageUrl && !this.coverImage) {
    this.coverImage = this.imageUrl;
  }
  
  if (this.status === 'published' && !this.publishedAt) {
    this.publishedAt = new Date();
  }
  
  next();
});

export const Blog = mongoose.model('Blog', blogSchema);
export default Blog;
