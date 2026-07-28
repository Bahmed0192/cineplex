import express from 'express';
import multer from 'multer';
import { protect } from '../middleware/auth.js';
import cloudinary from '../config/cloudinary.js';

const router = express.Router();
const storage = multer.memoryStorage();
const upload = multer({ 
  storage,
  limits: { fileSize: 5 * 1024 * 1024 } // 5MB limit
});

router.post('/', protect, upload.single('image'), (req, res, next) => {
  if (!req.file) {
    console.error('[Upload] No file received. Content-Type was:', req.headers['content-type']);
    return res.status(400).json({ message: 'No file uploaded. Please select an image file.' });
  }

  console.log('[Upload] Received file:', req.file.originalname, req.file.mimetype, req.file.size, 'bytes');

  const stream = cloudinary.uploader.upload_stream(
    { folder: 'cineplex', resource_type: 'image' },
    (error, result) => {
      if (error) {
        console.error('[Upload] Cloudinary error:', error);
        return res.status(500).json({ message: 'Failed to upload image to Cloudinary', detail: error.message });
      }
      console.log('[Upload] Cloudinary success:', result.secure_url);
      res.json({ url: result.secure_url });
    }
  );

  stream.end(req.file.buffer);
});

export default router;
