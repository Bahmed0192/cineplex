import express from 'express';
import { getReviews, createReview, updateReview, deleteReview } from '../controllers/contentController.js';
import { 
  createCommunityReview, 
  getCommunityReviewsByTitle, 
  getMyCommunityReviews, 
  editCommunityReview, 
  deleteCommunityReview 
} from '../controllers/ugcController.js';
import { protect, requireEditor, optionalProtect } from '../middleware/auth.js';
import { validate } from '../middleware/validate.js';
import { reviewSchema } from '../schemas/validation.js';

const router = express.Router();

// ── CRITICS TIERS (EDITOR + ADMIN CRUD) ──
router.get('/', optionalProtect, getReviews);
router.post('/', protect, requireEditor, validate(reviewSchema), createReview);
router.put('/:id', protect, requireEditor, validate(reviewSchema), updateReview);
router.delete('/:id', protect, requireEditor, deleteReview);

// ── COMMUNITY TIERS ──
router.get('/community/mine', protect, getMyCommunityReviews);
router.get('/community/:tmdbId', getCommunityReviewsByTitle);
router.post('/community', protect, createCommunityReview);
router.patch('/community/:id', protect, editCommunityReview);
router.delete('/community/:id', protect, deleteCommunityReview);

export default router;
