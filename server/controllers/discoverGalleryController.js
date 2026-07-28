import DiscoverGallery from '../models/DiscoverGallery.js';
import sanitizeHtml from 'sanitize-html';

const sanitize = (text) => sanitizeHtml(text || '');

export const getDiscoverGalleries = async (req, res, next) => {
  try {
    const showAll = req.query.all === 'true' && req.user && (req.user.role === 'editor' || req.user.role === 'admin');
    const query = showAll ? {} : { status: 'published' };
    
    const galleries = await DiscoverGallery.find(query).sort({ order: 1, createdAt: -1 });
    res.json(galleries);
  } catch (err) {
    next(err);
  }
};

export const createDiscoverGallery = async (req, res, next) => {
  const { title, badge, description, imageUrl, tmdbGenreId, status, order } = req.body;
  try {
    const gallery = await DiscoverGallery.create({
      title: sanitize(title),
      badge: sanitize(badge),
      description: sanitize(description),
      imageUrl,
      tmdbGenreId: sanitize(tmdbGenreId),
      order: order !== undefined ? Number(order) : 0,
      status: status || 'published',
      lastEditedBy: req.user._id
    });
    res.status(201).json(gallery);
  } catch (err) {
    next(err);
  }
};

export const updateDiscoverGallery = async (req, res, next) => {
  const { title, badge, description, imageUrl, tmdbGenreId, status, order } = req.body;
  try {
    const gallery = await DiscoverGallery.findById(req.params.id);
    if (!gallery) {
      return res.status(404).json({ message: 'Discover gallery not found' });
    }

    if (title !== undefined) gallery.title = sanitize(title);
    if (badge !== undefined) gallery.badge = sanitize(badge);
    if (description !== undefined) gallery.description = sanitize(description);
    if (imageUrl !== undefined) gallery.imageUrl = imageUrl;
    if (tmdbGenreId !== undefined) gallery.tmdbGenreId = sanitize(tmdbGenreId);
    if (order !== undefined) gallery.order = Number(order);
    if (status !== undefined) gallery.status = status;
    gallery.lastEditedBy = req.user._id;

    await gallery.save();
    res.json(gallery);
  } catch (err) {
    next(err);
  }
};

export const deleteDiscoverGallery = async (req, res, next) => {
  try {
    const gallery = await DiscoverGallery.findByIdAndDelete(req.params.id);
    if (!gallery) {
      return res.status(404).json({ message: 'Discover gallery not found' });
    }
    res.json({ message: 'Discover gallery deleted successfully' });
  } catch (err) {
    next(err);
  }
};

export const reorderDiscoverGalleries = async (req, res, next) => {
  const { galleries } = req.body; // Array of { id, order }
  if (!Array.isArray(galleries)) {
    return res.status(400).json({ message: 'Invalid galleries array format' });
  }
  try {
    const bulkOps = galleries.map((g) => ({
      updateOne: {
        filter: { _id: g.id },
        update: { $set: { order: g.order, lastEditedBy: req.user._id } }
      }
    }));
    await DiscoverGallery.bulkWrite(bulkOps);
    res.json({ message: 'Galleries reordered successfully' });
  } catch (err) {
    next(err);
  }
};
