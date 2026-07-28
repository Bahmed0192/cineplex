import express from 'express';
import { getStats, getUsers, updateUserStatus } from '../controllers/adminController.js';
import { 
  getPendingBlogs, 
  moderateBlog, 
  getPendingReviews, 
  moderateReview, 
  getFlaggedComments, 
  moderateComment 
} from '../controllers/adminModerationController.js';
import { protect, requireAdmin, requireEditor } from '../middleware/auth.js';

const router = express.Router();

// Stats & Users Management
router.get('/stats', protect, requireEditor, getStats);
router.get('/users', protect, requireAdmin, getUsers);
router.patch('/users/:id', protect, requireAdmin, updateUserStatus);

// UGC Moderation Queue Endpoints
router.get('/moderation/blogs', protect, requireEditor, getPendingBlogs);
router.patch('/moderation/blogs/:id', protect, requireAdmin, moderateBlog);

router.get('/moderation/reviews', protect, requireEditor, getPendingReviews);
router.patch('/moderation/reviews/:id', protect, requireAdmin, moderateReview);

router.get('/moderation/comments', protect, requireEditor, getFlaggedComments);
router.patch('/moderation/comments/:id', protect, requireAdmin, moderateComment);

export default router;
