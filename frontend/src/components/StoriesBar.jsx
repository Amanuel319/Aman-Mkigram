import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { Plus } from 'lucide-react';
import api from '../api/client';
import { useAuth } from '../context/AuthContext';

const StoriesBar = () => {
  const navigate = useNavigate();
  const { user } = useAuth();
  const [storiesByUser, setStoriesByUser] = useState([]);
  const [myStories, setMyStories] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchStories();
  }, []);

  const fetchStories = async () => {
    try {
      setLoading(true);
      const [storiesRes, myStoriesRes] = await Promise.all([
        api.get('/stories'),
        api.get('/stories/my')
      ]);
      setStoriesByUser(storiesRes.data.storiesByUser || []);
      setMyStories(myStoriesRes.data.stories || []);
    } catch (error) {
      console.error('Error fetching stories:', error);
    } finally {
      setLoading(false);
    }
  };

  if (loading) {
    return (
      <div className="mb-6 flex gap-3 overflow-x-auto pb-2">
        <div className="h-20 w-20 flex-shrink-0 animate-pulse rounded-full bg-gray-200 dark:bg-gray-700"></div>
        <div className="h-20 w-20 flex-shrink-0 animate-pulse rounded-full bg-gray-200 dark:bg-gray-700"></div>
      </div>
    );
  }

  const hasStories = storiesByUser.length > 0 || myStories.length > 0;

  if (!hasStories) {
    return (
      <div className="mb-6 flex gap-3 overflow-x-auto pb-2">
        <button
          onClick={() => navigate('/create-story')}
          className="flex h-20 w-20 flex-shrink-0 flex-col items-center justify-center gap-1 rounded-full border-2 border-dashed border-gray-300 dark:border-gray-600 bg-white dark:bg-gray-800 transition hover:border-primary dark:hover:border-blue-400"
        >
          <Plus className="h-6 w-6 text-gray-400" />
          <span className="text-xs text-gray-500 dark:text-gray-400">Add</span>
        </button>
      </div>
    );
  }

  return (
    <div className="mb-6 flex gap-3 overflow-x-auto pb-2 scrollbar-hide">
      {/* My Story */}
      {myStories.length > 0 ? (
        <button
          onClick={() => navigate('/stories/view', { state: { userId: user._id, isMyStory: true } })}
          className="group relative flex h-20 w-20 flex-shrink-0 flex-col items-center"
        >
          <div className="absolute inset-0 rounded-full bg-gradient-to-tr from-purple-500 via-pink-500 to-yellow-500 p-0.5">
            <div className="h-full w-full rounded-full bg-white dark:bg-gray-900"></div>
          </div>
          <img
            src={user?.avatar || 'https://via.placeholder.com/80'}
            alt="Your story"
            className="absolute inset-1 h-[calc(100%-8px)] w-[calc(100%-8px)] rounded-full object-cover"
          />
          <span className="mt-20 text-xs text-gray-700 dark:text-gray-300">Your story</span>
        </button>
      ) : (
        <button
          onClick={() => navigate('/create-story')}
          className="group relative flex h-20 w-20 flex-shrink-0 flex-col items-center"
        >
          <div className="h-20 w-20 rounded-full border-2 border-gray-300 dark:border-gray-600 bg-white dark:bg-gray-800 p-0.5">
            <div className="flex h-full w-full items-center justify-center rounded-full bg-gray-100 dark:bg-gray-700">
              <Plus className="h-6 w-6 text-gray-400" />
            </div>
          </div>
          <span className="mt-20 text-xs text-gray-700 dark:text-gray-300">Your story</span>
        </button>
      )}

      {/* Other Users' Stories */}
      {storiesByUser.map(({ user: storyUser, stories }) => (
        <button
          key={storyUser._id}
          onClick={() => navigate('/stories/view', { state: { userId: storyUser._id } })}
          className="group relative flex h-20 w-20 flex-shrink-0 flex-col items-center"
        >
          <div className="absolute inset-0 rounded-full bg-gradient-to-tr from-purple-500 via-pink-500 to-yellow-500 p-0.5">
            <div className="h-full w-full rounded-full bg-white dark:bg-gray-900"></div>
          </div>
          <img
            src={
              storyUser.avatar
                ? storyUser.avatar.startsWith('http')
                  ? storyUser.avatar
                  : storyUser.avatar
                : 'https://via.placeholder.com/80'
            }
            alt={storyUser.name}
            className="absolute inset-1 h-[calc(100%-8px)] w-[calc(100%-8px)] rounded-full object-cover"
            onError={(e) => {
              e.target.src = 'https://via.placeholder.com/80';
            }}
          />
          <span className="mt-20 max-w-[80px] truncate text-xs text-gray-700 dark:text-gray-300">
            {storyUser.name || storyUser.username}
          </span>
        </button>
      ))}
    </div>
  );
};

export default StoriesBar;

