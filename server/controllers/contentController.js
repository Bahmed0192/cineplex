import sanitizeHtml from 'sanitize-html';
import Review from '../models/Review.js';
import Blog from '../models/Blog.js';
import Curation from '../models/Curation.js';
import BlogLike from '../models/BlogLike.js';
import cache from '../config/cache.js';
import { tmdbFetch } from './tmdbController.js';

// Helper to clear TMDB discover and curation caches when modifications occur
const clearCurationCaches = () => {
  const keys = cache.keys();
  const curationKeys = keys.filter(
    (key) => key.startsWith('discover_') || key.startsWith('curation_')
  );
  if (curationKeys.length > 0) {
    cache.del(curationKeys);
  }
};

// ── REVIEWS CONTROLLERS ──

export const getReviews = async (req, res, next) => {
  try {
    const showAll = req.query.all === 'true' && req.user && (req.user.role === 'editor' || req.user.role === 'admin');
    const query = showAll ? {} : { status: 'published' };
    const reviews = await Review.find(query)
      .populate('lastEditedBy', 'name email')
      .sort({ createdAt: -1 });
    res.json(reviews);
  } catch (err) {
    next(err);
  }
};

export const createReview = async (req, res, next) => {
  const { movieTitle, movieId, authorName, authorRole, avatarUrl, rating, content, title, status } = req.body;
  try {
    const sanitizedContent = sanitizeHtml(content);
    const review = await Review.create({
      movieTitle,
      movieId,
      authorName,
      authorRole,
      avatarUrl: avatarUrl || 'https://www.gstatic.com/labs-code/stitch/stitch-placeholder-300x300.svg',
      rating,
      content: sanitizedContent,
      title: title ? sanitizeHtml(title) : '',
      date: new Date().toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' }),
      status: status || 'published',
      lastEditedBy: req.user._id,
      lastEditedAt: new Date()
    });
    res.status(201).json(review);
  } catch (err) {
    next(err);
  }
};

export const updateReview = async (req, res, next) => {
  const { movieTitle, movieId, authorName, authorRole, avatarUrl, rating, content, title, status } = req.body;
  try {
    const review = await Review.findById(req.params.id);
    if (!review) return res.status(404).json({ message: 'Review not found' });

    if (movieTitle) review.movieTitle = movieTitle;
    if (movieId) review.movieId = movieId;
    if (authorName) review.authorName = authorName;
    if (authorRole) review.authorRole = authorRole;
    if (avatarUrl) review.avatarUrl = avatarUrl;
    if (rating !== undefined) review.rating = rating;
    if (content) review.content = sanitizeHtml(content);
    if (title !== undefined) review.title = sanitizeHtml(title);
    if (status !== undefined) review.status = status;
    review.lastEditedBy = req.user._id;
    review.lastEditedAt = new Date();

    await review.save();
    res.json(review);
  } catch (err) {
    next(err);
  }
};

export const deleteReview = async (req, res, next) => {
  try {
    const review = await Review.findByIdAndDelete(req.params.id);
    if (!review) return res.status(404).json({ message: 'Review not found' });
    res.json({ message: 'Review deleted successfully' });
  } catch (err) {
    next(err);
  }
};

// ── BLOGS CONTROLLERS ──

export const getBlogs = async (req, res, next) => {
  try {
    const blogs = await Blog.find().sort({ createdAt: -1 });
    res.json(blogs);
  } catch (err) {
    next(err);
  }
};

