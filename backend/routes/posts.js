import express from 'express';
import multer from 'multer';
import path from 'path';
import { fileURLToPath } from 'url';
import Post from '../models/Post.js';
import { protect } from '../middleware/auth.js';

const router = express.Router();
const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

// Configure multer for file uploads
const storage = multer.diskStorage({
  destination: (req, file, cb) => {
    cb(null, path.join(__dirname, '../uploads/'));
  },
  filename: (req, file, cb) => {
    cb(null, Date.now() + '-' + file.originalname);
  }
});

// Combined upload (image or video)
const upload = multer({
  storage: storage,
  limits: { fileSize: 50 * 1024 * 1024 }, // 50MB
  fileFilter: (req, file, cb) => {
    const imageTypes = /jpeg|jpg|png|gif|webp/;
    const videoTypes = /mp4|webm|ogg|mov/;
    const extname = path.extname(file.originalname).toLowerCase();
    const isImage = imageTypes.test(extname) && /image\//.test(file.mimetype);
    const isVideo = videoTypes.test(extname) && /video\//.test(file.mimetype);
    
    if (isImage || isVideo) {
      return cb(null, true);
    } else {
      cb(new Error('Only image or video files are allowed'));
    }
  }
});

// Get all posts or posts from following
router.get('/', protect, async (req, res) => {
  try {
    const { following, type } = req.query;
    let query = {};

    if (following === 'true') {
      query = { userId: { $in: req.user.following } };
    }

    if (type === 'video') {
      query.postType = 'video';
    }

    const posts = await Post.find(query)
      .populate('userId', 'name username avatar')
      .populate('likes', 'name username')
      .sort({ createdAt: -1 });

    res.json({ posts });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

// Get following posts
router.get('/following', protect, async (req, res) => {
  try {
    const posts = await Post.find({ userId: { $in: req.user.following } })
      .populate('userId', 'name username avatar')
      .populate('likes', 'name username')
      .sort({ createdAt: -1 });

    res.json({ posts });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

// Create post
router.post('/', protect, upload.single('media'), async (req, res) => {
  try {
    const { content } = req.body;
    let image = '';
    let video = '';
    let postType = 'text';

    if (req.file) {
      const filePath = `/uploads/${req.file.filename}`;
      const isVideo = /video\//.test(req.file.mimetype);
      
      if (isVideo) {
        video = filePath;
        postType = 'video';
      } else {
        image = filePath;
        postType = 'image';
      }
    }

    const post = await Post.create({
      userId: req.user._id,
      content,
      image,
      video,
      postType
    });

    const populatedPost = await Post.findById(post._id)
      .populate('userId', 'name username avatar');

    res.status(201).json({ post: populatedPost });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

// Like/Unlike post
router.post('/:id/like', protect, async (req, res) => {
  try {
    const post = await Post.findById(req.params.id);
    if (!post) {
      return res.status(404).json({ message: 'Post not found' });
    }

    const isLiked = post.likes.includes(req.user._id);
    if (isLiked) {
      post.likes = post.likes.filter(id => id.toString() !== req.user._id.toString());
    } else {
      post.likes.push(req.user._id);
    }

    await post.save();
    res.json({ message: isLiked ? 'Post unliked' : 'Post liked' });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

// Delete post
router.delete('/:id', protect, async (req, res) => {
  try {
    const post = await Post.findById(req.params.id);
    if (!post) {
      return res.status(404).json({ message: 'Post not found' });
    }

    if (post.userId.toString() !== req.user._id.toString()) {
      return res.status(403).json({ message: 'Not authorized' });
    }

    await Post.findByIdAndDelete(req.params.id);
    res.json({ message: 'Post deleted' });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

export default router;
