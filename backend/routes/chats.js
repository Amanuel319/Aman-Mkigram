import express from 'express';
import Chat from '../models/Chat.js';
import Message from '../models/Message.js';
import User from '../models/User.js';
import { protect } from '../middleware/auth.js';

const router = express.Router();

// Get all chats for current user
router.get('/', protect, async (req, res) => {
  try {
    const chats = await Chat.find({
      participants: req.user._id
    })
      .populate('participants', 'name username avatar')
      .populate({
        path: 'lastMessage',
        populate: {
          path: 'senderId',
          select: 'name username avatar'
        }
      })
      .sort({ lastMessageAt: -1 });

    // Filter out current user from participants
    const chatsWithOtherUser = chats.map(chat => {
      const otherUser = chat.participants.find(
        p => p._id.toString() !== req.user._id.toString()
      );
      return {
        ...chat.toObject(),
        otherUser,
        unreadCount: 0 // Will be calculated separately if needed
      };
    });

    res.json({ chats: chatsWithOtherUser });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

// Get or create chat with a user
router.post('/:userId', protect, async (req, res) => {
  try {
    const { userId } = req.params;

    if (userId === req.user._id.toString()) {
      return res.status(400).json({ message: 'Cannot chat with yourself' });
    }

    // Check if user exists
    const otherUser = await User.findById(userId);
    if (!otherUser) {
      return res.status(404).json({ message: 'User not found' });
    }

    // Check privacy settings
    const settings = otherUser.settings || {};
    const whoCanMessage = settings.whoCanMessage || 'everyone';
    
    if (whoCanMessage === 'none') {
      return res.status(403).json({ message: 'This user does not accept messages' });
    }
    
    if (whoCanMessage === 'followers') {
      const currentUser = await User.findById(req.user._id);
      const isFollowing = currentUser.following.some(
        id => id.toString() === userId
      );
      if (!isFollowing) {
        return res.status(403).json({ message: 'You must follow this user to message them' });
      }
    }

    // Find existing chat or create new one
    let chat = await Chat.findOne({
      participants: { $all: [req.user._id, userId] }
    })
      .populate('participants', 'name username avatar');

    if (!chat) {
      chat = await Chat.create({
        participants: [req.user._id, userId]
      });
      chat = await Chat.findById(chat._id)
        .populate('participants', 'name username avatar');
    }

    const otherUserData = chat.participants.find(
      p => p._id.toString() !== req.user._id.toString()
    );

    res.json({ chat: { ...chat.toObject(), otherUser: otherUserData } });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

// Get messages for a chat
router.get('/:chatId/messages', protect, async (req, res) => {
  try {
    const chat = await Chat.findById(req.params.chatId);
    if (!chat) {
      return res.status(404).json({ message: 'Chat not found' });
    }

    // Check if user is participant
    if (!chat.participants.some(p => p.toString() === req.user._id.toString())) {
      return res.status(403).json({ message: 'Not authorized' });
    }

    const messages = await Message.find({ chatId: req.params.chatId })
      .populate('senderId', 'name username avatar')
      .sort({ createdAt: 1 });

    // Mark messages as read
    await Message.updateMany(
      {
        chatId: req.params.chatId,
        senderId: { $ne: req.user._id },
        read: false
      },
      {
        read: true,
        readAt: new Date()
      }
    );

    res.json({ messages });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

// Send a message
router.post('/:chatId/messages', protect, async (req, res) => {
  try {
    const { text } = req.body;
    if (!text || text.trim() === '') {
      return res.status(400).json({ message: 'Message text is required' });
    }

    const chat = await Chat.findById(req.params.chatId);
    if (!chat) {
      return res.status(404).json({ message: 'Chat not found' });
    }

    // Check if user is participant
    if (!chat.participants.some(p => p.toString() === req.user._id.toString())) {
      return res.status(403).json({ message: 'Not authorized' });
    }

    const message = await Message.create({
      chatId: req.params.chatId,
      senderId: req.user._id,
      text: text.trim()
    });

    // Update chat's last message
    chat.lastMessage = message._id;
    chat.lastMessageAt = new Date();
    await chat.save();

    const populatedMessage = await Message.findById(message._id)
      .populate('senderId', 'name username avatar');

    res.status(201).json({ message: populatedMessage });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

export default router;

