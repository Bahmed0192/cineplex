import Watchlist from '../models/Watchlist.js';

export const getWatchlist = async (req, res, next) => {
  try {
    const list = await Watchlist.find({ userId: req.user._id }).sort({ createdAt: -1 });
    res.json(list);
  } catch (err) {
    next(err);
  }
};

export const addToWatchlist = async (req, res, next) => {
  const { tmdbId, mediaType, title, posterPath, rating, releaseYear } = req.body;
  try {
    const existing = await Watchlist.findOne({ userId: req.user._id, tmdbId });
    if (existing) {
      return res.status(400).json({ message: 'Item is already in your watchlist' });
    }

    const item = await Watchlist.create({
      userId: req.user._id,
      tmdbId,
      mediaType,
      title,
      posterPath,
      rating,
      releaseYear: releaseYear || '',
    });

    res.status(201).json(item);
  } catch (err) {
    next(err);
  }
};

export const removeFromWatchlist = async (req, res, next) => {
  const { id } = req.params; // tmdbId
  try {
    const item = await Watchlist.findOneAndDelete({ userId: req.user._id, tmdbId: id });
    if (!item) {
      return res.status(404).json({ message: 'Item not found in your watchlist' });
    }
    res.json({ message: 'Item removed from watchlist successfully' });
  } catch (err) {
    next(err);
  }
};
