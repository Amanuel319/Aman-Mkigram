import { useState, useEffect, useRef, useCallback } from 'react';
import { Link } from 'react-router-dom';
import { Heart, MessageCircle, Volume2, VolumeX } from 'lucide-react';
import api from '../api/client';
import Navbar from '../components/Navbar';
import { useAuth } from '../context/AuthContext';
import { fetchExternalVideos, formatExternalVideo } from '../services/videoService';

const Reels = () => {
  const { user } = useAuth();
  const [reels, setReels] = useState([]);
  const [loading, setLoading] = useState(true);
  const [loadingMore, setLoadingMore] = useState(false);
  const [currentIndex, setCurrentIndex] = useState(0);
  const [volume, setVolume] = useState(0.7); // 0.0 - 1.0
  const [isMuted, setIsMuted] = useState(false);
  const [externalPage, setExternalPage] = useState(1);
  const [hasMoreExternal, setHasMoreExternal] = useState(true);
  const videoRefs = useRef({});
  const observerRef = useRef(null);
  const lastReelElementRef = useCallback((node) => {
    if (loadingMore) return;
    if (observerRef.current) observerRef.current.disconnect();
    observerRef.current = new IntersectionObserver(entries => {
      if (entries[0].isIntersecting && hasMoreExternal) {
        loadMoreExternalVideos();
      }
    });
    if (node) observerRef.current.observe(node);
  }, [loadingMore, hasMoreExternal]);

  useEffect(() => {
    fetchReels();
  }, []);

  useEffect(() => {
    // When index changes, apply current volume/mute settings to the active video
    const video = videoRefs.current[currentIndex];
    if (video) {
      video.volume = volume;
      video.muted = isMuted;
    }
  }, [currentIndex, reels, volume, isMuted]);

  const applyVolumeToCurrent = (newVolume, newMuted) => {
    const video = videoRefs.current[currentIndex];
    if (video) {
      if (typeof newVolume === 'number') {
        video.volume = newVolume;
      }
      if (typeof newMuted === 'boolean') {
        video.muted = newMuted;
      }
    }
  };

  const handleToggleMute = () => {
    setIsMuted(prev => {
      const next = !prev;
      applyVolumeToCurrent(undefined, next);
      return next;
    });
  };

  const handleChangeVolume = (delta) => {
    setVolume(prev => {
      let next = prev + delta;
      if (next > 1) next = 1;
      if (next < 0) next = 0;
      applyVolumeToCurrent(next, undefined);
      // Auto-mute at 0, unmute if turning up from 0
      if (next === 0 && !isMuted) {
        setIsMuted(true);
        applyVolumeToCurrent(undefined, true);
      } else if (next > 0 && isMuted) {
        setIsMuted(false);
        applyVolumeToCurrent(undefined, false);
      }
      return next;
    });
  };

  const fetchReels = async () => {
    try {
      setLoading(true);
      // Fetch user-uploaded videos
      const { data } = await api.get('/posts?type=video');
      const userReels = data.posts || [];

      // Show local reels immediately
      setReels(userReels);
      setLoading(false);

      // Then fetch external videos in background and append
      const externalData = await fetchExternalVideos(1, 5);
      const externalReels = externalData.videos.map(formatExternalVideo);

      setReels(prev => [...prev, ...externalReels]);
      setExternalPage(2);
      setHasMoreExternal(externalData.hasMore);
    } catch (error) {
      console.error('Error fetching reels:', error);
    } finally {
      setLoading(false);
    }
  };

  const loadMoreExternalVideos = async () => {
    if (loadingMore) return;
    
    try {
      setLoadingMore(true);
      const externalData = await fetchExternalVideos(externalPage, 5);
      const externalReels = externalData.videos.map(formatExternalVideo);
      
      // Filter out duplicates
      setReels(prev => {
        const existingIds = new Set(prev.map(r => r._id));
        const newReels = externalReels.filter(r => !existingIds.has(r._id));
        return [...prev, ...newReels];
      });
      
      setExternalPage(prev => prev + 1);
      setHasMoreExternal(externalData.hasMore);
    } catch (error) {
      console.error('Error loading more videos:', error);
    } finally {
      setLoadingMore(false);
    }
  };

  const handleLike = async (postId, isExternal) => {
    if (isExternal) {
      // For external videos, just update local state
      setReels(reels.map(reel => 
        reel._id === postId 
          ? { 
              ...reel, 
              likes: reel.likes?.includes(user?._id) 
                ? reel.likes.filter(id => id !== user?._id)
                : [...(reel.likes || []), user?._id]
            }
          : reel
      ));
      return;
    }

    try {
      await api.post(`/posts/${postId}/like`);
      setReels(reels.map(reel => 
        reel._id === postId 
          ? { 
              ...reel, 
              likes: reel.likes?.includes(user?._id) 
                ? reel.likes.filter(id => id !== user?._id)
                : [...(reel.likes || []), user?._id]
            }
          : reel
      ));
    } catch (error) {
      console.error('Error liking reel:', error);
    }
  };

  const handleScroll = (e) => {
    const container = e.target;
    const scrollTop = container.scrollTop;
    const itemHeight = container.clientHeight;
    const newIndex = Math.round(scrollTop / itemHeight);
    
    if (newIndex !== currentIndex && newIndex >= 0 && newIndex < reels.length) {
      // Pause previous video
      if (videoRefs.current[currentIndex]) {
        videoRefs.current[currentIndex].pause();
      }
      setCurrentIndex(newIndex);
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

  if (reels.length === 0) {
    return (
      <div className="min-h-screen bg-black">
        <Navbar />
        <div className="flex h-[calc(100vh-64px)] items-center justify-center">
          <p className="text-white">No reels yet. Create your first video post!</p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-black">
      <Navbar />
      <div 
        className="h-[calc(100vh-64px)] overflow-y-scroll snap-y snap-mandatory"
        onScroll={handleScroll}
      >
        {reels.map((reel, index) => {
          const isLast = index === reels.length - 1;
          const isExternal = reel.isExternal || false;
          const videoUrl = reel.video.startsWith('http') 
            ? reel.video 
            : (import.meta.env.VITE_API_URL || 'http://localhost:5001') + reel.video;
          
          return (
            <div
              key={reel._id}
              ref={isLast ? lastReelElementRef : null}
              className="relative flex h-[calc(100vh-64px)] snap-start items-center justify-center"
            >
              {/* Video */}
              <video
                ref={(el) => {
                  videoRefs.current[index] = el;
                }}
                src={videoUrl}
                loop
                // Native controls; our overlay buttons adjust volume/mute
                controls
                className="h-full w-full object-contain"
                playsInline
                preload="metadata"
              />

              {/* External Video Badge */}
              {isExternal && (
                <div className="absolute top-4 right-4">
                  <span className="rounded-full bg-blue-500/80 px-3 py-1 text-xs font-semibold text-white">
                    External
                  </span>
                </div>
              )}

              {/* Overlay Content */}
              <div className="absolute bottom-0 left-0 right-0 bg-gradient-to-t from-black/80 to-transparent p-6">
                <div className="flex items-end gap-4">
                  {/* User Info & Caption */}
                  <div className="flex-1">
                    {isExternal ? (
                      <div className="mb-2 flex items-center gap-3 min-w-0">
                        <img
                          src={reel.userId.avatar || 'https://via.placeholder.com/40'}
                          alt={reel.userId.name}
                          className="h-10 w-10 rounded-full object-cover flex-shrink-0"
                          onError={(e) => {
                            e.target.src = 'https://via.placeholder.com/40';
                          }}
                        />
                        <div className="min-w-0">
                          <span className="font-semibold text-white break-words">
                            {reel.userId.name || reel.userId.username}
                          </span>
                          {reel.views && (
                            <p className="text-xs text-white/70">{reel.views} views</p>
                          )}
                        </div>
                      </div>
                    ) : (
                      <Link
                        to={`/profile/${reel.userId._id || reel.userId}`}
                        className="mb-2 flex items-center gap-3 min-w-0"
                      >
                        <img
                          src={
                            reel.userId.avatar
                              ? reel.userId.avatar.startsWith('http')
                                ? reel.userId.avatar
                                : reel.userId.avatar
                              : 'https://via.placeholder.com/40'
                          }
                          alt={reel.userId.name}
                          className="h-10 w-10 rounded-full object-cover flex-shrink-0"
                          onError={(e) => {
                            e.target.src = 'https://via.placeholder.com/40';
                          }}
                        />
                        <span className="font-semibold text-white break-words min-w-0">
                          {reel.userId.name || reel.userId.username}
                        </span>
                      </Link>
                    )}
                    <p className="text-white break-words">{reel.content}</p>
                  </div>

                  {/* Actions */}
                  <div className="flex flex-col items-center gap-4">
                    {/* Volume controls overlay */}
                    <div className="mb-4 flex flex-col items-center gap-2">
                      <button
                        onClick={handleToggleMute}
                        className="flex items-center justify-center rounded-full bg-black/50 p-2 text-white transition-all duration-200 hover:bg-black/70 active:scale-95"
                        title={isMuted ? 'Unmute' : 'Mute'}
                      >
                        {isMuted || volume === 0 ? (
                          <VolumeX className="h-5 w-5" />
                        ) : (
                          <Volume2 className="h-5 w-5" />
                        )}
                      </button>
                      <div className="flex items-center gap-1 rounded-full bg-black/40 px-2 py-1">
                        <button
                          type="button"
                          onClick={() => handleChangeVolume(-0.1)}
                          className="px-2 text-xs text-white transition-all duration-200 hover:text-blue-300 active:scale-95"
                        >
                          -
                        </button>
                        <span className="text-xs text-white">
                          {Math.round(volume * 100)}%
                        </span>
                        <button
                          type="button"
                          onClick={() => handleChangeVolume(0.1)}
                          className="px-2 text-xs text-white transition-all duration-200 hover:text-blue-300 active:scale-95"
                        >
                          +
                        </button>
                      </div>
                    </div>

                    <button
                      onClick={() => handleLike(reel._id, isExternal)}
                      className={`flex flex-col items-center gap-1 transition-all duration-200 rounded-lg p-2 ${
                        reel.likes?.includes(user?._id) || reel.likes?.some(id => id === user?._id)
                          ? 'text-red-500 bg-red-500/20 hover:bg-red-500/30 hover:text-red-400 active:scale-90'
                          : 'text-white hover:text-red-500 hover:bg-red-500/20 active:text-red-400 active:bg-red-500/30 active:scale-90'
                      }`}
                    >
                      <Heart
                        className={`h-8 w-8 ${
                          reel.likes?.includes(user?._id) || reel.likes?.some(id => id === user?._id) ? 'fill-current' : ''
                        }`}
                      />
                      <span className="text-sm">
                        {reel.likes?.length || 0}
                      </span>
                    </button>

                    <button className="flex flex-col items-center gap-1 text-white transition-all duration-200 hover:text-primary hover:bg-primary/20 active:text-primary active:bg-primary/30 active:scale-90 rounded-lg p-2">
                      <MessageCircle className="h-8 w-8" />
                      <span className="text-sm font-semibold">
                        {reel.comments?.length || 0}
                      </span>
                    </button>
                  </div>
                </div>
              </div>

            </div>
          );
        })}
        
        {/* Loading More Indicator */}
        {loadingMore && (
          <div className="flex h-[calc(100vh-64px)] items-center justify-center">
            <div className="h-12 w-12 animate-spin rounded-full border-4 border-white border-t-transparent"></div>
          </div>
        )}
      </div>
    </div>
  );
};

export default Reels;
