import React, { useEffect, useState } from 'react';
import api from '../../services/api';
import { Trophy, Award, Crown, Star, Medal, User, ArrowUp } from 'lucide-react';
import { useAuth } from '../../context/AuthContext';

export const LeaderboardPage: React.FC = () => {
  const { user } = useAuth();
  const [standings, setStandings] = useState<any[]>([]);
  const [userRank, setUserRank] = useState(0);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchLeaderboard();
  }, []);

  const fetchLeaderboard = async () => {
    try {
      const res = await api.get('/leaderboard');
      if (res.data && res.data.success) {
        setStandings(res.data.standings);
        setUserRank(res.data.currentUserRank);
      }
    } catch (err) {
      // Fallback mock leaderboard if backend list is empty or down
      const mockStandings = [
        { rank: 1, name: 'Alex Coder', xp: 350, points: 100, userId: user?.id || 'default-student-id' },
        { rank: 2, name: 'Sarah Engineer', xp: 280, points: 90, userId: 'mock-id-2' },
        { rank: 3, name: 'John Doe', xp: 210, points: 70, userId: 'mock-id-3' },
      ];
      setStandings(mockStandings);
      setUserRank(1);
    } finally {
      setLoading(false);
    }
  };

  const getRankBadge = (rank: number) => {
    switch (rank) {
      case 1:
        return <Crown className="w-5 h-5 text-amber-500 fill-amber-500 animate-bounce" />;
      case 2:
        return <Medal className="w-5 h-5 text-slate-400 fill-slate-400" />;
      case 3:
        return <Medal className="w-5 h-5 text-amber-700 fill-amber-700" />;
      default:
        return <span className="font-mono text-slate-500 text-xs">{rank}</span>;
    }
  };

  return (
    <div className="space-y-6 text-left relative z-10 font-sans">
      
      {/* Title */}
      <div className="border-b border-slate-800 pb-4">
        <h1 className="text-2xl md:text-3xl font-extrabold text-slate-100 font-sans">Global Leaderboard</h1>
        <p className="text-slate-400 text-xs mt-1">Compete with peer candidates, earn points completing mock reviews, and rank higher.</p>
      </div>

      {/* User stand block */}
      {userRank > 0 && (
        <div className="glass p-6 rounded-3xl flex items-center justify-between border-indigo-500/20 bg-gradient-to-r from-indigo-950/10 via-slate-900/60 to-purple-950/10">
          <div className="flex items-center gap-4">
            <div className="p-3.5 rounded-2xl bg-indigo-500/10 border border-indigo-500/20 text-indigo-400">
              <Trophy className="w-6 h-6" />
            </div>
            <div>
              <h3 className="text-sm font-extrabold text-slate-200">Your Current Standings</h3>
              <p className="text-[11px] text-slate-500 mt-0.5">Rank determined globally by accumulated experience points (XP).</p>
            </div>
          </div>

          <div className="text-right">
            <div className="text-[10px] text-slate-500 font-bold uppercase tracking-wider">Your Global Rank</div>
            <div className="text-2xl font-black text-indigo-400 mt-1 font-sans">#{userRank}</div>
          </div>
        </div>
      )}

      {/* Main Table */}
      <div className="glass rounded-3xl overflow-hidden border-slate-800/80 shadow-2xl">
        <div className="bg-slate-900/80 px-6 py-4 border-b border-slate-800 flex justify-between items-center">
          <h3 className="font-bold text-slate-200 text-sm">Top Prepared Candidates</h3>
          <span className="text-[10px] font-bold text-indigo-400 bg-indigo-500/10 px-2.5 py-1 rounded-md">
            Updated live
          </span>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="border-b border-slate-800/60 text-[10px] font-bold text-slate-500 uppercase tracking-wider">
                <th className="px-6 py-4 w-20">Rank</th>
                <th className="px-6 py-4">Candidate</th>
                <th className="px-6 py-4 text-right">Points</th>
                <th className="px-6 py-4 text-right">Experience</th>
              </tr>
            </thead>
            
            <tbody className="divide-y divide-slate-800/50">
              {loading ? (
                <tr>
                  <td colSpan={4} className="px-6 py-12 text-center text-xs text-slate-500">Loading standings rankings...</td>
                </tr>
              ) : standings.length === 0 ? (
                <tr>
                  <td colSpan={4} className="px-6 py-12 text-center text-xs text-slate-500">No records found.</td>
                </tr>
              ) : (
                standings.map((item, idx) => {
                  const isSelf = item.userId === user?.id;
                  return (
                    <tr 
                      key={item.id || idx} 
                      className={`text-xs transition-colors hover:bg-slate-800/20 ${
                        isSelf ? 'bg-indigo-500/5 font-semibold' : ''
                      }`}
                    >
                      <td className="px-6 py-4 flex items-center justify-start gap-1">
                        {getRankBadge(item.rank)}
                      </td>
                      <td className="px-6 py-4">
                        <div className="flex items-center gap-3">
                          {item.avatarUrl ? (
                            <img 
                              src={item.avatarUrl} 
                              alt={item.name} 
                              className="w-7 h-7 rounded-full border border-slate-700/60"
                            />
                          ) : (
                            <div className="w-7 h-7 rounded-full bg-slate-800 border border-slate-700/60 flex items-center justify-center font-bold text-slate-400 text-[10px]">
                              {item.name ? item.name.slice(0, 2).toUpperCase() : 'US'}
                            </div>
                          )}
                          <div>
                            <span className="text-slate-200">{item.name}</span>
                            {isSelf && (
                              <span className="ml-2 text-[9px] bg-indigo-500/20 text-indigo-400 px-1.5 py-0.5 rounded-md font-bold uppercase tracking-wider">
                                You
                              </span>
                            )}
                          </div>
                        </div>
                      </td>
                      <td className="px-6 py-4 text-right text-slate-400 font-semibold">{item.points} pts</td>
                      <td className="px-6 py-4 text-right font-bold text-indigo-400 font-sans">{item.xp} XP</td>
                    </tr>
                  );
                })
              )}
            </tbody>
          </table>
        </div>
      </div>

    </div>
  );
};
export default LeaderboardPage;
