import { useState, useEffect } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import api from '../api/client';
import Navbar from '../components/Navbar';
import { useAuth } from '../context/AuthContext';
import { useTheme } from '../context/ThemeContext';
import { Moon, Sun, Lock, Eye, EyeOff, Bell, MessageCircle, UserPlus, Heart } from 'lucide-react';

const Settings = () => {
  const navigate = useNavigate();
  const { id } = useParams();
  const { user } = useAuth();
  const { darkMode, toggleDarkMode } = useTheme();
  const [settings, setSettings] = useState({
    storyPrivacy: 'everyone',
    allowAnonymousStoryViews: true,
    privateAccount: false,
    showActivityStatus: true,
    whoCanMessage: 'everyone',
    likesNotifications: true,
    commentsNotifications: true,
    followersNotifications: true,
    messagesNotifications: true
  });
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    fetchSettings();
  }, []);

  const fetchSettings = async () => {
    try {
      const { data } = await api.get(`/users/${user._id}`);
      if (data.user.settings) {
        setSettings({
          storyPrivacy: data.user.settings.storyPrivacy || 'everyone',
          allowAnonymousStoryViews: data.user.settings.allowAnonymousStoryViews !== false,
          privateAccount: data.user.settings.privateAccount || false,
          showActivityStatus: data.user.settings.showActivityStatus !== false,
          whoCanMessage: data.user.settings.whoCanMessage || 'everyone',
          likesNotifications: data.user.settings.likesNotifications !== false,
          commentsNotifications: data.user.settings.commentsNotifications !== false,
          followersNotifications: data.user.settings.followersNotifications !== false,
          messagesNotifications: data.user.settings.messagesNotifications !== false
        });
      }
    } catch (error) {
      console.error('Error fetching settings:', error);
    }
  };

  const handleSettingChange = async (key, value) => {
    const newSettings = { ...settings, [key]: value };
    setSettings(newSettings);

    try {
      setLoading(true);
      await api.put(`/users/${user._id}`, {
        settings: {
          storyPrivacy: newSettings.storyPrivacy,
          allowAnonymousStoryViews: newSettings.allowAnonymousStoryViews,
          privateAccount: newSettings.privateAccount,
          showActivityStatus: newSettings.showActivityStatus,
          whoCanMessage: newSettings.whoCanMessage,
          likesNotifications: newSettings.likesNotifications,
          commentsNotifications: newSettings.commentsNotifications,
          followersNotifications: newSettings.followersNotifications,
          messagesNotifications: newSettings.messagesNotifications
        }
      });
    } catch (error) {
      setError(error.response?.data?.message || 'Failed to update settings');
      // Revert on error
      setSettings(settings);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-gray-50 dark:bg-gray-900">
      <Navbar />

      <div className="container mx-auto px-4 py-8">
        <div className="mx-auto max-w-3xl">
          <h1 className="mb-6 text-3xl font-bold text-gray-900 dark:text-white">Settings</h1>

          {error && (
            <div className="mb-4 rounded-lg bg-red-50 dark:bg-red-900/20 border border-red-200 dark:border-red-800 p-3 text-red-700 dark:text-red-400">
              {error}
            </div>
          )}

          <div className="space-y-6">
            {/* Story Settings */}
            <div className="rounded-lg border border-gray-200 dark:border-gray-700 bg-white dark:bg-gray-800 p-6 shadow-sm">
              <h2 className="mb-4 text-xl font-semibold text-gray-900 dark:text-white flex items-center gap-2">
                <Eye className="h-5 w-5" />
                Story Settings
              </h2>

              <div className="space-y-4">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="font-medium text-gray-900 dark:text-white">Story Privacy</p>
                    <p className="text-sm text-gray-500 dark:text-gray-400">Who can see your stories</p>
                  </div>
                  <select
                    value={settings.storyPrivacy}
                    onChange={(e) => handleSettingChange('storyPrivacy', e.target.value)}
                    className="rounded-lg border border-gray-300 dark:border-gray-600 dark:bg-gray-700 dark:text-white px-3 py-2 focus:border-primary dark:focus:border-blue-400 focus:outline-none"
                  >
                    <option value="everyone">Everyone</option>
                    <option value="followers">Followers Only</option>
                    <option value="close_friends">Close Friends</option>
                  </select>
                </div>

                <div className="flex items-center justify-between">
                  <div>
                    <p className="font-medium text-gray-900 dark:text-white">Allow Anonymous Views</p>
                    <p className="text-sm text-gray-500 dark:text-gray-400">Let others view your stories without showing in viewer list</p>
                  </div>
                  <button
                    onClick={() => handleSettingChange('allowAnonymousStoryViews', !settings.allowAnonymousStoryViews)}
                    className={`relative h-6 w-11 rounded-full transition-colors ${
                      settings.allowAnonymousStoryViews ? 'bg-primary' : 'bg-gray-300 dark:bg-gray-600'
                    }`}
                  >
                    <span
                      className={`absolute top-0.5 left-0.5 h-5 w-5 rounded-full bg-white transition-transform ${
                        settings.allowAnonymousStoryViews ? 'translate-x-5' : ''
                      }`}
                    />
                  </button>
                </div>
              </div>
            </div>

            {/* Privacy Settings */}
            <div className="rounded-lg border border-gray-200 dark:border-gray-700 bg-white dark:bg-gray-800 p-6 shadow-sm">
              <h2 className="mb-4 text-xl font-semibold text-gray-900 dark:text-white flex items-center gap-2">
                <Lock className="h-5 w-5" />
                Privacy
              </h2>

              <div className="space-y-4">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="font-medium text-gray-900 dark:text-white">Private Account</p>
                    <p className="text-sm text-gray-500 dark:text-gray-400">Only approved followers can see your posts</p>
                  </div>
                  <button
                    onClick={() => handleSettingChange('privateAccount', !settings.privateAccount)}
                    className={`relative h-6 w-11 rounded-full transition-colors ${
                      settings.privateAccount ? 'bg-primary' : 'bg-gray-300 dark:bg-gray-600'
                    }`}
                  >
                    <span
                      className={`absolute top-0.5 left-0.5 h-5 w-5 rounded-full bg-white transition-transform ${
                        settings.privateAccount ? 'translate-x-5' : ''
                      }`}
                    />
                  </button>
                </div>

                <div className="flex items-center justify-between">
                  <div>
                    <p className="font-medium text-gray-900 dark:text-white">Show Activity Status</p>
                    <p className="text-sm text-gray-500 dark:text-gray-400">Show when you're active</p>
                  </div>
                  <button
                    onClick={() => handleSettingChange('showActivityStatus', !settings.showActivityStatus)}
                    className={`relative h-6 w-11 rounded-full transition-colors ${
                      settings.showActivityStatus ? 'bg-primary' : 'bg-gray-300 dark:bg-gray-600'
                    }`}
                  >
                    <span
                      className={`absolute top-0.5 left-0.5 h-5 w-5 rounded-full bg-white transition-transform ${
                        settings.showActivityStatus ? 'translate-x-5' : ''
                      }`}
                    />
                  </button>
                </div>

                <div className="flex items-center justify-between">
                  <div>
                    <p className="font-medium text-gray-900 dark:text-white">Who Can Message You</p>
                    <p className="text-sm text-gray-500 dark:text-gray-400">Control who can send you messages</p>
                  </div>
                  <select
                    value={settings.whoCanMessage}
                    onChange={(e) => handleSettingChange('whoCanMessage', e.target.value)}
                    className="rounded-lg border border-gray-300 dark:border-gray-600 dark:bg-gray-700 dark:text-white px-3 py-2 focus:border-primary dark:focus:border-blue-400 focus:outline-none"
                  >
                    <option value="everyone">Everyone</option>
                    <option value="followers">Followers Only</option>
                    <option value="none">No One</option>
                  </select>
                </div>
              </div>
            </div>

            {/* Notification Settings */}
            <div className="rounded-lg border border-gray-200 dark:border-gray-700 bg-white dark:bg-gray-800 p-6 shadow-sm">
              <h2 className="mb-4 text-xl font-semibold text-gray-900 dark:text-white flex items-center gap-2">
                <Bell className="h-5 w-5" />
                Notifications
              </h2>

              <div className="space-y-4">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-3">
                    <Heart className="h-5 w-5 text-gray-500 dark:text-gray-400" />
                    <div>
                      <p className="font-medium text-gray-900 dark:text-white">Likes</p>
                      <p className="text-sm text-gray-500 dark:text-gray-400">When someone likes your post</p>
                    </div>
                  </div>
                  <button
                    onClick={() => handleSettingChange('likesNotifications', !settings.likesNotifications)}
                    className={`relative h-6 w-11 rounded-full transition-colors ${
                      settings.likesNotifications ? 'bg-primary' : 'bg-gray-300 dark:bg-gray-600'
                    }`}
                  >
                    <span
                      className={`absolute top-0.5 left-0.5 h-5 w-5 rounded-full bg-white transition-transform ${
                        settings.likesNotifications ? 'translate-x-5' : ''
                      }`}
                    />
                  </button>
                </div>

                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-3">
                    <MessageCircle className="h-5 w-5 text-gray-500 dark:text-gray-400" />
                    <div>
                      <p className="font-medium text-gray-900 dark:text-white">Comments</p>
                      <p className="text-sm text-gray-500 dark:text-gray-400">When someone comments on your post</p>
                    </div>
                  </div>
                  <button
                    onClick={() => handleSettingChange('commentsNotifications', !settings.commentsNotifications)}
                    className={`relative h-6 w-11 rounded-full transition-colors ${
                      settings.commentsNotifications ? 'bg-primary' : 'bg-gray-300 dark:bg-gray-600'
                    }`}
                  >
                    <span
                      className={`absolute top-0.5 left-0.5 h-5 w-5 rounded-full bg-white transition-transform ${
                        settings.commentsNotifications ? 'translate-x-5' : ''
                      }`}
                    />
                  </button>
                </div>

                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-3">
                    <UserPlus className="h-5 w-5 text-gray-500 dark:text-gray-400" />
                    <div>
                      <p className="font-medium text-gray-900 dark:text-white">New Followers</p>
                      <p className="text-sm text-gray-500 dark:text-gray-400">When someone follows you</p>
                    </div>
                  </div>
                  <button
                    onClick={() => handleSettingChange('followersNotifications', !settings.followersNotifications)}
                    className={`relative h-6 w-11 rounded-full transition-colors ${
                      settings.followersNotifications ? 'bg-primary' : 'bg-gray-300 dark:bg-gray-600'
                    }`}
                  >
                    <span
                      className={`absolute top-0.5 left-0.5 h-5 w-5 rounded-full bg-white transition-transform ${
                        settings.followersNotifications ? 'translate-x-5' : ''
                      }`}
                    />
                  </button>
                </div>

                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-3">
                    <MessageCircle className="h-5 w-5 text-gray-500 dark:text-gray-400" />
                    <div>
                      <p className="font-medium text-gray-900 dark:text-white">Messages</p>
                      <p className="text-sm text-gray-500 dark:text-gray-400">When someone sends you a message</p>
                    </div>
                  </div>
                  <button
                    onClick={() => handleSettingChange('messagesNotifications', !settings.messagesNotifications)}
                    className={`relative h-6 w-11 rounded-full transition-colors ${
                      settings.messagesNotifications ? 'bg-primary' : 'bg-gray-300 dark:bg-gray-600'
                    }`}
                  >
                    <span
                      className={`absolute top-0.5 left-0.5 h-5 w-5 rounded-full bg-white transition-transform ${
                        settings.messagesNotifications ? 'translate-x-5' : ''
                      }`}
                    />
                  </button>
                </div>
              </div>
            </div>

            {/* Appearance */}
            <div className="rounded-lg border border-gray-200 dark:border-gray-700 bg-white dark:bg-gray-800 p-6 shadow-sm">
              <h2 className="mb-4 text-xl font-semibold text-gray-900 dark:text-white flex items-center gap-2">
                {darkMode ? <Sun className="h-5 w-5" /> : <Moon className="h-5 w-5" />}
                Appearance
              </h2>

              <div className="flex items-center justify-between">
                <div>
                  <p className="font-medium text-gray-900 dark:text-white">Dark Mode</p>
                  <p className="text-sm text-gray-500 dark:text-gray-400">Switch between light and dark theme</p>
                </div>
                <button
                  onClick={toggleDarkMode}
                  className={`relative h-6 w-11 rounded-full transition-colors ${
                    darkMode ? 'bg-primary' : 'bg-gray-300 dark:bg-gray-600'
                  }`}
                >
                  <span
                    className={`absolute top-0.5 left-0.5 h-5 w-5 rounded-full bg-white transition-transform ${
                      darkMode ? 'translate-x-5' : ''
                    }`}
                  />
                </button>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Settings;

