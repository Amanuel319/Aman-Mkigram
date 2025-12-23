import { Link, useNavigate, useLocation } from 'react-router-dom';
import { Home, User, LogOut, Search, Plus, Video, Moon, Sun, Settings as SettingsIcon, MessageCircle } from 'lucide-react';
import { removeToken } from '../utils/auth';
import { useAuth } from '../context/AuthContext';
import { useTheme } from '../context/ThemeContext';

const Navbar = () => {
  const navigate = useNavigate();
  const location = useLocation();
  const { user } = useAuth();
  const { darkMode, toggleDarkMode } = useTheme();

  const isActive = (path) => {
    if (path === '/') {
      return location.pathname === '/';
    }
    return location.pathname.startsWith(path);
  };

  const handleLogout = () => {
    removeToken();
    navigate('/login');
  };

  return (
    <nav className="sticky top-0 z-50 border-b border-gray-200 dark:border-gray-700 bg-white dark:bg-gray-900 shadow-sm">
      <div className="container mx-auto px-4">
        <div className="flex h-16 items-center justify-between">
          <Link to="/" className="text-2xl font-bold text-primary dark:text-blue-400">
            Mkigram
          </Link>

          <div className="flex items-center gap-4">
            <Link
              to="/"
              className={`flex items-center gap-2 rounded-lg px-4 py-2 transition-all duration-200 ${
                isActive('/')
                  ? 'bg-primary text-white dark:bg-blue-600 shadow-md'
                  : 'text-gray-700 dark:text-gray-300 hover:bg-blue-50 dark:hover:bg-gray-800 hover:text-primary dark:hover:text-blue-400'
              } active:scale-90`}
            >
              <Home className="h-5 w-5" />
              <span className="hidden md:inline">Home</span>
            </Link>

            <Link
              to="/search"
              className={`flex items-center gap-2 rounded-lg px-4 py-2 transition-all duration-200 ${
                isActive('/search')
                  ? 'bg-primary text-white dark:bg-blue-600 shadow-md'
                  : 'text-gray-700 dark:text-gray-300 hover:bg-blue-50 dark:hover:bg-gray-800 hover:text-primary dark:hover:text-blue-400'
              } active:scale-90`}
            >
              <Search className="h-5 w-5" />
              <span className="hidden md:inline">Search</span>
            </Link>

            <Link
              to="/reels"
              className={`flex items-center gap-2 rounded-lg px-4 py-2 transition-all duration-200 ${
                isActive('/reels')
                  ? 'bg-primary text-white dark:bg-blue-600 shadow-md'
                  : 'text-gray-700 dark:text-gray-300 hover:bg-blue-50 dark:hover:bg-gray-800 hover:text-primary dark:hover:text-blue-400'
              } active:scale-90`}
            >
              <Video className="h-5 w-5" />
              <span className="hidden md:inline">Reels</span>
            </Link>

            <Link
              to="/chats"
              className={`flex items-center gap-2 rounded-lg px-4 py-2 transition-all duration-200 ${
                isActive('/chats') || isActive('/chat/')
                  ? 'bg-primary text-white dark:bg-blue-600 shadow-md'
                  : 'text-gray-700 dark:text-gray-300 hover:bg-blue-50 dark:hover:bg-gray-800 hover:text-primary dark:hover:text-blue-400'
              } active:scale-90`}
            >
              <MessageCircle className="h-5 w-5" />
              <span className="hidden md:inline">Messages</span>
            </Link>

            <Link
              to="/create-post"
              className="flex items-center gap-2 rounded-lg bg-primary px-4 py-2 text-white transition-all duration-200 hover:bg-blue-600 hover:shadow-lg active:bg-blue-700 active:scale-90 shadow-md hover:scale-105"
            >
              <Plus className="h-5 w-5" />
              <span className="hidden md:inline">Create Post</span>
            </Link>

            <Link
              to={`/profile/${user?._id}`}
              className={`flex items-center gap-2 rounded-lg px-4 py-2 transition-all duration-200 ${
                isActive(`/profile/${user?._id}`)
                  ? 'bg-primary text-white dark:bg-blue-600 shadow-md'
                  : 'text-gray-700 dark:text-gray-300 hover:bg-blue-50 dark:hover:bg-gray-800 hover:text-primary dark:hover:text-blue-400'
              } active:scale-90`}
            >
              <User className="h-5 w-5" />
              <span className="hidden md:inline">Profile</span>
            </Link>

            <Link
              to="/settings"
              className={`flex items-center gap-2 rounded-lg px-4 py-2 transition-all duration-200 ${
                isActive('/settings')
                  ? 'bg-primary text-white dark:bg-blue-600 shadow-md'
                  : 'text-gray-700 dark:text-gray-300 hover:bg-blue-50 dark:hover:bg-gray-800 hover:text-primary dark:hover:text-blue-400'
              } active:scale-90`}
            >
              <SettingsIcon className="h-5 w-5" />
              <span className="hidden md:inline">Settings</span>
            </Link>

            <button
              onClick={(e) => {
                e.preventDefault();
                toggleDarkMode();
              }}
              className="flex items-center gap-2 rounded-lg px-4 py-2 text-gray-700 dark:text-gray-300 transition-all duration-200 hover:bg-gray-100 dark:hover:bg-gray-800 active:bg-gray-200 dark:active:bg-gray-700 active:scale-90"
            >
              {darkMode ? <Sun className="h-5 w-5" /> : <Moon className="h-5 w-5" />}
              <span className="hidden md:inline">{darkMode ? 'Light' : 'Dark'}</span>
            </button>

            <button
              onClick={handleLogout}
              className="flex items-center gap-2 rounded-lg px-4 py-2 text-gray-700 dark:text-gray-300 transition-all duration-200 hover:bg-red-50 dark:hover:bg-red-900/20 hover:text-red-600 dark:hover:text-red-400 active:bg-red-100 dark:active:bg-red-900/30 active:scale-90"
            >
              <LogOut className="h-5 w-5" />
              <span className="hidden md:inline">Logout</span>
            </button>
          </div>
        </div>
      </div>
    </nav>
  );
};

export default Navbar;