export const getBlogById = async (req, res, next) => {
  try {
    const blog = await Blog.findById(req.params.id).populate('authorId', 'name avatarUrl');
    if (!blog || blog.isDeleted) return res.status(404).json({ message: 'Article not found' });
    
    // Increment view count
    blog.views = (blog.views || 0) + 1;
    await blog.save();

    const likesCount = await BlogLike.countDocuments({ postId: blog._id });
    const isLiked = req.user 
      ? !!(await BlogLike.findOne({ postId: blog._id, userId: req.user._id }))
      : false;

    // Convert mongoose doc to object to append custom fields
    const blogObj = blog.toObject();
    
    // Map author reference or curation metadata
    blogObj.author = blog.authorId ? {
      name: blog.authorId.name,
      avatarUrl: blog.authorId.avatarUrl
    } : {
      name: blog.author?.name || 'Cineplex Editor',
      avatarUrl: blog.author?.avatarUrl || 'https://www.gstatic.com/labs-code/stitch/stitch-placeholder-300x300.svg'
    };

    blogObj.likesCount = likesCount;
    blogObj.isLiked = isLiked;

    res.json(blogObj);
  } catch (err) {
    next(err);
  }
};

export const createBlog = async (req, res, next) => {
  const { title, imageUrl, content, category, readTime, authorName, authorAvatar } = req.body;
  try {
    const sanitizedContent = sanitizeHtml(content);
    const blog = await Blog.create({
      title: sanitizeHtml(title),
      imageUrl,
      category,
      readTime,
      content: sanitizedContent,
      date: new Date().toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' }),
      author: {
        name: authorName,
        avatarUrl: authorAvatar || 'https://www.gstatic.com/labs-code/stitch/stitch-placeholder-300x300.svg',
      },
    });
    res.status(201).json(blog);
  } catch (err) {
    next(err);
  }
};

export const updateBlog = async (req, res, next) => {
  const { title, imageUrl, content, category, readTime, authorName, authorAvatar } = req.body;
  try {
    const blog = await Blog.findById(req.params.id);
    if (!blog) return res.status(404).json({ message: 'Article not found' });

    if (title) blog.title = sanitizeHtml(title);
    if (imageUrl) blog.imageUrl = imageUrl;
    if (category) blog.category = category;
    if (readTime) blog.readTime = readTime;
    if (content) blog.content = sanitizeHtml(content);
    if (authorName) blog.author.name = authorName;
    if (authorAvatar) blog.author.avatarUrl = authorAvatar;

    await blog.save();
    res.json(blog);
  } catch (err) {
    next(err);
  }
};

export const deleteBlog = async (req, res, next) => {
  try {
    const blog = await Blog.findByIdAndDelete(req.params.id);
    if (!blog) return res.status(404).json({ message: 'Article not found' });
    res.json({ message: 'Article deleted successfully' });
  } catch (err) {
    next(err);
  }
};

// ── CURATION CONTROLLERS ──

export const getCurations = async (req, res, next) => {
  try {
    const curations = await Curation.find();
    res.json(curations);
  } catch (err) {
    next(err);
  }
};

export const getCurationByType = async (req, res, next) => {
  const { type } = req.params;
  try {
    let curation = await Curation.findOne({ type });
    
    if (type === 'hero' && (!curation || !curation.movieIds || curation.movieIds.length === 0)) {
      const cacheKey = 'trending_movies';
      let trendingData = cache.get(cacheKey);
      
      if (!trendingData) {
        trendingData = await tmdbFetch('/trending/movie/week');
        cache.set(cacheKey, trendingData, 3600);
      }
      
      const topMovie = trendingData?.results?.[0];
      if (topMovie) {
        curation = {
          type: 'hero',
          title: '',
          movieIds: [String(topMovie.id)],
          metadata: {
            mediaType: 'movie'
          }
        };
      }
    }

    if (!curation) return res.status(404).json({ message: 'Curation type not found' });
    res.json(curation);
  } catch (err) {
    next(err);
  }
};

export const updateCuration = async (req, res, next) => {
  const { type, title, movieIds, metadata } = req.body;
  try {
    const curation = await Curation.findOneAndUpdate(
      { type },
      { type, title, movieIds, metadata },
      { new: true, upsert: true }
    );
    clearCurationCaches();
    res.json(curation);
  } catch (err) {
    next(err);
  }
};
