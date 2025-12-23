import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { Heart, MessageCircle, Trash2 } from 'lucide-react';
import api from '../api/client';
import { useAuth } from '../context/AuthContext';

const Post = ({ post, onDelete, onLike }) => {
  const { user } = useAuth();
  const [isLiked, setIsLiked] = useState(post.likes?.includes(user?._id) || false);
  const [likeCount, setLikeCount] = useState(post.likes?.length || 0);
  const [showComments, setShowComments] = useState(false);
  const [comments, setComments] = useState([]);
  const [commentText, setCommentText] = useState('');

  useEffect(() => {
    if (showComments && post._id) {
      fetchComments();
    }
  }, [showComments, post._id]);

  const fetchComments = async () => {
    try {
      const { data } = await api.get(`/comments/posts/${post._id}/comments`);
      setComments(data.comments || []);
    } catch (error) {
      console.error('Error fetching comments:', error);
    }
  };

  const handleLike = async () => {
    try {
      await api.post(`/posts/${post._id}/like`);
      setIsLiked(!isLiked);
      setLikeCount(isLiked ? likeCount - 1 : likeCount + 1);
      if (onLike) onLike();
    } catch (error) {
      console.error('Error liking post:', error);
    }
  };

  const handleComment = async (e) => {
    e.preventDefault();
    if (!commentText.trim()) return;

    try {
      const { data } = await api.post(`/comments/posts/${post._id}/comments`, {
        content: commentText
      });
      setComments([...comments, data.comment]);
      setCommentText('');
    } catch (error) {
      console.error('Error adding comment:', error);
    }
  };

  const handleDeleteComment = async (commentId) => {
    try {
      await api.delete(`/comments/${commentId}`);
      setComments(comments.filter(c => c._id !== commentId));
    } catch (error) {
      console.error('Error deleting comment:', error);
    }
  };

  return (
    <div className="rounded-lg border border-gray-200 dark:border-gray-700 bg-white dark:bg-gray-800 p-6 shadow-sm">
      {/* Post Header */}
      <div className="mb-4 flex items-center justify-between gap-4">
        <Link
          to={`/profile/${post.userId._id || post.userId}`}
          className="flex items-center gap-3 min-w-0 flex-1"
        >
          <img
            src={
              post.userId.avatar
                ? post.userId.avatar.startsWith('http')
                  ? post.userId.avatar
                  : post.userId.avatar
                : 'https://via.placeholder.com/40'
            }
            alt={post.userId.name || post.userId.username}
            className="h-10 w-10 rounded-full object-cover flex-shrink-0"
            onError={(e) => {
              e.target.src = 'https://via.placeholder.com/40';
            }}
          />
          <div className="min-w-0 flex-1">
            <p className="font-semibold text-gray-900 dark:text-white break-words">
              {post.userId.name || post.userId.username}
            </p>
            <p className="text-sm text-gray-500 dark:text-gray-400">
              {new Date(post.createdAt).toLocaleDateString()}
            </p>
          </div>
        </Link>
        {user?._id === (post.userId._id || post.userId) && (
          <button
            onClick={() => onDelete(post._id)}
            className="text-red-500 transition-all duration-200 hover:text-red-700 hover:bg-red-50 rounded-lg p-1 active:bg-red-100 active:scale-95"
          >
            <Trash2 className="h-5 w-5" />
          </button>
        )}
      </div>

      {/* Post Content */}
      <p className="mb-4 text-gray-800 dark:text-gray-200">{post.content}</p>

      {/* Post Media */}
      {post.video && (
        <div className="mb-4">
          <video
            src={post.video.startsWith('http') ? post.video : (import.meta.env.VITE_API_URL || 'http://localhost:5001') + post.video}
            controls
            className="w-full rounded-lg"
            style={{ maxHeight: '600px' }}
          />
        </div>
      )}
      {post.image && !post.video && (
        <img
          src={post.image}
          alt="Post"
          className="mb-4 w-full rounded-lg object-cover"
        />
      )}

      {/* Post Actions */}
      <div className="flex items-center gap-6 border-t border-gray-200 dark:border-gray-700 pt-4">
        <button
          onClick={handleLike}
          className={`flex items-center gap-2 transition-all duration-200 rounded-lg px-3 py-2 ${
            isLiked 
              ? 'text-red-500 bg-red-50 hover:bg-red-100 hover:text-red-600 active:bg-red-200 active:scale-90' 
              : 'text-gray-600 hover:text-red-500 hover:bg-red-50 active:text-red-600 active:bg-red-100 active:scale-90'
          }`}
        >
          <Heart className={`h-5 w-5 transition-transform ${isLiked ? 'fill-current scale-110' : ''}`} />
          <span className="font-semibold">{likeCount}</span>
        </button>

        <button
          onClick={() => setShowComments(!showComments)}
          className="flex items-center gap-2 text-gray-600 transition-all duration-200 hover:text-primary hover:bg-blue-50 active:text-primary active:bg-blue-100 active:scale-90 rounded-lg px-3 py-2"
        >
          <MessageCircle className="h-5 w-5" />
          <span className="font-semibold">{post.comments?.length || comments.length || 0}</span>
        </button>
      </div>

      {/* Comments Section */}
      {showComments && (
        <div className="mt-4 border-t border-gray-200 dark:border-gray-700 pt-4">
          <div className="mb-4 space-y-3">
            {comments.map((comment) => (
              <div key={comment._id} className="flex items-start gap-3">
                <img
                  src={
                    comment.userId?.avatar
                      ? comment.userId.avatar.startsWith('http')
                        ? comment.userId.avatar
                        : comment.userId.avatar
                      : 'https://via.placeholder.com/32'
                  }
                  alt={comment.userId?.name}
                  className="h-8 w-8 rounded-full object-cover"
                  onError={(e) => {
                    e.target.src = 'https://via.placeholder.com/32';
                  }}
                />
                <div className="flex-1">
                  <div className="flex items-center justify-between">
                    <Link
                      to={`/profile/${comment.userId?._id || comment.userId}`}
                      className="text-sm font-semibold dark:text-white hover:text-primary dark:hover:text-blue-400 transition-colors"
                    >
                      {comment.userId?.name || comment.userId?.username}
                    </Link>
                    {user?._id === comment.userId?._id && (
                      <button
                        onClick={() => handleDeleteComment(comment._id)}
                        className="text-red-500 transition-all duration-200 hover:text-red-700 hover:bg-red-50 rounded p-1 active:bg-red-100 active:scale-95"
                      >
                        <Trash2 className="h-4 w-4" />
                      </button>
                    )}
                  </div>
                  <p className="text-sm text-gray-700 dark:text-gray-300">{comment.content}</p>
                </div>
              </div>
            ))}
          </div>

          {/* Add Comment Form */}
          <form onSubmit={handleComment} className="flex gap-2">
            <input
              type="text"
              value={commentText}
              onChange={(e) => setCommentText(e.target.value)}
              placeholder="Write a comment..."
              className="flex-1 rounded-lg border border-gray-300 dark:border-gray-600 dark:bg-gray-700 dark:text-white px-4 py-2 focus:border-primary dark:focus:border-blue-400 focus:outline-none"
            />
            <button
              type="submit"
              className="rounded-lg bg-primary px-4 py-2 text-white transition-all duration-200 hover:bg-blue-600 hover:shadow-lg active:bg-blue-700 active:scale-90 shadow-md hover:scale-105"
            >
              Post
            </button>
          </form>
        </div>
      )}
    </div>
  );
};

export default Post;

