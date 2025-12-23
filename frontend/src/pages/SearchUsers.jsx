import { useState } from 'react';
import { Link } from 'react-router-dom';
import { Search, UserPlus, UserMinus } from 'lucide-react';
import api from '../api/client';
import Navbar from '../components/Navbar';
import { useAuth } from '../context/AuthContext';

const SearchUsers = () => {
  const { user: currentUser } = useAuth();
  const [searchQuery, setSearchQuery] = useState('');
  const [users, setUsers] = useState([]);
  const [loading, setLoading] = useState(false);
  const [following, setFollowing] = useState(new Set());

  const handleSearch = async (e) => {
    e.preventDefault();
    if (!searchQuery.trim()) {
      setUsers([]);
      return;
    }

    setLoading(true);
    try {
      const { data } = await api.get(`/users/search?q=${encodeURIComponent(searchQuery)}`);
      setUsers(data.users || []);
      
      // Track which users we're following
      const followingSet = new Set();
      data.users?.forEach(u => {
        const followers = u.followers || [];
        if (followers.includes(currentUser?._id)) {
          followingSet.add(u._id);
        }
      });
      setFollowing(followingSet);
    } catch (error) {
      console.error('Error searching users:', error);
      setUsers([]);
    } finally {
      setLoading(false);
    }
  };

  const handleFollow = async (userId) => {
    try {
      await api.post(`/users/${userId}/follow`);
      const newFollowing = new Set(following);
      if (newFollowing.has(userId)) {
        newFollowing.delete(userId);
      } else {
        newFollowing.add(userId);
      }
      setFollowing(newFollowing);
    } catch (error) {
      console.error('Error following user:', error);
    }
  };

  return (
    <div className="min-h-screen bg-gray-50 dark:bg-gray-900">
      <Navbar />

      <div className="container mx-auto px-4 py-8">
        <div className="mx-auto max-w-2xl">
          <h1 className="mb-6 text-3xl font-bold text-gray-900 dark:text-white">Search Users</h1>

          {/* Search Form */}
          <form onSubmit={handleSearch} className="mb-6">
            <div className="flex gap-2">
              <div className="relative flex-1">
                <Search className="absolute left-4 top-1/2 h-5 w-5 -translate-y-1/2 text-gray-400" />
                <input
                  type="text"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  placeholder="Search by username or name..."
                  className="w-full rounded-lg border border-gray-300 dark:border-gray-600 dark:bg-gray-700 dark:text-white py-3 pl-12 pr-4 focus:border-primary dark:focus:border-blue-400 focus:outline-none"
                />
              </div>
              <button
                type="submit"
                disabled={loading}
                className="rounded-lg bg-primary px-6 py-3 font-semibold text-white transition-all duration-200 hover:bg-blue-600 hover:shadow-lg active:bg-blue-700 active:scale-90 shadow-md hover:scale-105 disabled:opacity-50 disabled:cursor-not-allowed disabled:hover:bg-primary disabled:active:scale-100 disabled:hover:scale-100"
              >
                {loading ? 'Searching...' : 'Search'}
              </button>
            </div>
          </form>

          {/* Search Results */}
          {users.length > 0 ? (
            <div className="space-y-4">
              {users.map((user) => (
                <div
                  key={user._id}
                  className="flex items-center justify-between rounded-lg border border-gray-200 dark:border-gray-700 bg-white dark:bg-gray-800 p-4 shadow-sm"
                >
                  <Link
                    to={`/profile/${user._id}`}
                    className="flex flex-1 items-center gap-4 min-w-0"
                  >
                    <img
                      src={
                        user.avatar
                          ? user.avatar.startsWith('http')
                            ? user.avatar
                            : user.avatar
                          : 'https://via.placeholder.com/50'
                      }
                      alt={user.name}
                      className="h-12 w-12 rounded-full object-cover flex-shrink-0"
                      onError={(e) => {
                        e.target.src = 'https://via.placeholder.com/50';
                      }}
                    />
                    <div className="min-w-0 flex-1">
                      <p className="font-semibold text-gray-900 dark:text-white break-words">{user.name}</p>
                      <p className="text-sm text-gray-500 dark:text-gray-400 break-words">@{user.username}</p>
                      {user.bio && (
                        <p className="mt-1 text-sm text-gray-600 dark:text-gray-300 break-words">{user.bio}</p>
                      )}
                    </div>
                  </Link>

                  {user._id !== currentUser?._id && (
                    <button
                      onClick={() => handleFollow(user._id)}
                      className={`flex items-center gap-2 rounded-lg px-4 py-2 font-semibold transition-all duration-200 ${
                        following.has(user._id)
                          ? 'bg-gray-200 text-gray-700 hover:bg-gray-300 hover:text-gray-900 active:bg-gray-400 active:scale-90 shadow-md hover:shadow-lg border-2 border-gray-300'
                          : 'bg-primary text-white hover:bg-blue-600 active:bg-blue-700 active:scale-90 shadow-md hover:shadow-lg hover:scale-105'
                      }`}
                    >
                      {following.has(user._id) ? (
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
                  )}
                </div>
              ))}
            </div>
          ) : searchQuery && !loading ? (
            <div className="rounded-lg border border-gray-200 dark:border-gray-700 bg-white dark:bg-gray-800 p-12 text-center">
              <p className="text-gray-500 dark:text-gray-400">No users found</p>
            </div>
          ) : (
            <div className="rounded-lg border border-gray-200 dark:border-gray-700 bg-white dark:bg-gray-800 p-12 text-center">
              <p className="text-gray-500 dark:text-gray-400">Search for users by username or name</p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default SearchUsers;

