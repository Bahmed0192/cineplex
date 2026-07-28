import express from 'express';
import { 
  getDiscoverGalleries, 
  createDiscoverGallery, 
  updateDiscoverGallery, 
  deleteDiscoverGallery, 
  reorderDiscoverGalleries 
} from '../controllers/discoverGalleryController.js';
import { protect, requireEditor, optionalProtect } from '../middleware/auth.js';

const router = express.Router();

router.get('/', optionalProtect, getDiscoverGalleries);
router.post('/', protect, requireEditor, createDiscoverGallery);
router.put('/:id', protect, requireEditor, updateDiscoverGallery);
router.delete('/:id', protect, requireEditor, deleteDiscoverGallery);
router.patch('/reorder', protect, requireEditor, reorderDiscoverGalleries);

export default router;
