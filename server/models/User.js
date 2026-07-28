import mongoose from 'mongoose';

const userSchema = new mongoose.Schema({
  name: { type: String, required: true },
  email: { type: String, required: true, unique: true },
  password: { type: String, required: true },
  role: { type: String, enum: ['user', 'editor', 'admin'], default: 'user' },
  disabled: { type: Boolean, default: false },
  avatarUrl: { type: String, default: 'https://www.gstatic.com/labs-code/stitch/stitch-placeholder-300x300.svg' },
  bio: { type: String, default: '' }
}, { timestamps: true });

export const User = mongoose.model('User', userSchema);
export default User;
