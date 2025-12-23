import { useState, useEffect } from 'react';
import { useParams, Link, useNavigate } from 'react-router-dom';
import { UserPlus, UserMinus, Edit, X, MessageCircle } from 'lucide-react';
import api from '../api/client';
import Navbar from '../components/Navbar';
import Post from '../components/Post';
import { useAuth } from '../context/AuthContext';

const Profile = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const { user: currentUser } = useAuth();
  const [profileUser, setProfileUser] = useState(null);
  const [posts, setPosts] = useState([]);
  const [isFollowing, setIsFollowing] = useState(false);
  const [loading, setLoading] = useState(true);
  const [isOwnProfile, setIsOwnProfile] = useState(false);
  const [showFollowersModal, setShowFollowersModal] = useState(false);
  const [showFollowingModal, setShowFollowingModal] = useState(false);
  const [followers, setFollowers] = useState([]);
  const [following, setFollowing] = useState([]);

  useEffect(() => {
    fetchProfile();
  }, [id]);

  const fetchProfile = async () => {
    try {
      setLoading(true);
      const { data } = await api.get(`/users/${id}`);
      setProfileUser(data.user);
      setPosts(data.posts || []);
      setIsFollowing(data.user.followers?.some(f => f._id === currentUser?._id || f === currentUser?._id) || false);
      setIsOwnProfile(currentUser?._id === id);
      
      // Set followers and following lists
      if (data.user.followers) {
        setFollowers(Array.isArray(data.user.followers) ? data.user.followers : []);
      }
      if (data.user.following) {
        setFollowing(Array.isArray(data.user.following) ? data.user.following : []);
      }
    } catch (error) {
      console.error('Error fetching profile:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleFollow = async () => {
    try {
      await api.post(`/users/${id}/follow`);
      setIsFollowing(!isFollowing);
      fetchProfile(); // Refresh to update follower count
    } catch (error) {
      console.error('Error following user:', error);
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

  const handleStartChat = async () => {
    try {
      const { data } = await api.post(`/chats/${id}`);
      navigate(`/chat/${data.chat._id}`);
    } catch (error) {
      console.error('Error starting chat:', error);
      alert(error.response?.data?.message || 'Failed to start chat');
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-gray-50 dark:bg-gray-900">
        <Navbar />
        <div className="flex justify-center py-20">
          <div className="h-12 w-12 animate-spin rounded-full border-4 border-primary border-t-transparent"></div>
        </div>
      </div>
    );
  }

  if (!profileUser) {
    return (
      <div className="min-h-screen bg-gray-50 dark:bg-gray-900">
        <Navbar />
        <div className="container mx-auto px-4 py-8 text-center">
          <p className="text-gray-500 dark:text-gray-400">User not found</p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50 dark:bg-gray-900">
      <Navbar />

      <div className="container mx-auto px-4 py-8">
        <div className="mx-auto max-w-4xl">
          {/* Profile Header */}
          <div className="mb-6 rounded-lg border border-gray-200 dark:border-gray-700 bg-white dark:bg-gray-800 p-6 shadow-sm">
            <div className="flex flex-col items-center md:flex-row md:items-start gap-6">
              <img
                src={
                  profileUser.avatar
                    ? profileUser.avatar.startsWith('http')
                      ? profileUser.avatar
                      : profileUser.avatar
                    : 'https://via.placeholder.com/120'
                }
                alt={profileUser.name}
                className="h-32 w-32 rounded-full object-cover"
                onError={(e) => {
                  e.target.src = 'https://via.placeholder.com/120';
                }}
              />
              <div className="flex-1 text-center md:text-left min-w-0">
                <h1 className="mb-2 text-3xl font-bold text-gray-900 dark:text-white break-words">
                  {profileUser.name}
                </h1>
                <p className="mb-2 text-gray-600 dark:text-gray-400 break-words">@{profileUser.username}</p>
                {profileUser.bio && (
                  <p className="mb-4 text-gray-700 dark:text-gray-300 break-words">{profileUser.bio}</p>
                )}
                <div className="flex flex-wrap items-center justify-center md:justify-start gap-6">
                  <button
                    onClick={() => {}}
                    className="hover:text-primary dark:hover:text-blue-400 transition-colors cursor-pointer"
                  >
                    <span className="font-semibold dark:text-white">{posts.length}</span>
                    <span className="text-gray-600 dark:text-gray-400"> Posts</span>
                  </button>
                  <button
                    onClick={() => setShowFollowersModal(true)}
                    className="hover:text-primary dark:hover:text-blue-400 transition-colors cursor-pointer"
                  >
                    <span className="font-semibold dark:text-white">{followers.length}</span>
                    <span className="text-gray-600 dark:text-gray-400"> Followers</span>
                  </button>
                  <button
                    onClick={() => setShowFollowingModal(true)}
                    className="hover:text-primary dark:hover:text-blue-400 transition-colors cursor-pointer"
                  >
                    <span className="font-semibold dark:text-white">{following.length}</span>
                    <span className="text-gray-600 dark:text-gray-400"> Following</span>
                  </button>
                </div>
              </div>
              <div className="flex gap-2">
                {isOwnProfile ? (
                  <Link
                    to={`/profile/${id}/edit`}
                    className="flex items-center gap-2 rounded-lg bg-primary px-4 py-2 text-white transition-all duration-200 hover:bg-primary/90 active:bg-primary/80 active:scale-95 shadow-sm hover:shadow-md"
                  >
                    <Edit className="h-5 w-5" />
                    Edit Profile
                  </Link>
                ) : (
                  <>
                    <button
                      onClick={handleFollow}
                      className={`flex items-center gap-2 rounded-lg px-4 py-2 font-semibold transition-all duration-200 ${
                        isFollowing
                          ? 'bg-gray-200 dark:bg-gray-700 text-gray-700 dark:text-gray-300 hover:bg-gray-300 dark:hover:bg-gray-600 hover:text-gray-900 dark:hover:text-white active:bg-gray-400 dark:active:bg-gray-500 active:scale-90 shadow-md hover:shadow-lg border-2 border-gray-300 dark:border-gray-600'
                          : 'bg-primary text-white hover:bg-blue-600 active:bg-blue-700 active:scale-90 shadow-md hover:shadow-lg hover:scale-105'
                      }`}
                    >
                      {isFollowing ? (
                        <>
                          <UserMinus className="h-5 w-5" />
                          Unfollow
                        </>
                      ) : (
                        <>
                          <UserPlus className="h-5 w-5" />
                          Follow
                        </>
                      )}
                    </button>
                    <button
                      onClick={handleStartChat}
                      className="flex items-center gap-2 rounded-lg border-2 border-primary dark:border-blue-400 px-4 py-2 text-primary dark:text-blue-400 font-semibold transition-all duration-200 hover:bg-primary hover:text-white dark:hover:bg-blue-400 dark:hover:text-white active:scale-90 shadow-sm hover:shadow-md"
                    >
                      <MessageCircle className="h-5 w-5" />
                      Message
                    </button>
                  </>
                )}
              </div>
            </div>
          </div>

          {/* Followers Modal */}
          {showFollowersModal && (
            <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4">
              <div className="w-full max-w-md rounded-lg border border-gray-200 dark:border-gray-700 bg-white dark:bg-gray-800 shadow-xl">
                <div className="flex items-center justify-between border-b border-gray-200 dark:border-gray-700 p-4">
                  <h3 className="text-xl font-bold text-gray-900 dark:text-white">Followers</h3>
                  <button
                    onClick={() => setShowFollowersModal(false)}
                    className="rounded-lg p-1 text-gray-500 dark:text-gray-400 hover:bg-gray-100 dark:hover:bg-gray-700 transition-colors"
                  >
                    <X className="h-6 w-6" />
                  </button>
                </div>
                <div className="max-h-96 overflow-y-auto p-4">
                  {followers.length === 0 ? (
                    <p className="text-center text-gray-500 dark:text-gray-400">No followers yet</p>
                  ) : (
                    <div className="space-y-3">
                      {followers.map((follower) => (
                        <Link
                          key={follower._id || follower}
                          to={`/profile/${follower._id || follower}`}
                          onClick={() => setShowFollowersModal(false)}
                          className="flex items-center gap-3 rounded-lg p-3 hover:bg-gray-100 dark:hover:bg-gray-700 transition-colors"
                        >
                          <img
                            src={
                              (follower.avatar || follower.avatar)
                                ? (follower.avatar?.startsWith('http') ? follower.avatar : follower.avatar)
                                : 'https://via.placeholder.com/40'
                            }
                            alt={follower.name || follower.username}
                            className="h-10 w-10 rounded-full object-cover"
                            onError={(e) => {
                              e.target.src = 'https://via.placeholder.com/40';
                            }}
                          />
                          <div className="flex-1 min-w-0">
                            <p className="font-semibold text-gray-900 dark:text-white break-words">
                              {follower.name || follower.username}
                            </p>
                            <p className="text-sm text-gray-500 dark:text-gray-400 break-words">
                              @{follower.username}
                            </p>
                          </div>
                        </Link>
                      ))}
                    </div>
                  )}
                </div>
              </div>
            </div>
          )}

          {/* Following Modal */}
          {showFollowingModal && (
            <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4">
              <div className="w-full max-w-md rounded-lg border border-gray-200 dark:border-gray-700 bg-white dark:bg-gray-800 shadow-xl">
                <div className="flex items-center justify-between border-b border-gray-200 dark:border-gray-700 p-4">
                  <h3 className="text-xl font-bold text-gray-900 dark:text-white">Following</h3>
                  <button
                    onClick={() => setShowFollowingModal(false)}
                    className="rounded-lg p-1 text-gray-500 dark:text-gray-400 hover:bg-gray-100 dark:hover:bg-gray-700 transition-colors"
                  >
                    <X className="h-6 w-6" />
                  </button>
                </div>
                <div className="max-h-96 overflow-y-auto p-4">
                  {following.length === 0 ? (
                    <p className="text-center text-gray-500 dark:text-gray-400">Not following anyone yet</p>
                  ) : (
                    <div className="space-y-3">
                      {following.map((followed) => (
                        <Link
                          key={followed._id || followed}
                          to={`/profile/${followed._id || followed}`}
                          onClick={() => setShowFollowingModal(false)}
                          className="flex items-center gap-3 rounded-lg p-3 hover:bg-gray-100 dark:hover:bg-gray-700 transition-colors"
                        >
                          <img
                            src={
                              (followed.avatar || followed.avatar)
                                ? (followed.avatar?.startsWith('http') ? followed.avatar : followed.avatar)
                                : 'https://via.placeholder.com/40'
                            }
                            alt={followed.name || followed.username}
                            className="h-10 w-10 rounded-full object-cover"
                            onError={(e) => {
                              e.target.src = 'https://via.placeholder.com/40';
                            }}
                          />
                          <div className="flex-1 min-w-0">
                            <p className="font-semibold text-gray-900 dark:text-white break-words">
                              {followed.name || followed.username}
                            </p>
                            <p className="text-sm text-gray-500 dark:text-gray-400 break-words">
                              @{followed.username}
                            </p>
                          </div>
                        </Link>
                      ))}
                    </div>
                  )}
                </div>
              </div>
            </div>
          )}

          {/* User Posts */}
          <div className="space-y-6">
            {posts.length === 0 ? (
              <div className="rounded-lg border border-gray-200 dark:border-gray-700 bg-white dark:bg-gray-800 p-12 text-center">
                <p className="text-gray-500 dark:text-gray-400">No posts yet</p>
              </div>
            ) : (
              posts.map((post) => (
                <Post
                  key={post._id}
                  post={post}
                  onDelete={handleDelete}
                />
              ))
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

export default Profile;
