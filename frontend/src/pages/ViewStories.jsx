import { useState, useEffect, useRef } from 'react';
import { useNavigate, useLocation } from 'react-router-dom';
import { X, Eye, EyeOff } from 'lucide-react';
import api from '../api/client';
import Navbar from '../components/Navbar';
import { useAuth } from '../context/AuthContext';

const ViewStories = () => {
  const navigate = useNavigate();
  const location = useLocation();
  const { user } = useAuth();
  const [storiesByUser, setStoriesByUser] = useState([]);
  const [currentUserIndex, setCurrentUserIndex] = useState(0);
  const [currentStoryIndex, setCurrentStoryIndex] = useState(0);
  const [anonymous, setAnonymous] = useState(false);
  const [loading, setLoading] = useState(true);
  const timerRef = useRef(null);

  const userId = location.state?.userId;
  const isMyStory = location.state?.isMyStory;

  useEffect(() => {
    fetchStories();
  }, []);

  useEffect(() => {
    if (storiesByUser.length > 0) {
      // Find the user's stories
      const userIndex = storiesByUser.findIndex(
        (item) => item.user._id === userId || (isMyStory && item.user._id === user?._id)
      );
      if (userIndex !== -1) {
        setCurrentUserIndex(userIndex);
      }
      startTimer();
    }
    return () => {
      if (timerRef.current) {
        clearTimeout(timerRef.current);
      }
    };
  }, [storiesByUser, userId]);

  const fetchStories = async () => {
    try {
      setLoading(true);
      const endpoint = isMyStory ? '/stories/my' : '/stories';
      const { data } = await endpoint === '/stories/my' 
        ? await api.get(endpoint)
        : await api.get(endpoint);
      
      if (endpoint === '/stories/my') {
        // Format my stories
        const myStories = data.stories || [];
        if (myStories.length > 0) {
          setStoriesByUser([{
            user: {
              _id: user._id,
              name: user.name,
              username: user.username,
              avatar: user.avatar
            },
            stories: myStories
          }]);
        }
      } else {
        setStoriesByUser(data.storiesByUser || []);
      }
    } catch (error) {
      console.error('Error fetching stories:', error);
    } finally {
      setLoading(false);
    }
  };

  const startTimer = () => {
    if (timerRef.current) {
      clearTimeout(timerRef.current);
    }
    
    const currentStories = storiesByUser[currentUserIndex]?.stories || [];
    if (currentStories.length === 0) return;

    timerRef.current = setTimeout(() => {
      if (currentStoryIndex < currentStories.length - 1) {
        setCurrentStoryIndex(currentStoryIndex + 1);
      } else if (currentUserIndex < storiesByUser.length - 1) {
        setCurrentUserIndex(currentUserIndex + 1);
        setCurrentStoryIndex(0);
      } else {
        navigate('/');
      }
    }, 5000); // 5 seconds per story
  };

  useEffect(() => {
    startTimer();
  }, [currentStoryIndex, currentUserIndex]);

  const handleViewStory = async (storyId) => {
    try {
      await api.post(`/stories/${storyId}/view`, { anonymous });
    } catch (error) {
      console.error('Error viewing story:', error);
    }
  };

  const handleNext = () => {
    const currentStories = storiesByUser[currentUserIndex]?.stories || [];
    if (currentStoryIndex < currentStories.length - 1) {
      setCurrentStoryIndex(currentStoryIndex + 1);
    } else if (currentUserIndex < storiesByUser.length - 1) {
      setCurrentUserIndex(currentUserIndex + 1);
      setCurrentStoryIndex(0);
    } else {
      navigate('/');
    }
  };

  const handlePrevious = () => {
    if (currentStoryIndex > 0) {
      setCurrentStoryIndex(currentStoryIndex - 1);
    } else if (currentUserIndex > 0) {
      setCurrentUserIndex(currentUserIndex - 1);
      const prevStories = storiesByUser[currentUserIndex - 1]?.stories || [];
      setCurrentStoryIndex(prevStories.length - 1);
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-black">
        <Navbar />
        <div className="flex h-[calc(100vh-64px)] items-center justify-center">
          <div className="h-12 w-12 animate-spin rounded-full border-4 border-white border-t-transparent"></div>
        </div>
      </div>
    );
  }

  const currentStories = storiesByUser[currentUserIndex]?.stories || [];
  const currentStory = currentStories[currentStoryIndex];
  const currentUser = storiesByUser[currentUserIndex]?.user;

  if (!currentStory) {
    return (
      <div className="min-h-screen bg-black">
        <Navbar />
        <div className="flex h-[calc(100vh-64px)] items-center justify-center">
          <p className="text-white">No stories available</p>
        </div>
      </div>
    );
  }

  // Mark story as viewed
  useEffect(() => {
    if (currentStory && !isMyStory) {
      handleViewStory(currentStory._id);
    }
  }, [currentStory?._id, anonymous]);

  const progress = ((currentStoryIndex + 1) / currentStories.length) * 100;

  return (
    <div className="relative min-h-screen bg-black">
      <Navbar />
      
      {/* Story Image */}
      <div className="relative h-[calc(100vh-64px)] w-full">
        <img
          src={currentStory.image.startsWith('http') ? currentStory.image : currentStory.image}
          alt="Story"
          className="h-full w-full object-contain"
        />

        {/* Progress Bar */}
        <div className="absolute top-0 left-0 right-0 flex gap-1 p-4">
          {currentStories.map((_, index) => (
            <div
              key={index}
              className="h-1 flex-1 rounded-full bg-white/30"
            >
              <div
                className={`h-full rounded-full bg-white transition-all duration-100 ${
                  index === currentStoryIndex ? 'animate-progress' : ''
                }`}
                style={{
                  width: index < currentStoryIndex ? '100%' : index === currentStoryIndex ? '100%' : '0%'
                }}
              />
            </div>
          ))}
        </div>

        {/* User Info */}
        <div className="absolute top-16 left-4 flex items-center gap-3">
          <img
            src={
              currentUser?.avatar
                ? currentUser.avatar.startsWith('http')
                  ? currentUser.avatar
                  : currentUser.avatar
                : 'https://via.placeholder.com/40'
            }
            alt={currentUser?.name}
            className="h-10 w-10 rounded-full border-2 border-white object-cover"
            onError={(e) => {
              e.target.src = 'https://via.placeholder.com/40';
            }}
          />
          <div>
            <p className="font-semibold text-white">{currentUser?.name || currentUser?.username}</p>
            <p className="text-xs text-white/80">
              {new Date(currentStory.createdAt).toLocaleTimeString()}
            </p>
          </div>
        </div>

        {/* Anonymous Toggle (only if not my story) */}
        {!isMyStory && (
          <div className="absolute top-16 right-4">
            <button
              onClick={() => setAnonymous(!anonymous)}
              className={`flex items-center gap-2 rounded-lg px-3 py-2 text-white transition ${
                anonymous
                  ? 'bg-red-500/80 hover:bg-red-500'
                  : 'bg-black/50 hover:bg-black/70'
              }`}
              title={anonymous ? 'Viewing anonymously' : 'Viewing normally'}
            >
              {anonymous ? (
                <>
                  <EyeOff className="h-4 w-4" />
                  <span className="text-xs">Anonymous</span>
                </>
              ) : (
                <>
                  <Eye className="h-4 w-4" />
                  <span className="text-xs">Visible</span>
                </>
              )}
            </button>
          </div>
        )}

        {/* Close Button */}
        <button
          onClick={() => navigate('/')}
          className="absolute top-4 right-4 rounded-full bg-black/50 p-2 text-white transition hover:bg-black/70"
        >
          <X className="h-6 w-6" />
        </button>

        {/* Navigation Buttons */}
        <button
          onClick={handlePrevious}
          className="absolute left-4 top-1/2 -translate-y-1/2 rounded-full bg-black/50 p-3 text-white transition hover:bg-black/70"
        >
          ←
        </button>
        <button
          onClick={handleNext}
          className="absolute right-4 top-1/2 -translate-y-1/2 rounded-full bg-black/50 p-3 text-white transition hover:bg-black/70"
        >
          →
        </button>
      </div>
    </div>
  );
};

export default ViewStories;

