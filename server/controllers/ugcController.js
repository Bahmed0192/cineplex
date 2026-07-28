import mongoose from 'mongoose';
import sanitizeHtml from 'sanitize-html';
import Blog from '../models/Blog.js';
import BlogLike from '../models/BlogLike.js';
import Comment from '../models/Comment.js';
import CommunityReview from '../models/CommunityReview.js';
import Notification from '../models/Notification.js';

// Helper to sanitize HTML inputs
const sanitize = (text) => sanitizeHtml(text || '');

// ── BLOG ENDPOINTS ──

// Create blog post (status: pending_review by default)
export const createBlogPost = async (req, res, next) => {
  const { title, body, coverImage, category, readTime } = req.body;
  try {
    const post = await Blog.create({
      title: sanitize(title),
      body: sanitize(body),
      content: sanitize(body), // alias
      coverImage,
      imageUrl: coverImage, // alias
      date: new Date().toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' }),
      authorId: req.user._id,
      author: {
        name: req.user.name,
        avatarUrl: req.user.avatarUrl
      },
      category: category || 'EDITORIAL',
      readTime: readTime || '5 min read',
      status: 'pending_review'
    });
    res.status(201).json(post);
  } catch (err) {
    next(err);
  }
};

// GET /api/blogs (Public, Published only, paginated, searchable, sorted)
export const getBlogPosts = async (req, res, next) => {
  try {
    const page = parseInt(req.query.page) || 1;
    const limit = parseInt(req.query.limit) || 10;
    const skip = (page - 1) * limit;
    const search = req.query.q || '';
    const sortField = req.query.sort || 'createdAt';

    let matchQuery = { isDeleted: false, status: 'published' };
    if (search) {
      matchQuery.$or = [
        { title: { $regex: search, $options: 'i' } },
        { body: { $regex: search, $options: 'i' } },
        { content: { $regex: search, $options: 'i' } }
      ];
    }

    // Match count for pagination metadata
    const totalCount = await Blog.countDocuments(matchQuery);

    const pipeline = [
      { $match: matchQuery },
      {
        $lookup: {
          from: 'bloglikes',
          localField: '_id',
          foreignField: 'postId',
          as: 'likesData'
        }
      },
      {
        $addFields: {
          likesCount: { $size: '$likesData' }
        }
      }
    ];

    let sortStage = {};
    if (sortField === 'views') {
      sortStage = { views: -1 };
    } else if (sortField === 'likes') {
      sortStage = { likesCount: -1 };
    } else {
      sortStage = { createdAt: -1 };
    }
    pipeline.push({ $sort: sortStage });
    pipeline.push({ $skip: skip });
    pipeline.push({ $limit: limit });

    pipeline.push({
      $lookup: {
        from: 'users',
        localField: 'authorId',
        foreignField: '_id',
        as: 'authorData'
      }
    });
    pipeline.push({
      $unwind: {
        path: '$authorData',
        preserveNullAndEmptyArrays: true
      }
    });

    const blogs = await Blog.aggregate(pipeline);

    // Format output with joined author and fallback values
    const formattedBlogs = blogs.map(b => ({
      ...b,
      author: b.authorData ? {
        name: b.authorData.name,
        avatarUrl: b.authorData.avatarUrl
      } : b.author,
      body: b.body || b.content,
      coverImage: b.coverImage || b.imageUrl
    }));

    res.json({
      blogs: formattedBlogs,
      pagination: {
        totalItems: totalCount,
        totalPages: Math.ceil(totalCount / limit),
        currentPage: page,
        limit
      }
    });
  } catch (err) {
    next(err);
  }
};

// GET /api/blogs/mine (User's own blogs)
export const getMyBlogPosts = async (req, res, next) => {
  try {
    const blogs = await Blog.find({ authorId: req.user._id, isDeleted: false })
      .sort({ createdAt: -1 });
    
    // Add likes count to each blog
    const formatted = await Promise.all(blogs.map(async (b) => {
      const likesCount = await BlogLike.countDocuments({ postId: b._id });
      return {
        ...b.toObject(),
        likesCount
      };
    }));

    res.json(formatted);
  } catch (err) {
    next(err);
  }
};

