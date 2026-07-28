import express from 'express';
import { getWatchlist, addToWatchlist, removeFromWatchlist } from '../controllers/watchlistController.js';
import { protect } from '../middleware/auth.js';
import { validate } from '../middleware/validate.js';
import { watchlistSchema } from '../schemas/validation.js';

const router = express.Router();

router.get('/', protect, getWatchlist);
router.post('/', protect, validate(watchlistSchema), addToWatchlist);
router.delete('/:id', protect, removeFromWatchlist);

export default router;
