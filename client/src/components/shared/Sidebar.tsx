import React from 'react';
import { NavLink } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import { 
  LayoutDashboard, FileText, Code2, Users, FileQuestion, BookOpen, 
  Map, Trophy, Award, User, ShieldAlert, Settings, HelpCircle, X
} from 'lucide-react';

interface SidebarProps {
  isOpen: boolean;
  onClose: () => void;
}

export const Sidebar: React.FC<SidebarProps> = ({ isOpen, onClose }) => {
  const { user } = useAuth();
  if (!user) return null;

  const links = [
    { to: '/dashboard', label: 'Dashboard', icon: <LayoutDashboard className="w-5 h-5" /> },
    { to: '/resume-analyzer', label: 'Resume Analyzer', icon: <FileText className="w-5 h-5" /> },
    { to: '/dsa-practice', label: 'DSA Practice', icon: <Code2 className="w-5 h-5" /> },
    { to: '/hr-interview', label: 'HR Interview', icon: <Users className="w-5 h-5" /> },
    { to: '/technical-interview', label: 'Technical Prep', icon: <BookOpen className="w-5 h-5" /> },
    { to: '/mock-interview', label: 'AI Mock Interview', icon: <FileQuestion className="w-5 h-5" /> },
    { to: '/question-generator', label: 'Question Generator', icon: <Settings className="w-5 h-5" /> },
    { to: '/company-prep', label: 'Company Prep', icon: <Award className="w-5 h-5" /> },
    { to: '/roadmap', label: 'Study Roadmap', icon: <Map className="w-5 h-5" /> },
    { to: '/leaderboard', label: 'Leaderboard', icon: <Trophy className="w-5 h-5" /> },
    { to: '/profile', label: 'Profile', icon: <User className="w-5 h-5" /> },
  ];

  const adminLinks = [
    { to: '/admin', label: 'Admin Panel', icon: <ShieldAlert className="w-5 h-5 text-rose-500" /> },
  ];

  return (
    <>
      {/* Mobile overlay */}
      {isOpen && (
        <div 
          onClick={onClose} 
          className="fixed inset-0 z-40 bg-slate-950/60 backdrop-blur-sm lg:hidden"
        />
      )}

      {/* Main Drawer Container */}
      <aside 
        className={`fixed top-0 bottom-0 left-0 z-50 w-64 bg-slate-900 border-r border-slate-800 flex flex-col transition-transform duration-300 lg:translate-x-0 ${
          isOpen ? 'translate-x-0' : '-translate-x-full'
        }`}
      >
        {/* Header block */}
        <div className="p-6 border-b border-slate-800/80 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <div className="w-8 h-8 rounded-lg bg-gradient-to-tr from-indigo-500 to-purple-500 flex items-center justify-center font-bold text-white shadow-lg shadow-indigo-500/20">
              ⚡
            </div>
            <span className="font-bold text-lg text-slate-100">Prepare Center</span>
          </div>
          <button 
            onClick={onClose} 
            className="lg:hidden text-slate-400 hover:text-slate-200 transition-colors"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Links Navigation */}
        <nav className="flex-1 overflow-y-auto px-4 py-6 space-y-1">
          {links.map((link) => (
            <NavLink
              key={link.to}
              to={link.to}
              onClick={onClose}
              className={({ isActive }) => 
                `flex items-center gap-3.5 px-4 py-3 rounded-xl text-sm font-semibold transition-all duration-200 ${
                  isActive 
                    ? 'bg-indigo-600 text-white shadow-lg shadow-indigo-600/25' 
                    : 'text-slate-400 hover:text-slate-100 hover:bg-slate-800/50'
                }`
              }
            >
              {link.icon}
              <span>{link.label}</span>
            </NavLink>
          ))}

          {/* Admin Section */}
          {user.role === 'ADMIN' && (
            <div className="pt-6 mt-6 border-t border-slate-800/80">
              <div className="px-4 mb-2 text-[10px] uppercase font-bold text-slate-500 tracking-wider">
                Management
              </div>
              {adminLinks.map((link) => (
                <NavLink
                  key={link.to}
                  to={link.to}
                  onClick={onClose}
                  className={({ isActive }) => 
                    `flex items-center gap-3.5 px-4 py-3 rounded-xl text-sm font-semibold transition-all duration-200 ${
                      isActive 
                        ? 'bg-rose-500/10 border border-rose-500/20 text-rose-500' 
                        : 'text-slate-400 hover:text-slate-100 hover:bg-slate-800/50'
                    }`
                  }
                >
                  {link.icon}
                  <span>{link.label}</span>
                </NavLink>
              ))}
            </div>
          )}
        </nav>

        {/* Footer block */}
        <div className="p-4 border-t border-slate-800 bg-slate-900/50">
          <div className="flex items-center gap-3 px-3 py-2 rounded-xl bg-slate-800/30 text-xs text-slate-500 font-medium">
            <HelpCircle className="w-4 h-4 text-slate-400" />
            <span>Need support? Check FAQs</span>
          </div>
        </div>
      </aside>
    </>
  );
};
export default Sidebar;
