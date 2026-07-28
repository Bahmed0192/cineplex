import mongoose from 'mongoose';

const commentSchema = new mongoose.Schema({
  postId: { type: mongoose.Schema.Types.ObjectId, ref: 'Blog', required: true },
  authorId: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  body: { type: String, required: true },
  status: { 
    type: String, 
    enum: ['visible', 'flagged', 'removed'], 
    default: 'visible' 
  },
  isDeleted: { type: Boolean, default: false },
  deletedAt: { type: Date }
}, { timestamps: true });

export const Comment = mongoose.model('Comment', commentSchema);
export default Comment;
