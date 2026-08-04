import React, { useEffect, useState } from 'react';
import { useAuth } from '../../context/AuthContext';
import { 
  Flame, Award, BookOpen, Clock, Play, FileText, Code2, 
  Map, MessageSquare, TrendingUp, HelpCircle, ArrowRight, UserCheck, Brain
} from 'lucide-react';
import { Link } from 'react-router-dom';
import api from '../../services/api';
import { 
  AreaChart, Area, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer 
} from 'recharts';

export const StudentDashboard: React.FC = () => {
  const { user } = useAuth();
  const [loading, setLoading] = useState(true);
  const [roadmap, setRoadmap] = useState<any>(null);
  const [practiceHistory, setPracticeHistory] = useState<any[]>([]);
  const [mockHistory, setMockHistory] = useState<any[]>([]);

  // Default charts data mapping standard preparation progress
  const chartData = [
    { day: 'Mon', xp: 50 },
    { day: 'Tue', xp: 120 },
    { day: 'Wed', xp: 180 },
    { day: 'Thu', xp: 180 },
    { day: 'Fri', xp: 260 },
    { day: 'Sat', xp: 320 },
    { day: 'Sun', xp: user?.profile?.xp || 350 },
  ];

  useEffect(() => {
    const fetchDashboardDetails = async () => {
      try {
        const [roadRes, histRes] = await Promise.all([
          api.get('/roadmap'),
          api.get('/interview/history')
        ]);

        if (roadRes.data && roadRes.data.success) {
          setRoadmap(roadRes.data.roadmap);
        }
        if (histRes.data && histRes.data.success) {
          setPracticeHistory(histRes.data.practiceHistory || []);
          setMockHistory(histRes.data.mockHistory || []);
        }
      } catch (err) {
        // Fail silently
      } finally {
        setLoading(false);
      }
    };

    if (user) {
      fetchDashboardDetails();
    }
  }, [user]);

  const readinessScore = roadmap ? roadmap.estimatedReadiness : 62; // Fallback readiness index

  const quickActions = [
    { to: '/resume-analyzer', label: 'Analyze Resume', desc: 'Get ATS grading & advice', color: 'indigo', icon: <FileText className="w-5 h-5" /> },
    { to: '/dsa-practice', label: 'DSA Editor', desc: 'Code algorithms in JavaScript', color: 'emerald', icon: <Code2 className="w-5 h-5" /> },
    { to: '/mock-interview', label: 'AI Voice Mock', desc: 'Practice with talking avatar', color: 'purple', icon: <MessageSquare className="w-5 h-5" /> },
    { to: '/roadmap', label: 'Career Roadmap', desc: 'Review preparation schedules', color: 'pink', icon: <Map className="w-5 h-5" /> },
  ];

  return (
    <div className="space-y-6 text-left relative z-10">
      
      {/* Welcome Banner */}
      <div className="glass p-6 md:p-8 rounded-3xl relative overflow-hidden flex flex-col md:flex-row items-start md:items-center justify-between gap-6">
        <div className="space-y-2">
          <h1 className="text-2xl md:text-3xl font-extrabold text-slate-100 font-sans">
            Welcome back, {user?.profile.name}!
          </h1>
          <p className="text-slate-400 text-sm max-w-xl">
            You have maintained your streak for {user?.profile.streak} days. Keep practicing to boost your interview readiness index.
          </p>
        </div>
        
        <Link
          to="/mock-interview"
          className="px-5 py-3 rounded-2xl bg-indigo-600 hover:bg-indigo-700 text-sm font-bold text-white transition-all shadow-lg shadow-indigo-600/35 hover:scale-[1.02] flex items-center gap-2"
        >
          Start Mock Session <Play className="w-4 h-4 fill-white" />
        </Link>
      </div>

      {/* Overview stats grids */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        {/* Readiness Index */}
        <div className="glass p-6 rounded-3xl flex flex-col justify-between">
          <div>
            <h2 className="text-slate-400 text-xs font-bold uppercase tracking-wider">Interview Readiness Score</h2>
            <div className="flex items-baseline gap-2 mt-4">
              <span className="text-5xl font-extrabold text-slate-100 font-sans">{readinessScore}%</span>
              <span className="text-xs font-semibold text-emerald-400 flex items-center gap-0.5">
                <TrendingUp className="w-3.5 h-3.5" /> +5% this week
              </span>
            </div>
          </div>
          
          <div className="w-full bg-slate-800/80 rounded-full h-2.5 mt-6 border border-slate-700/40 overflow-hidden">
            <div 
              className="bg-gradient-to-r from-indigo-500 to-purple-500 h-full rounded-full transition-all duration-1000" 
              style={{ width: `${readinessScore}%` }}
            />
          </div>
          <div className="text-[10px] text-slate-500 mt-2">
            Target: 80%+ to unlock FAANG-ready blueprints
          </div>
        </div>

        {/* Streaks Tracker */}
        <div className="glass p-6 rounded-3xl flex flex-col justify-between">
          <div>
            <h2 className="text-slate-400 text-xs font-bold uppercase tracking-wider">Preparation Streak</h2>
            <div className="flex items-baseline gap-2 mt-4">
              <span className="text-5xl font-extrabold text-orange-500 font-sans">{user?.profile.streak} Days</span>
              <span className="text-xs text-orange-400/80 font-medium">Daily Target Complete</span>
            </div>
          </div>
          
          <div className="flex items-center gap-1.5 mt-6">
            {[...Array(7)].map((_, i) => {
              const active = i < (user?.profile.streak || 3);
              return (
                <div 
                  key={i} 
                  className={`flex-1 h-8 rounded-lg flex items-center justify-center font-bold text-xs ${
                    active 
                      ? 'bg-orange-500/20 border border-orange-500/30 text-orange-500' 
                      : 'bg-slate-800/40 border border-slate-800 text-slate-600'
                  }`}
                >
                  <Flame className={`w-3.5 h-3.5 ${active ? 'fill-orange-500' : 'text-slate-600'}`} />
                </div>
              );
            })}
          </div>
          <div className="text-[10px] text-slate-500 mt-2">
            Complete 1 practice every day to maintain fire
          </div>
        </div>

        {/* Daily Objectives */}
        <div className="glass p-6 rounded-3xl flex flex-col justify-between">
          <div>
            <h2 className="text-slate-400 text-xs font-bold uppercase tracking-wider">Today's Goals</h2>
            <div className="mt-4 space-y-3">
              <div className="flex items-center gap-3 text-xs font-semibold text-slate-300">
                <div className="w-5 h-5 rounded-full border border-indigo-500/30 bg-indigo-500/10 flex items-center justify-center text-[10px] text-indigo-400 font-bold">1</div>
                <span>Upload resume for parser audit</span>
              </div>
              <div className="flex items-center gap-3 text-xs font-semibold text-slate-300">
                <div className="w-5 h-5 rounded-full border border-purple-500/30 bg-purple-500/10 flex items-center justify-center text-[10px] text-purple-400 font-bold">2</div>
                <span>Solve "Two Sum" array challenge</span>
              </div>
              <div className="flex items-center gap-3 text-xs font-semibold text-slate-300">
                <div className="w-5 h-5 rounded-full border border-emerald-500/30 bg-emerald-500/10 flex items-center justify-center text-[10px] text-emerald-400 font-bold">3</div>
                <span>Speak 1 HR response practice</span>
              </div>
            </div>
          </div>
          <div className="text-[10px] text-slate-500 mt-2">
            Rewarding +150 XP total upon complete checklist
          </div>
        </div>
      </div>

      {/* Main Grid: Recharts + Quick Actions */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        
        {/* Recharts Analytics Panel */}
        <div className="glass p-6 rounded-3xl lg:col-span-2 space-y-4">
          <div className="flex items-center justify-between">
            <h3 className="font-bold text-slate-200">Activity Analytics</h3>
            <span className="text-xs font-semibold text-indigo-400">Weekly XP Growth</span>
          </div>

          <div className="h-64 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={chartData} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
                <defs>
                  <linearGradient id="colorXp" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#6366F1" stopOpacity={0.4}/>
                    <stop offset="95%" stopColor="#6366F1" stopOpacity={0}/>
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 3" stroke="#334155" opacity={0.2} />
                <XAxis dataKey="day" stroke="#64748B" fontSize={11} tickLine={false} />
                <YAxis stroke="#64748B" fontSize={11} tickLine={false} />
                <Tooltip 
                  contentStyle={{ backgroundColor: '#1E293B', border: '1px solid #334155', borderRadius: '12px' }}
                  labelStyle={{ color: '#94A3B8', fontWeight: 'bold' }}
                />
                <Area type="monotone" dataKey="xp" stroke="#6366F1" strokeWidth={2} fillOpacity={1} fill="url(#colorXp)" />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Quick Actions Panel */}
        <div className="glass p-6 rounded-3xl space-y-4">
          <h3 className="font-bold text-slate-200">Quick Operations</h3>
          <div className="grid grid-cols-1 gap-3">
            {quickActions.map((act, i) => (
              <Link 
                key={i} 
                to={act.to} 
                className="flex items-center justify-between p-3.5 rounded-2xl bg-slate-800/20 hover:bg-slate-800/40 border border-slate-700/30 hover:border-slate-700/60 transition-all group"
              >
                <div className="flex items-center gap-3">
                  <div className={`p-2.5 rounded-xl bg-indigo-500/10 text-indigo-400 group-hover:bg-indigo-500/20 transition-all`}>
                    {act.icon}
                  </div>
                  <div>
                    <div className="text-xs font-bold text-slate-200 group-hover:text-indigo-400 transition-colors">{act.label}</div>
                    <div className="text-[10px] text-slate-500 mt-0.5">{act.desc}</div>
                  </div>
                </div>
                <ArrowRight className="w-4 h-4 text-slate-500 group-hover:text-slate-300 group-hover:translate-x-1 transition-all" />
              </Link>
            ))}
          </div>
        </div>

      </div>

      {/* Bottom Grid: Recent Activity & AI Suggestions */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        
        {/* Recent Practice History */}
        <div className="glass p-6 rounded-3xl space-y-4">
          <h3 className="font-bold text-slate-200">Recent Practices</h3>
          <div className="space-y-3">
            {practiceHistory.length === 0 ? (
              <div className="py-8 text-center text-xs text-slate-500 bg-slate-800/10 rounded-2xl border border-slate-800/60">
                No questions completed yet. Jump into DSA practice!
              </div>
            ) : (
              practiceHistory.slice(0, 3).map((item) => (
                <div key={item.id} className="p-3.5 rounded-2xl bg-slate-800/20 border border-slate-800/50 flex items-center justify-between">
                  <div>
                    <span className="px-2 py-0.5 rounded-md bg-indigo-500/10 border border-indigo-500/20 text-indigo-400 text-[10px] uppercase font-bold">
                      {item.type}
                    </span>
                    <h4 className="text-xs font-bold text-slate-200 mt-1.5 truncate max-w-xs">{item.question}</h4>
                    <div className="text-[10px] text-slate-500 mt-1">Topic: {item.topic} | Score: {item.score}/10</div>
                  </div>
                  
                  <span className="text-xs font-bold text-indigo-400">+{item.score * 5} XP</span>
                </div>
              ))
            )}
          </div>
        </div>

        {/* AI Recommendations */}
        <div className="glass p-6 rounded-3xl space-y-4">
          <h3 className="font-bold text-slate-200">AI Preparation Suggestions</h3>
          <div className="p-4 rounded-2xl bg-gradient-to-tr from-indigo-950/20 to-purple-950/20 border border-indigo-500/20 relative overflow-hidden">
            <div className="flex items-start gap-3 relative z-10">
              <div className="p-2 rounded-xl bg-indigo-500/10 text-indigo-400 shrink-0">
                <Brain className="w-5 h-5 animate-pulse" />
              </div>
              <div className="space-y-2">
                <h4 className="text-xs font-bold text-indigo-300">Personalized Task Recommendations</h4>
                <p className="text-xs text-slate-300 leading-relaxed">
                  {roadmap && roadmap.weakAreas.length > 0 ? (
                    `Based on your study guide, you should review your weak areas: ${roadmap.weakAreas.slice(0, 2).join(', ')}. Complete a mock simulation on these areas to raise your score.`
                  ) : (
                    "To generate personalized suggestions, start by generating your custom study guide under the 'Study Roadmap' panel."
                  )}
                </p>
                <div className="pt-2">
                  <Link 
                    to={roadmap ? "/mock-interview" : "/roadmap"}
                    className="inline-flex items-center gap-1 text-[11px] font-bold text-indigo-400 hover:text-indigo-300"
                  >
                    {roadmap ? "Practice Weak Topics" : "Generate Study Roadmap"}{' '}
                    <ArrowRight className="w-3 h-3" />
                  </Link>
                </div>
              </div>
            </div>
          </div>
        </div>

      </div>

    </div>
  );
};
export default StudentDashboard;
