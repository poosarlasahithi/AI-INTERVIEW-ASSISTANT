import React, { useEffect, useState } from 'react';
import api from '../../services/api';
import { Award, Lock, Sparkles, Check } from 'lucide-react';
import { useAuth } from '../../context/AuthContext';

export const Achievements: React.FC = () => {
  const { user } = useAuth();
  const [achievements, setAchievements] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  // List of all potential badges that can be earned on the platform
  const badgesCatalog = [
    {
      badgeName: 'Welcome Boarder',
      description: 'Logged in and set up profile at InterviewAce AI.',
      requirement: 'Complete profile configurations.',
      icon: '⚡',
      color: 'from-yellow-400 to-amber-500'
    },
    {
      badgeName: 'Resume Builder',
      description: 'Uploaded a PDF resume and received AI feedback.',
      requirement: 'Upload resume in parser analyzer.',
      icon: '📝',
      color: 'from-blue-400 to-indigo-500'
    },
    {
      badgeName: 'Practice Master',
      description: 'Solved over 10 practice questions on the platform.',
      requirement: 'Answer 10 practice challenges.',
      icon: '🧠',
      color: 'from-emerald-400 to-teal-500'
    },
    {
      badgeName: 'Interview Ace',
      description: 'Successfully completed your first AI mock interview session.',
      requirement: 'Finish a mock interview.',
      icon: '🏆',
      color: 'from-purple-400 to-pink-500'
    },
    {
      badgeName: 'Streak Star',
      description: 'Maintained a 7-day preparation streak.',
      requirement: 'Reach a 7-day practice streak.',
      icon: '🔥',
      color: 'from-orange-400 to-red-500'
    }
  ];

  useEffect(() => {
    fetchAchievements();
  }, []);

  const fetchAchievements = async () => {
    try {
      const res = await api.get('/leaderboard/achievements');
      if (res.data && res.data.success) {
        setAchievements(res.data.achievements);
      }
    } catch {
      // Fallback mockup
      setAchievements([
        { badgeName: 'Welcome Boarder', unlockedAt: new Date() }
      ]);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="space-y-6 text-left relative z-10 font-sans">
      
      {/* Title */}
      <div className="border-b border-slate-800 pb-4">
        <h1 className="text-2xl md:text-3xl font-extrabold text-slate-100 font-sans">Unlocked Achievements</h1>
        <p className="text-slate-400 text-xs mt-1">Unlock badges and reward points completing milestones across practice categories.</p>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-6">
        {badgesCatalog.map((badge, idx) => {
          const unlockedInfo = achievements.find(a => a.badgeName === badge.badgeName);
          const isUnlocked = !!unlockedInfo;

          return (
            <div 
              key={idx}
              className={`glass p-6 rounded-3xl border transition-all flex flex-col justify-between items-start gap-4 relative overflow-hidden ${
                isUnlocked 
                  ? 'border-indigo-500/25 shadow-lg shadow-indigo-500/5 bg-slate-900/40' 
                  : 'border-slate-800/80 bg-slate-900/10 grayscale opacity-60'
              }`}
            >
              {/* Badge Icon Background Glow */}
              {isUnlocked && (
                <div className={`absolute top-0 right-0 w-24 h-24 rounded-full blur-2xl opacity-15 bg-gradient-to-br ${badge.color}`} />
              )}

              <div className="space-y-3.5">
                {/* Badge Badge/Icon */}
                <div className={`w-14 h-14 rounded-2xl bg-gradient-to-br ${
                  isUnlocked ? badge.color : 'from-slate-800 to-slate-900'
                } flex items-center justify-center text-3xl shadow-lg`}>
                  {badge.icon}
                </div>

                <div>
                  <h3 className="font-extrabold text-sm text-slate-200">{badge.badgeName}</h3>
                  <p className="text-xs text-slate-400 leading-relaxed mt-1">{badge.description}</p>
                </div>
              </div>

              {/* Unlock criteria / Unlock date status */}
              <div className="w-full pt-4 border-t border-slate-800/85 mt-2 flex items-center justify-between text-[10px] font-bold text-slate-500">
                {isUnlocked ? (
                  <span className="text-emerald-400 flex items-center gap-1">
                    <Check className="w-3.5 h-3.5" /> Unlocked {new Date(unlockedInfo.unlockedAt).toLocaleDateString()}
                  </span>
                ) : (
                  <span className="flex items-center gap-1">
                    <Lock className="w-3.5 h-3.5 text-slate-500 shrink-0" />
                    <span>Req: {badge.requirement}</span>
                  </span>
                )}
              </div>

            </div>
          );
        })}
      </div>

    </div>
  );
};
export default Achievements;