// PATCH /api/blogs/:id (Edit own draft/pending/rejected post)
export const editBlogPost = async (req, res, next) => {
  const { title, body, coverImage, category, readTime, status } = req.body;
  try {
    const post = await Blog.findOne({ _id: req.params.id, authorId: req.user._id, isDeleted: false });
    if (!post) {
      return res.status(404).json({ message: 'Blog post not found or unauthorized' });
    }

    if (post.status === 'published' && status !== 'draft') {
      return res.status(400).json({ message: 'Published blog posts cannot be edited directly without admin re-review.' });
    }

    if (title) post.title = sanitize(title);
    if (body) {
      post.body = sanitize(body);
      post.content = sanitize(body);
    }
    if (coverImage) {
      post.coverImage = coverImage;
      post.imageUrl = coverImage;
    }
    if (category) post.category = category;
    if (readTime) post.readTime = readTime;
    
    // If saving/re-submitting, set to pending_review
    if (status === 'pending_review' || status === 'draft') {
      post.status = status;
    } else {
      post.status = 'pending_review';
    }

    await post.save();
    res.json(post);
  } catch (err) {
    next(err);
  }
};

// DELETE /api/blogs/:id (Soft delete own post)
export const deleteBlogPost = async (req, res, next) => {
  try {
    const post = await Blog.findOne({ _id: req.params.id, authorId: req.user._id, isDeleted: false });
    if (!post) {
      return res.status(404).json({ message: 'Blog post not found or unauthorized' });
    }

    post.isDeleted = true;
    post.deletedAt = new Date();
    await post.save();

    res.json({ message: 'Blog post deleted successfully (soft delete)' });
  } catch (err) {
    next(err);
  }
};

// POST /api/blogs/:id/view (Debounced view counter increment)
export const incrementBlogView = async (req, res, next) => {
  try {
    const sessionKey = `viewed_${req.params.id}`;
    
    // Dedupe per session
    if (req.session && req.session[sessionKey]) {
      return res.status(200).json({ message: 'View already counted this session' });
    }

    const post = await Blog.findOneAndUpdate(
      { _id: req.params.id, isDeleted: false },
      { $inc: { views: 1 } },
      { new: true }
    );

    if (!post) {
      return res.status(404).json({ message: 'Blog post not found' });
    }

    if (req.session) {
      req.session[sessionKey] = true;
    }

    res.json({ views: post.views });
  } catch (err) {
    next(err);
  }
};

// POST /api/blogs/:id/like (Toggle like)
export const toggleBlogLike = async (req, res, next) => {
  try {
    const existingLike = await BlogLike.findOne({ userId: req.user._id, postId: req.params.id });

    if (existingLike) {
      await BlogLike.deleteOne({ _id: existingLike._id });
      const likesCount = await BlogLike.countDocuments({ postId: req.params.id });
      return res.json({ liked: false, likesCount });
    }

    await BlogLike.create({ userId: req.user._id, postId: req.params.id });
    const likesCount = await BlogLike.countDocuments({ postId: req.params.id });
    res.json({ liked: true, likesCount });
  } catch (err) {
    next(err);
  }
};

// ── COMMENT ENDPOINTS ──

// POST /api/blogs/:id/comments (Add comment)
export const addComment = async (req, res, next) => {
  const { body } = req.body;
  try {
    const comment = await Comment.create({
      postId: req.params.id,
      authorId: req.user._id,
      body: sanitize(body),
      status: 'visible'
    });
    
    // Populate author details
    const populated = await Comment.findById(comment._id)
      .populate('authorId', 'name avatarUrl');

    res.status(201).json(populated);
  } catch (err) {
    next(err);
  }
};

// GET /api/blogs/:id/comments (List visible comments)
export const getComments = async (req, res, next) => {
  try {
    const comments = await Comment.find({ 
      postId: req.params.id, 
      status: 'visible',
      isDeleted: false 
    })
    .populate('authorId', 'name avatarUrl')
    .sort({ createdAt: -1 });

    res.json(comments);
  } catch (err) {
    next(err);
  }
};

