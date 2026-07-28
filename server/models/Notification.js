import mongoose from 'mongoose';

const notificationSchema = new mongoose.Schema({
  userId: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  type: { 
    type: String, 
    enum: ['approval', 'rejection', 'edit'], 
    required: true 
  },
  message: { type: String, required: true },
  refId: { type: mongoose.Schema.Types.ObjectId, required: true },
  refType: { type: String, enum: ['Blog', 'CommunityReview'], required: true },
  read: { type: Boolean, default: false }
}, { timestamps: true });

export const Notification = mongoose.model('Notification', notificationSchema);
export default Notification;
