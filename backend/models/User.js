import mongoose from 'mongoose';
import bcrypt from 'bcryptjs';

const userSchema = new mongoose.Schema({
  username: {
    type: String,
    required: true,
    unique: true,
    trim: true
  },
  email: {
    type: String,
    required: true,
    unique: true,
    trim: true,
    lowercase: true
  },
  password: {
    type: String,
    required: true,
    minlength: 6
  },
  name: {
    type: String,
    required: true,
    trim: true
  },
  bio: {
    type: String,
    default: ''
  },
  avatar: {
    type: String,
    default: ''
  },
  followers: [{
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User'
  }],
  following: [{
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User'
  }],
  settings: {
    storyPrivacy: {
      type: String,
      enum: ['everyone', 'followers', 'close_friends'],
      default: 'everyone'
    },
    allowAnonymousStoryViews: {
      type: Boolean,
      default: true
    },
    privateAccount: {
      type: Boolean,
      default: false
    },
    showActivityStatus: {
      type: Boolean,
      default: true
    },
    whoCanMessage: {
      type: String,
      enum: ['everyone', 'followers', 'none'],
      default: 'everyone'
    },
    likesNotifications: {
      type: Boolean,
      default: true
    },
    commentsNotifications: {
      type: Boolean,
      default: true
    },
    followersNotifications: {
      type: Boolean,
      default: true
    },
    messagesNotifications: {
      type: Boolean,
      default: true
    }
  }
}, {
  timestamps: true
});

// Hash password before saving
userSchema.pre('save', async function(next) {
  if (!this.isModified('password')) return next();
  this.password = await bcrypt.hash(this.password, 10);
  next();
});

// Compare password method
userSchema.methods.comparePassword = async function(candidatePassword) {
  return await bcrypt.compare(candidatePassword, this.password);
};

export default mongoose.model('User', userSchema);

