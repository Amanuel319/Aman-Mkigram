import { useState, useEffect } from 'react';
import api from '../api/client';
import Post from '../components/Post';
import Navbar from '../components/Navbar';
import StoriesBar from '../components/StoriesBar';

const Home = () => {
  const [posts, setPosts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [filter, setFilter] = useState('all'); // 'all' or 'following'

  useEffect(() => {
    fetchPosts();
  }, [filter]);

  const fetchPosts = async () => {
    try {
      setLoading(true);
      const endpoint = filter === 'following' ? '/posts/following' : '/posts';
      const { data } = await api.get(endpoint);
      setPosts(data.posts);
    } catch (error) {
      console.error('Error fetching posts:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleDelete = async (postId) => {
    try {
      await api.delete(`/posts/${postId}`);
      setPosts(posts.filter(p => p._id !== postId));
    } catch (error) {
      console.error('Error deleting post:', error);
    }
  };

  const handleLike = () => {
    fetchPosts(); // Refresh to update like counts
  };

  return (
    <div className="min-h-screen bg-gray-50 dark:bg-gray-900">
      <Navbar />

      <div className="container mx-auto px-4 py-8">
        <div className="mx-auto max-w-2xl">
          {/* Stories Bar */}
          <StoriesBar />

          {/* Filter Tabs */}
          <div className="mb-6 flex gap-4">
            <button
              onClick={() => setFilter('all')}
              className={`rounded-lg px-4 py-2 font-semibold transition-all duration-200 ${
                filter === 'all'
                  ? 'bg-primary text-white shadow-lg hover:bg-blue-600 active:bg-blue-700 active:scale-90 ring-2 ring-primary ring-offset-2'
                  : 'bg-white text-gray-700 hover:bg-primary hover:text-white active:bg-primary active:text-white active:scale-90 shadow-sm hover:shadow-lg border-2 border-transparent hover:border-primary'
              }`}
            >
              All Posts
            </button>
            <button
              onClick={() => setFilter('following')}
              className={`rounded-lg px-4 py-2 font-semibold transition-all duration-200 ${
                filter === 'following'
                  ? 'bg-primary text-white shadow-lg hover:bg-blue-600 active:bg-blue-700 active:scale-90 ring-2 ring-primary ring-offset-2'
                  : 'bg-white text-gray-700 hover:bg-primary hover:text-white active:bg-primary active:text-white active:scale-90 shadow-sm hover:shadow-lg border-2 border-transparent hover:border-primary'
              }`}
            >
              Following
            </button>
          </div>

          {/* Posts */}
          {loading ? (
            <div className="flex justify-center py-20">
              <div className="h-12 w-12 animate-spin rounded-full border-4 border-primary border-t-transparent"></div>
            </div>
          ) : posts.length === 0 ? (
            <div className="rounded-lg border border-gray-200 dark:border-gray-700 bg-white dark:bg-gray-800 p-12 text-center">
              <p className="text-gray-500 dark:text-gray-400">No posts yet. Create your first post!</p>
            </div>
          ) : (
            <div className="space-y-6">
              {posts.map((post) => (
                <Post
                  key={post._id}
                  post={post}
                  onDelete={handleDelete}
                  onLike={handleLike}
                />
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default Home;

