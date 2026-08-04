import React, { useEffect, useState } from 'react';
import { useAuth } from '../../context/AuthContext';
import { useTheme } from '../../context/ThemeContext';
import { Sun, Moon, Flame, Bell, LogOut, Award, User, Menu } from 'lucide-react';
import { useNavigate, Link } from 'react-router-dom';
import api from '../../services/api';
import { toast } from '../ui/Toast';

interface NavbarProps {
  onToggleSidebar: () => void;
}

export const Navbar: React.FC<NavbarProps> = ({ onToggleSidebar }) => {
  const { user, logout } = useAuth();
  const { theme, toggleTheme } = useTheme();
  const navigate = useNavigate();
  const [notifications, setNotifications] = useState<any[]>([]);
  const [showNotifications, setShowNotifications] = useState(false);

  const unreadCount = notifications.filter(n => !n.isRead).length;

  useEffect(() => {
    if (user) {
      fetchNotifications();
    }
  }, [user]);

  const fetchNotifications = async () => {
    try {
      const res = await api.get('/leaderboard/notifications');
      if (res.data && res.data.success) {
        setNotifications(res.data.notifications);
      }
    } catch (err) {
      // Fail silently
    }
  };

  const handleMarkAsRead = async () => {
    if (unreadCount === 0) return;
    try {
      const res = await api.post('/leaderboard/notifications/read');
      if (res.data && res.data.success) {
        setNotifications(prev => prev.map(n => ({ ...n, isRead: true })));
        toast.success('All notifications marked as read.');
      }
    } catch (err) {
      // Fail silently
    }
  };

  const handleLogout = async () => {
    await logout();
    toast.success('Logged out successfully.');
    navigate('/login');
  };

  return (
    <header className="sticky top-0 z-40 w-full glass-nav backdrop-blur-md px-6 py-4 flex items-center justify-between">
      {/* Left side brand / drawer button */}
      <div className="flex items-center gap-4">
        <button
          onClick={onToggleSidebar}
          className="lg:hidden text-slate-400 hover:text-slate-200 transition-colors"
        >
          <Menu className="w-6 h-6" />
        </button>
        <Link to="/" className="flex items-center gap-2">
          <span className="font-extrabold text-2xl tracking-tight bg-gradient-to-r from-indigo-500 via-purple-500 to-pink-500 bg-clip-text text-transparent font-sans">
            InterviewAce AI
          </span>
        </Link>
      </div>

      {/* Right side options */}
      <div className="flex items-center gap-4">
        {/* User Status Badges */}
        {user && (
          <div className="hidden sm:flex items-center gap-3">
            {/* Streak widget */}
            <div className="flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-orange-500/10 border border-orange-500/20 text-orange-500 font-bold text-sm">
              <Flame className="w-4 h-4 fill-orange-500" />
              <span>{user.profile.streak} Day Streak</span>
            </div>
            
            {/* Points / XP badge */}
            <div className="flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-indigo-500/10 border border-indigo-500/20 text-indigo-500 dark:text-indigo-400 font-bold text-sm">
              <Award className="w-4 h-4" />
              <span>{user.profile.xp} XP</span>
            </div>
          </div>
        )}

        {/* Theme Toggler */}
        <button
          onClick={toggleTheme}
          className="p-2 rounded-xl bg-slate-800/40 dark:bg-slate-800/80 border border-slate-700/50 hover:bg-slate-700/40 transition-colors text-slate-400 hover:text-slate-100"
          title="Toggle Theme"
        >
          {theme === 'dark' ? <Sun className="w-5 h-5" /> : <Moon className="w-5 h-5" />}
        </button>

        {/* Notification Bell Dropdown */}
        {user && (
          <div className="relative">
            <button
              onClick={() => setShowNotifications(!showNotifications)}
              className="p-2 rounded-xl bg-slate-800/40 dark:bg-slate-800/80 border border-slate-700/50 hover:bg-slate-700/40 transition-colors text-slate-400 hover:text-slate-100 relative"
            >
              <Bell className="w-5 h-5" />
              {unreadCount > 0 && (
                <span className="absolute -top-1.5 -right-1.5 flex h-5 w-5 items-center justify-center rounded-full bg-rose-500 text-[10px] font-bold text-white ring-2 ring-slate-900">
                  {unreadCount}
                </span>
              )}
            </button>

            {showNotifications && (
              <>
                <div className="fixed inset-0 z-40" onClick={() => setShowNotifications(false)} />
                <div className="absolute right-0 mt-3 w-80 rounded-2xl glass shadow-2xl p-4 z-50 text-left">
                  <div className="flex items-center justify-between border-b border-slate-700/50 pb-2 mb-2">
                    <span className="font-bold text-sm text-slate-200">Notifications</span>
                    {unreadCount > 0 && (
                      <button
                        onClick={handleMarkAsRead}
                        className="text-xs text-indigo-400 hover:text-indigo-300 font-semibold"
                      >
                        Mark all read
                      </button>
                    )}
                  </div>
                  
                  <div className="flex flex-col gap-2 max-h-60 overflow-y-auto">
                    {notifications.length === 0 ? (
                      <div className="py-8 text-center text-xs text-slate-500">
                        No notifications yet.
                      </div>
                    ) : (
                      notifications.map((n) => (
                        <div
                          key={n.id}
                          className={`p-2.5 rounded-xl text-xs transition-colors ${
                            n.isRead ? 'bg-slate-800/20 text-slate-400' : 'bg-indigo-500/10 border border-indigo-500/20 text-slate-200 font-medium'
                          }`}
                        >
                          {n.message}
                          <div className="text-[10px] text-slate-500 mt-1">
                            {new Date(n.createdAt).toLocaleDateString()}
                          </div>
                        </div>
                      ))
                    )}
                  </div>
                </div>
              </>
            )}
          </div>
        )}

        {/* User Account / Logout */}
        {user ? (
          <div className="flex items-center gap-3 pl-2 border-l border-slate-700/40">
            <div className="hidden md:block text-right">
              <div className="text-sm font-semibold text-slate-200">{user.profile.name}</div>
              <div className="text-[11px] text-slate-500 capitalize">{user.role.toLowerCase()}</div>
            </div>
            
            <button
              onClick={handleLogout}
              className="p-2 rounded-xl bg-rose-500/10 border border-rose-500/20 text-rose-500 hover:bg-rose-500/20 transition-colors"
              title="Logout"
            >
              <LogOut className="w-5 h-5" />
            </button>
          </div>
        ) : (
          <div className="flex items-center gap-2">
            <Link
              to="/login"
              className="px-4 py-2 text-sm font-semibold text-slate-300 hover:text-white transition-colors"
            >
              Sign In
            </Link>
            <Link
              to="/signup"
              className="px-4 py-2 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-sm font-semibold text-white transition-colors shadow-lg shadow-indigo-600/30"
            >
              Join Now
            </Link>
          </div>
        )}
      </div>
    </header>
  );
};
export default Navbar;
