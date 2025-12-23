import { useState, useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { MessageCircle, Search } from 'lucide-react';
import api from '../api/client';
import Navbar from '../components/Navbar';
import { useAuth } from '../context/AuthContext';

const Chats = () => {
  const navigate = useNavigate();
  const { user } = useAuth();
  const [chats, setChats] = useState([]);
  const [loading, setLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState('');

  useEffect(() => {
    fetchChats();
    
    // Refresh chats every 5 seconds
    const interval = setInterval(() => {
      fetchChats();
    }, 5000);

    return () => clearInterval(interval);
  }, []);

  const fetchChats = async () => {
    try {
      const { data } = await api.get('/chats');
      setChats(data.chats || []);
      setLoading(false);
    } catch (error) {
      console.error('Error fetching chats:', error);
      setLoading(false);
    }
  };

  const handleStartChat = async (userId) => {
    try {
      const { data } = await api.post(`/chats/${userId}`);
      navigate(`/chat/${data.chat._id}`);
    } catch (error) {
      console.error('Error starting chat:', error);
      alert(error.response?.data?.message || 'Failed to start chat');
    }
  };

  const filteredChats = chats.filter(chat => {
    if (!searchQuery) return true;
    const otherUser = chat.otherUser;
    const query = searchQuery.toLowerCase();
    return (
      otherUser?.name?.toLowerCase().includes(query) ||
      otherUser?.username?.toLowerCase().includes(query)
    );
  });

  return (
    <div className="min-h-screen bg-gray-50 dark:bg-gray-900">
      <Navbar />

      <div className="container mx-auto px-4 py-8">
        <div className="mx-auto max-w-4xl">
          <div className="mb-6 flex items-center justify-between">
            <h1 className="text-3xl font-bold text-gray-900 dark:text-white">Messages</h1>
          </div>

          {/* Search */}
          <div className="mb-6">
            <div className="relative">
              <Search className="absolute left-3 top-1/2 h-5 w-5 -translate-y-1/2 text-gray-400" />
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Search conversations..."
                className="w-full rounded-lg border border-gray-300 dark:border-gray-600 dark:bg-gray-700 dark:text-white pl-10 pr-4 py-2 focus:border-primary dark:focus:border-blue-400 focus:outline-none"
              />
            </div>
          </div>

          {/* Chats List */}
          {loading ? (
            <div className="flex justify-center py-20">
              <div className="h-12 w-12 animate-spin rounded-full border-4 border-primary border-t-transparent"></div>
            </div>
          ) : filteredChats.length === 0 ? (
            <div className="rounded-lg border border-gray-200 dark:border-gray-700 bg-white dark:bg-gray-800 p-12 text-center">
              <MessageCircle className="mx-auto h-12 w-12 text-gray-400 mb-4" />
              <p className="text-gray-500 dark:text-gray-400">
                {searchQuery ? 'No conversations found' : 'No conversations yet. Start chatting!'}
              </p>
            </div>
          ) : (
            <div className="space-y-2">
              {filteredChats.map((chat) => {
                const otherUser = chat.otherUser;
                const lastMessage = chat.lastMessage;
                const unreadCount = 0; // Can be calculated from messages

                return (
                  <Link
                    key={chat._id}
                    to={`/chat/${chat._id}`}
                    className="flex items-center gap-4 rounded-lg border border-gray-200 dark:border-gray-700 bg-white dark:bg-gray-800 p-4 hover:bg-gray-50 dark:hover:bg-gray-700 transition-colors"
                  >
                    <img
                      src={
                        otherUser?.avatar
                          ? otherUser.avatar.startsWith('http')
                            ? otherUser.avatar
                            : otherUser.avatar
                          : 'https://via.placeholder.com/50'
                      }
                      alt={otherUser?.name}
                      className="h-12 w-12 rounded-full object-cover flex-shrink-0"
                      onError={(e) => {
                        e.target.src = 'https://via.placeholder.com/50';
                      }}
                    />
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center justify-between mb-1">
                        <p className="font-semibold text-gray-900 dark:text-white break-words">
                          {otherUser?.name || otherUser?.username}
                        </p>
                        {lastMessage && (
                          <p className="text-xs text-gray-500 dark:text-gray-400">
                            {new Date(lastMessage.createdAt || chat.lastMessageAt).toLocaleTimeString([], {
                              hour: '2-digit',
                              minute: '2-digit'
                            })}
                          </p>
                        )}
                      </div>
                      {lastMessage ? (
                        <p className="text-sm text-gray-600 dark:text-gray-400 truncate">
                          {lastMessage.text}
                        </p>
                      ) : (
                        <p className="text-sm text-gray-400 dark:text-gray-500 italic">
                          No messages yet
                        </p>
                      )}
                    </div>
                    {unreadCount > 0 && (
                      <div className="flex-shrink-0">
                        <span className="flex h-6 w-6 items-center justify-center rounded-full bg-primary text-xs font-semibold text-white">
                          {unreadCount}
                        </span>
                      </div>
                    )}
                  </Link>
                );
              })}
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default Chats;