// POST /api/comments/:id/flag (Flag/report comment)
export const flagComment = async (req, res, next) => {
  try {
    const comment = await Comment.findById(req.params.id);
    if (!comment) {
      return res.status(404).json({ message: 'Comment not found' });
    }
    
    comment.status = 'flagged';
    await comment.save();
    res.json({ message: 'Comment flagged for moderation' });
  } catch (err) {
    next(err);
  }
};

// ── COMMUNITY REVIEWS ENDPOINTS ──

// POST /api/reviews/community (Submit review)
export const createCommunityReview = async (req, res, next) => {
  const { tmdbId, mediaType, rating, title, body } = req.body;
  try {
    const review = await CommunityReview.create({
      userId: req.user._id,
      tmdbId,
      mediaType,
      rating: parseFloat(rating),
      title: sanitize(title),
      body: sanitize(body),
      status: 'pending_review'
    });
    res.status(201).json(review);
  } catch (err) {
    next(err);
  }
};

// GET /api/reviews/community/:tmdbId (Fetch published community reviews)
export const getCommunityReviewsByTitle = async (req, res, next) => {
  try {
    const page = parseInt(req.query.page) || 1;
    const limit = parseInt(req.query.limit) || 10;
    const skip = (page - 1) * limit;

    const query = { 
      status: 'published',
      isDeleted: false 
    };
    if (req.params.tmdbId !== 'all') {
      query.tmdbId = req.params.tmdbId;
    }

    const totalCount = await CommunityReview.countDocuments(query);

    const reviews = await CommunityReview.find(query)
      .populate('userId', 'name avatarUrl')
      .sort({ createdAt: -1 })
      .skip(skip)
      .limit(limit);

    res.json({
      reviews,
      pagination: {
        totalItems: totalCount,
        totalPages: Math.ceil(totalCount / limit),
        currentPage: page,
        limit
      }
    });
  } catch (err) {
    next(err);
  }
};

// GET /api/reviews/community/mine (User's own reviews)
export const getMyCommunityReviews = async (req, res, next) => {
  try {
    const reviews = await CommunityReview.find({ userId: req.user._id, isDeleted: false })
      .sort({ createdAt: -1 });
    res.json(reviews);
  } catch (err) {
    next(err);
  }
};

// PATCH /api/reviews/community/:id (Edit own review)
export const editCommunityReview = async (req, res, next) => {
  const { rating, title, body } = req.body;
  try {
    const review = await CommunityReview.findOne({ _id: req.params.id, userId: req.user._id, isDeleted: false });
    if (!review) {
      return res.status(404).json({ message: 'Review not found or unauthorized' });
    }

    if (rating) review.rating = parseFloat(rating);
    if (title) review.title = sanitize(title);
    if (body) review.body = sanitize(body);
    
    // Push back to review queue upon edits
    review.status = 'pending_review';

    await review.save();
    res.json(review);
  } catch (err) {
    next(err);
  }
};

// DELETE /api/reviews/community/:id (Soft delete own review)
export const deleteCommunityReview = async (req, res, next) => {
  try {
    const review = await CommunityReview.findOne({ _id: req.params.id, userId: req.user._id, isDeleted: false });
    if (!review) {
      return res.status(404).json({ message: 'Review not found or unauthorized' });
    }

    review.isDeleted = true;
    review.deletedAt = new Date();
    await review.save();

    res.json({ message: 'Review deleted successfully' });
  } catch (err) {
    next(err);
  }
};

// ── USER NOTIFICATIONS ENDPOINTS ──

// GET /api/notifications (Retrieve own unread notifications)
export const getNotifications = async (req, res, next) => {
  try {
    const notifications = await Notification.find({ userId: req.user._id, read: false })
      .sort({ createdAt: -1 });
    res.json(notifications);
  } catch (err) {
    next(err);
  }
};

// PATCH /api/notifications/:id/read (Mark as read)
export const markNotificationRead = async (req, res, next) => {
  try {
    const notification = await Notification.findOneAndUpdate(
      { _id: req.params.id, userId: req.user._id },
      { read: true },
      { new: true }
    );
    if (!notification) {
      return res.status(404).json({ message: 'Notification not found' });
    }
    res.json(notification);
  } catch (err) {
    next(err);
  }
};
