import User from '../models/User.js';
import Review from '../models/Review.js';
import Blog from '../models/Blog.js';
import CommunityReview from '../models/CommunityReview.js';
import Comment from '../models/Comment.js';
import DiscoverGallery from '../models/DiscoverGallery.js';

export const getStats = async (req, res, next) => {
  try {
    const isAdmin = req.user && req.user.role === 'admin';
    const totalUsers = isAdmin ? await User.countDocuments() : undefined;
    
    // Content counts
    const totalBlogs = await Blog.countDocuments({ status: 'published', isDeleted: false });
    const totalReviews = await Review.countDocuments({ status: 'published' });
    const totalCommunityReviews = await CommunityReview.countDocuments({ status: 'published', isDeleted: false });
    const totalGalleries = await DiscoverGallery.countDocuments({ status: 'published' });

    // Moderation queue count
    const pendingBlogs = await Blog.countDocuments({ status: 'pending_review', isDeleted: false });
    const pendingReviews = await CommunityReview.countDocuments({ status: 'pending_review', isDeleted: false });
    const flaggedComments = await Comment.countDocuments({ status: 'flagged', isDeleted: false });
    const pendingModeration = pendingBlogs + pendingReviews + flaggedComments;

    res.json({
      totalUsers,
      totalBlogs,
      totalReviews, // certified critic reviews
      totalCommunityReviews,
      totalGalleries,
      pendingBlogs,
      pendingReviews,
      pendingModeration,
    });
  } catch (err) {
    next(err);
  }
};

export const getUsers = async (req, res, next) => {
  try {
    const users = await User.find().select('-password').sort({ createdAt: -1 });
    res.json(users);
  } catch (err) {
    next(err);
  }
};

export const updateUserStatus = async (req, res, next) => {
  const { role, disabled } = req.body;
  const { id } = req.params;

  try {
    const user = await User.findById(id);
    if (!user) {
      return res.status(404).json({ message: 'User not found' });
    }

    // Prevent administrators from suspending their own accounts
    if (String(user._id) === String(req.user._id) && disabled === true) {
      return res.status(400).json({ message: 'You cannot suspend your own admin account.' });
    }

    // Prevent administrators from demoting themselves from admin role
    if (String(user._id) === String(req.user._id) && role !== undefined && role !== 'admin') {
      return res.status(400).json({ message: 'You cannot demote yourself from the admin role.' });
    }

    if (role !== undefined) user.role = role;
    if (disabled !== undefined) user.disabled = disabled;

    await user.save();

    res.json({
      id: user._id,
      name: user.name,
      email: user.email,
      role: user.role,
      disabled: user.disabled,
      avatarUrl: user.avatarUrl,
    });
  } catch (err) {
    next(err);
  }
};
