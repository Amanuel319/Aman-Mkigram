import express from 'express';
import multer from 'multer';
import path from 'path';
import { fileURLToPath } from 'url';
import Story from '../models/Story.js';
import User from '../models/User.js';
import { protect } from '../middleware/auth.js';

const router = express.Router();
const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

// Configure multer for story images
const storage = multer.diskStorage({
  destination: (req, file, cb) => {
    cb(null, path.join(__dirname, '../uploads/'));
  },
  filename: (req, file, cb) => {
    cb(null, Date.now() + '-' + file.originalname);
  }
});

const upload = multer({
  storage: storage,
  limits: { fileSize: 10 * 1024 * 1024 }, // 10MB
  fileFilter: (req, file, cb) => {
    const imageTypes = /jpeg|jpg|png|gif|webp/;
    const extname = imageTypes.test(path.extname(file.originalname).toLowerCase());
    const mimetype = /image\//.test(file.mimetype);
    if (mimetype && extname) {
      return cb(null, true);
    } else {
      cb(new Error('Only image files are allowed'));
    }
  }
});

// Get all stories from users you follow
router.get('/', protect, async (req, res) => {
  try {
    const currentUser = await User.findById(req.user._id);
    const followingIds = currentUser.following || [];
    
    // Get stories from following users (expires in 24 hours)
    const oneDayAgo = new Date(Date.now() - 24 * 60 * 60 * 1000);
    
    const stories = await Story.find({
      userId: { $in: followingIds },
      createdAt: { $gte: oneDayAgo }
    })
      .populate('userId', 'name username avatar')
      .sort({ createdAt: -1 });

    // Group stories by user
    const storiesByUser = {};
    filteredStories.forEach(story => {
      const userId = story.userId._id.toString();
      if (!storiesByUser[userId]) {
        storiesByUser[userId] = {
          user: story.userId,
          stories: []
        };
      }
      storiesByUser[userId].stories.push(story);
    });

    res.json({ storiesByUser: Object.values(storiesByUser) });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

// Get my stories
router.get('/my', protect, async (req, res) => {
  try {
    const oneDayAgo = new Date(Date.now() - 24 * 60 * 60 * 1000);
    const stories = await Story.find({
      userId: req.user._id,
      createdAt: { $gte: oneDayAgo }
    })
      .populate('views.userId', 'name username avatar')
      .sort({ createdAt: -1 });

    res.json({ stories });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

// Create story
router.post('/', protect, upload.single('image'), async (req, res) => {
  try {
    if (!req.file) {
      return res.status(400).json({ message: 'Image is required' });
    }

    const expiresAt = new Date(Date.now() + 24 * 60 * 60 * 1000); // 24 hours

    const story = await Story.create({
      userId: req.user._id,
      image: `/uploads/${req.file.filename}`,
      expiresAt
    });

    const populatedStory = await Story.findById(story._id)
      .populate('userId', 'name username avatar');

    res.status(201).json({ story: populatedStory });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

// View story (with anonymous option)
router.post('/:id/view', protect, async (req, res) => {
  try {
    const { anonymous } = req.body;
    const story = await Story.findById(req.params.id).populate('userId', 'settings');
    
    if (!story) {
      return res.status(404).json({ message: 'Story not found' });
    }

    // Check story owner's settings
    const ownerSettings = story.userId.settings || {};
    const allowAnonymous = ownerSettings.allowAnonymousStoryViews !== false;

    // Check if already viewed
    const alreadyViewed = story.views.some(
      view => view.userId.toString() === req.user._id.toString()
    );

    // Only add view if:
    // 1. Not already viewed
    // 2. Not viewing anonymously
    // 3. Owner allows anonymous views OR user is not viewing anonymously
    if (!alreadyViewed && !anonymous && allowAnonymous) {
      // Add view (not anonymous)
      story.views.push({
        userId: req.user._id,
        viewedAt: new Date()
      });
      await story.save();
    } else if (!alreadyViewed && !anonymous && !allowAnonymous) {
      // Owner doesn't allow anonymous, so always track views
      story.views.push({
        userId: req.user._id,
        viewedAt: new Date()
      });
      await story.save();
    }
    // If anonymous and owner allows it, don't add to views array

    res.json({ message: 'Story viewed', anonymous: anonymous && allowAnonymous });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

// Delete story
router.delete('/:id', protect, async (req, res) => {
  try {
    const story = await Story.findById(req.params.id);
    if (!story) {
      return res.status(404).json({ message: 'Story not found' });
    }

    if (story.userId.toString() !== req.user._id.toString()) {
      return res.status(403).json({ message: 'Not authorized' });
    }

    await Story.findByIdAndDelete(req.params.id);
    res.json({ message: 'Story deleted' });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

export default router;

