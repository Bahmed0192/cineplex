import sanitizeHtml from 'sanitize-html';
import Blog from '../models/Blog.js';
import Comment from '../models/Comment.js';
import CommunityReview from '../models/CommunityReview.js';
import Notification from '../models/Notification.js';

const sanitize = (text) => sanitizeHtml(text || '');

// ── BLOG MODERATION ──

// GET /api/admin/moderation/blogs (List pending blog posts)
export const getPendingBlogs = async (req, res, next) => {
  try {
    const page = parseInt(req.query.page) || 1;
    const limit = parseInt(req.query.limit) || 10;
    const skip = (page - 1) * limit;

    const query = { status: 'pending_review', isDeleted: false };
    const totalCount = await Blog.countDocuments(query);

    const pending = await Blog.find(query)
      .populate('authorId', 'name email avatarUrl')
      .sort({ createdAt: -1 })
      .skip(skip)
      .limit(limit);

    res.json({
      blogs: pending,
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

// PATCH /api/admin/moderation/blogs/:id (Approve, reject, or inline edit blog post)
export const moderateBlog = async (req, res, next) => {
  const { title, body, status, rejectionReason } = req.body;
  try {
    const post = await Blog.findOne({ _id: req.params.id, isDeleted: false });
    if (!post) {
      return res.status(404).json({ message: 'Blog post not found' });
    }

    let isEdited = false;
    
    // Check if admin performed text edits
    if (title && title !== post.title) {
      post.title = sanitize(title);
      isEdited = true;
    }
    if (body && body !== post.body) {
      post.body = sanitize(body);
      post.content = sanitize(body);
      isEdited = true;
    }

    if (isEdited) {
      post.editedBy = req.user._id;
      post.editedAt = new Date();
    }

    if (status) {
      post.status = status;
      post.moderatedBy = req.user._id;
      post.moderatedAt = new Date();
      
      if (status === 'rejected') {
        post.rejectionReason = rejectionReason || 'Content did not meet editorial guidelines.';
      } else if (status === 'published') {
        post.publishedAt = new Date();
      }
    }

    await post.save();

    // Trigger Notification for the author
    if (status && post.authorId) {
      let notifType = 'approval';
      let notifMessage = `Your blog post "${post.title}" has been approved and published!`;

      if (status === 'rejected') {
        notifType = 'rejection';
        notifMessage = `Your blog post "${post.title}" was rejected. Reason: ${post.rejectionReason}`;
      } else if (status === 'published' && isEdited) {
        notifType = 'edit';
        notifMessage = `Your blog post "${post.title}" has been edited by admin and published!`;
      }

      await Notification.create({
        userId: post.authorId,
        type: notifType,
        message: notifMessage,
        refId: post._id,
        refType: 'Blog'
      });
    }

    res.json(post);
  } catch (err) {
    next(err);
  }
};

// ── COMMUNITY REVIEWS MODERATION ──

// GET /api/admin/moderation/reviews (List pending reviews)
export const getPendingReviews = async (req, res, next) => {
  try {
    const page = parseInt(req.query.page) || 1;
    const limit = parseInt(req.query.limit) || 10;
    const skip = (page - 1) * limit;

    const query = { status: 'pending_review', isDeleted: false };
    const totalCount = await CommunityReview.countDocuments(query);

    const pending = await CommunityReview.find(query)
      .populate('userId', 'name email avatarUrl')
      .sort({ createdAt: -1 })
      .skip(skip)
      .limit(limit);

    res.json({
      reviews: pending,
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

// PATCH /api/admin/moderation/reviews/:id (Approve, reject, or inline edit community review)
export const moderateReview = async (req, res, next) => {
  const { title, body, rating, status, rejectionReason } = req.body;
  try {
    const review = await CommunityReview.findOne({ _id: req.params.id, isDeleted: false });
    if (!review) {
      return res.status(404).json({ message: 'Community review not found' });
    }

    let isEdited = false;

    if (title && title !== review.title) {
      review.title = sanitize(title);
      isEdited = true;
    }
    if (body && body !== review.body) {
      review.body = sanitize(body);
      isEdited = true;
    }
    if (rating && parseFloat(rating) !== review.rating) {
      review.rating = parseFloat(rating);
      isEdited = true;
    }

    if (isEdited) {
      review.editedBy = req.user._id;
      review.editedAt = new Date();
    }

    if (status) {
      review.status = status;
      review.moderatedBy = req.user._id;
      review.moderatedAt = new Date();

      if (status === 'rejected') {
        review.rejectionReason = rejectionReason || 'Content did not meet community guidelines.';
      }
    }

    await review.save();

    // Trigger Notification for the author
    if (status && review.userId) {
      let notifType = 'approval';
      let notifMessage = `Your community review for "${review.title}" has been approved!`;

      if (status === 'rejected') {
        notifType = 'rejection';
        notifMessage = `Your community review for "${review.title}" was rejected. Reason: ${review.rejectionReason}`;
      } else if (status === 'published' && isEdited) {
        notifType = 'edit';
        notifMessage = `Your community review for "${review.title}" was edited by admin and approved!`;
      }

      await Notification.create({
        userId: review.userId,
        type: notifType,
        message: notifMessage,
        refId: review._id,
        refType: 'CommunityReview'
      });
    }

    res.json(review);
  } catch (err) {
    next(err);
  }
};

// ── COMMENT MODERATION ──

// GET /api/admin/moderation/comments (List flagged/reported comments)
export const getFlaggedComments = async (req, res, next) => {
  try {
    const page = parseInt(req.query.page) || 1;
    const limit = parseInt(req.query.limit) || 10;
    const skip = (page - 1) * limit;

    const query = { status: 'flagged', isDeleted: false };
    const totalCount = await Comment.countDocuments(query);

    const flagged = await Comment.find(query)
      .populate('authorId', 'name email avatarUrl')
      .populate('postId', 'title')
      .sort({ updatedAt: -1 })
      .skip(skip)
      .limit(limit);

    res.json({
      comments: flagged,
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

// PATCH /api/admin/moderation/comments/:id (Remove/delete comment or dismiss flag status)
export const moderateComment = async (req, res, next) => {
  const { action } = req.body; // 'remove' or 'dismiss'
  try {
    const comment = await Comment.findById(req.params.id);
    if (!comment) {
      return res.status(404).json({ message: 'Comment not found' });
    }

    if (action === 'remove') {
      comment.status = 'removed';
      comment.isDeleted = true;
      comment.deletedAt = new Date();
    } else if (action === 'dismiss') {
      comment.status = 'visible';
    }

    await comment.save();
    res.json(comment);
  } catch (err) {
    next(err);
  }
};
