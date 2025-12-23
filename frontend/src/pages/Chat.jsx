import { useState, useEffect, useRef } from 'react';
import { useParams, Link, useNavigate } from 'react-router-dom';
import { Send, ArrowLeft } from 'lucide-react';
import api from '../api/client';
import Navbar from '../components/Navbar';
import { useAuth } from '../context/AuthContext';

const Chat = () => {
  const { chatId } = useParams();
  const navigate = useNavigate();
  const { user } = useAuth();
  const [chat, setChat] = useState(null);
  const [messages, setMessages] = useState([]);
  const [messageText, setMessageText] = useState('');
  const [loading, setLoading] = useState(true);
  const messagesEndRef = useRef(null);
  const inputRef = useRef(null);

  useEffect(() => {
    fetchChat();
    fetchMessages();
    
    // Poll for new messages every 2 seconds
    const interval = setInterval(() => {
      fetchMessages();
    }, 2000);

    return () => clearInterval(interval);
  }, [chatId]);

  useEffect(() => {
    scrollToBottom();
  }, [messages]);

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  };

  const fetchChat = async () => {
    try {
      const { data } = await api.get(`/chats/${chatId}/messages`);
      // We'll get chat info from messages endpoint or create a separate endpoint
      // For now, we'll fetch it from the chats list
      const chatsRes = await api.get('/chats');
      const foundChat = chatsRes.data.chats.find(c => c._id === chatId);
      if (foundChat) {
        setChat(foundChat);
      }
    } catch (error) {
      console.error('Error fetching chat:', error);
    }
  };

  const fetchMessages = async () => {
    try {
      const { data } = await api.get(`/chats/${chatId}/messages`);
      setMessages(data.messages || []);
      setLoading(false);
    } catch (error) {
      console.error('Error fetching messages:', error);
      setLoading(false);
    }
  };

  const handleSendMessage = async (e) => {
    e.preventDefault();
    if (!messageText.trim()) return;

    try {
      const { data } = await api.post(`/chats/${chatId}/messages`, {
        text: messageText.trim()
      });
      setMessages([...messages, data.message]);
      setMessageText('');
      inputRef.current?.focus();
    } catch (error) {
      console.error('Error sending message:', error);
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

  const otherUser = chat?.otherUser;

  return (
    <div className="min-h-screen bg-gray-50 dark:bg-gray-900 flex flex-col">
      <Navbar />
      
      <div className="flex-1 flex flex-col max-w-4xl mx-auto w-full">
        {/* Chat Header */}
        <div className="border-b border-gray-200 dark:border-gray-700 bg-white dark:bg-gray-800 p-4">
          <div className="flex items-center gap-4">
            <button
              onClick={() => navigate('/chats')}
              className="p-2 rounded-lg hover:bg-gray-100 dark:hover:bg-gray-700 transition-colors"
            >
              <ArrowLeft className="h-5 w-5 text-gray-600 dark:text-gray-400" />
            </button>
            {otherUser && (
              <Link
                to={`/profile/${otherUser._id}`}
                className="flex items-center gap-3 flex-1"
              >
                <img
                  src={
                    otherUser.avatar
                      ? otherUser.avatar.startsWith('http')
                        ? otherUser.avatar
                        : otherUser.avatar
                      : 'https://via.placeholder.com/40'
                  }
                  alt={otherUser.name}
                  className="h-10 w-10 rounded-full object-cover"
                  onError={(e) => {
                    e.target.src = 'https://via.placeholder.com/40';
                  }}
                />
                <div>
                  <p className="font-semibold text-gray-900 dark:text-white">
                    {otherUser.name || otherUser.username}
                  </p>
                  <p className="text-sm text-gray-500 dark:text-gray-400">
                    @{otherUser.username}
                  </p>
                </div>
              </Link>
            )}
          </div>
        </div>

        {/* Messages */}
        <div className="flex-1 overflow-y-auto p-4 space-y-4">
          {messages.length === 0 ? (
            <div className="text-center text-gray-500 dark:text-gray-400 py-12">
              No messages yet. Start the conversation!
            </div>
          ) : (
            messages.map((message) => {
              const isOwn = message.senderId._id === user?._id || message.senderId === user?._id;
              return (
                <div
                  key={message._id}
                  className={`flex ${isOwn ? 'justify-end' : 'justify-start'}`}
                >
                  <div
                    className={`max-w-xs lg:max-w-md rounded-lg px-4 py-2 ${
                      isOwn
                        ? 'bg-primary text-white'
                        : 'bg-gray-200 dark:bg-gray-700 text-gray-900 dark:text-white'
                    }`}
                  >
                    {!isOwn && (
                      <p className="text-xs font-semibold mb-1 opacity-80">
                        {message.senderId.name || message.senderId.username}
                      </p>
                    )}
                    <p className="break-words">{message.text}</p>
                    <p className={`text-xs mt-1 ${isOwn ? 'text-white/70' : 'text-gray-500 dark:text-gray-400'}`}>
                      {new Date(message.createdAt).toLocaleTimeString([], {
                        hour: '2-digit',
                        minute: '2-digit'
                      })}
                    </p>
                  </div>
                </div>
              );
            })
          )}
          <div ref={messagesEndRef} />
        </div>

        {/* Message Input */}
        <div className="border-t border-gray-200 dark:border-gray-700 bg-white dark:bg-gray-800 p-4">
          <form onSubmit={handleSendMessage} className="flex gap-2">
            <input
              ref={inputRef}
              type="text"
              value={messageText}
              onChange={(e) => setMessageText(e.target.value)}
              placeholder="Type a message..."
              className="flex-1 rounded-lg border border-gray-300 dark:border-gray-600 dark:bg-gray-700 dark:text-white px-4 py-2 focus:border-primary dark:focus:border-blue-400 focus:outline-none"
            />
            <button
              type="submit"
              className="rounded-lg bg-primary px-6 py-2 text-white transition-all duration-200 hover:bg-blue-600 hover:shadow-lg active:bg-blue-700 active:scale-90 shadow-md hover:scale-105 flex items-center gap-2"
            >
              <Send className="h-5 w-5" />
              Send
            </button>
          </form>
        </div>
      </div>
    </div>
  );
};

export default Chat;

