import express from 'express';
import { 
  createBlogPost, 
  getBlogPosts, 
  getMyBlogPosts, 
  editBlogPost, 
  deleteBlogPost, 
  incrementBlogView, 
  toggleBlogLike,
  addComment,
  getComments,
  flagComment
} from '../controllers/ugcController.js';
import { getBlogById } from '../controllers/contentController.js';
import { protect, optionalProtect } from '../middleware/auth.js';

const router = express.Router();

// ── STATIC PATHS FIRST ──
router.get('/mine', protect, getMyBlogPosts);

// ── PARAMETERIZED PATHS NEXT ──
router.get('/', getBlogPosts);
router.get('/:id', optionalProtect, getBlogById); // Detail page fetch
router.get('/:id/comments', getComments);
router.post('/:id/view', incrementBlogView);

// User auth required routes
router.post('/', protect, createBlogPost);
router.patch('/:id', protect, editBlogPost);
router.delete('/:id', protect, deleteBlogPost);
router.post('/:id/like', protect, toggleBlogLike);
router.post('/:id/comments', protect, addComment);
router.post('/comments/:id/flag', protect, flagComment);

export default router;
