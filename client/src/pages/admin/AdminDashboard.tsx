import React, { useEffect, useState } from 'react';
import api from '../../services/api';
import { toast } from '../../components/ui/Toast';
import { 
  ShieldAlert, Users, FileText, FileQuestion, BookOpen, 
  Trash2, ToggleLeft, ToggleRight, Plus, Sparkles, Database, Save
} from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import { Navigate } from 'react-router-dom';

export const AdminDashboard: React.FC = () => {
  const { user } = useAuth();
  
  // Guard admin layout
  if (!user || user.role !== 'ADMIN') {
    return <Navigate to="/dashboard" replace />;
  }

  const [activeTab, setActiveTab] = useState<'stats' | 'users' | 'questions'>('stats');
  const [loading, setLoading] = useState(true);
  const [stats, setStats] = useState<any>(null);
  const [users, setUsers] = useState<any[]>([]);
  const [questions, setQuestions] = useState<any[]>([]);

  // Question Creator Form
  const [qType, setQType] = useState('MCQ');
  const [qText, setQText] = useState('');
  const [qTopic, setQTopic] = useState('');
  const [qDifficulty, setQDifficulty] = useState('EASY');
  const [qReference, setQReference] = useState('');
  const [qOptions, setQOptions] = useState('');
  const [qHints, setQHints] = useState('');
  const [qLanguage, setQLanguage] = useState('General');
  const [formSubmitting, setFormSubmitting] = useState(false);

  useEffect(() => {
    fetchAdminDetails();
  }, [activeTab]);

  const fetchAdminDetails = async () => {
    setLoading(true);
    try {
      if (activeTab === 'stats') {
        const res = await api.get('/admin/stats');
        if (res.data && res.data.success) {
          setStats(res.data.stats);
        }
      } else if (activeTab === 'users') {
        const res = await api.get('/admin/users');
        if (res.data && res.data.success) {
          setUsers(res.data.users);
        }
      } else if (activeTab === 'questions') {
        const res = await api.get('/admin/questions');
        if (res.data && res.data.success) {
          setQuestions(res.data.questions);
        }
      }
    } catch (err) {
      toast.error('Failed to load admin panel data.');
    } finally {
      setLoading(false);
    }
  };

  const handleToggleVerify = async (uId: string) => {
    try {
      const res = await api.post(`/admin/users/${uId}/toggle-verify`);
      if (res.data && res.data.success) {
        toast.success(res.data.message);
        setUsers(prev => prev.map(u => u.id === uId ? { ...u, isVerified: !u.isVerified } : u));
      }
    } catch {
      toast.error('Failed to toggle user verification status.');
    }
  };

  const handleDeleteUser = async (uId: string) => {
    if (!window.confirm('Are you sure you want to permanently delete this user?')) return;
    try {
      const res = await api.delete(`/admin/users/${uId}`);
      if (res.data && res.data.success) {
        toast.success('User deleted successfully.');
        setUsers(prev => prev.filter(u => u.id !== uId));
      }
    } catch {
      toast.error('Could not delete user.');
    }
  };

  const handleAddQuestion = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!qText || !qTopic) {
      toast.error('Question text and topic are required.');
      return;
    }

    setFormSubmitting(true);
    try {
      // Parse CSV inputs
      const optionsArray = qOptions ? qOptions.split(',').map(o => o.trim()) : undefined;
      const hintsArray = qHints ? qHints.split(',').map(h => h.trim()) : undefined;

      const res = await api.post('/admin/questions', {
        type: qType,
        questionText: qText,
        difficulty: qDifficulty,
        topic: qTopic,
        language: qLanguage !== 'General' ? qLanguage : undefined,
        options: optionsArray,
        hints: hintsArray,
        referenceAnswer: qReference
      });

      if (res.data && res.data.success) {
        toast.success('Question added to the database bank!');
        // Reset form
        setQText('');
        setQTopic('');
        setQReference('');
        setQOptions('');
        setQHints('');
        
        // Refresh question list
        fetchAdminDetails();
      }
    } catch {
      toast.error('Failed to write question to database.');
    } finally {
      setFormSubmitting(false);
    }
  };

  const handleDeleteQuestion = async (qId: string) => {
    if (!window.confirm('Delete this question from database?')) return;
    try {
      const res = await api.delete(`/admin/questions/${qId}`);
      if (res.data && res.data.success) {
        toast.success('Question removed.');
        setQuestions(prev => prev.filter(q => q.id !== qId));
      }
    } catch {
      toast.error('Failed to remove question.');
    }
  };

  return (
    <div className="space-y-6 text-left relative z-10 font-sans">
      
      {/* Title */}
      <div className="border-b border-slate-800 pb-4">
        <h1 className="text-2xl md:text-3xl font-extrabold text-slate-100 font-sans">System Administration</h1>
        <p className="text-slate-400 text-xs mt-1">Review user roles, manage verification states, update question bank, and read statistics.</p>
      </div>

      {/* Tabs */}
      <div className="flex border-b border-slate-800 gap-4">
        {[
          { id: 'stats', label: 'Platform Analytics', icon: <Database className="w-4 h-4" /> },
          { id: 'users', label: 'User Accounts', icon: <Users className="w-4 h-4" /> },
          { id: 'questions', label: 'Question Bank', icon: <BookOpen className="w-4 h-4" /> },
        ].map((tab) => (
          <button
            key={tab.id}
            onClick={() => setActiveTab(tab.id as any)}
            className={`py-3.5 px-4 font-bold text-xs border-b-2 transition-all flex items-center gap-1.5 ${
              activeTab === tab.id 
                ? 'border-indigo-500 text-indigo-400 font-bold' 
                : 'border-transparent text-slate-500 hover:text-slate-350'
            }`}
          >
            {tab.icon}
            <span>{tab.label}</span>
          </button>
        ))}
      </div>

      {/* Main tab grid view */}
      <div>
        
        {/* TAB 1: Platform Stats */}
        {activeTab === 'stats' && (
          <div className="space-y-6">
            {loading ? (
              <div className="py-8 text-center text-xs text-slate-500 animate-pulse">Loading analytics...</div>
            ) : stats ? (
              <div className="grid grid-cols-2 md:grid-cols-5 gap-6">
                {[
                  { label: 'Total Accounts', val: stats.usersCount, icon: <Users className="w-5 h-5 text-indigo-500" /> },
                  { label: 'Resume Audits', val: stats.resumesCount, icon: <FileText className="w-5 h-5 text-purple-500" /> },
                  { label: 'Mock Sessions', val: stats.mockSessionsCount, icon: <FileQuestion className="w-5 h-5 text-pink-500" /> },
                  { label: 'Practice Solves', val: stats.practiceCount, icon: <Sparkles className="w-5 h-5 text-emerald-500" /> },
                  { label: 'Database Questions', val: stats.questionsCount, icon: <BookOpen className="w-5 h-5 text-amber-500" /> },
                ].map((stat, i) => (
                  <div key={i} className="glass p-5 rounded-3xl space-y-3.5">
                    <div className="p-2.5 rounded-xl bg-slate-800/40 border border-slate-700/50 w-fit">
                      {stat.icon}
                    </div>
                    <div>
                      <div className="text-[10px] font-bold text-slate-500 uppercase tracking-wider">{stat.label}</div>
                      <div className="text-2xl font-black text-slate-100 mt-1 font-sans">{stat.val}</div>
                    </div>
                  </div>
                ))}
              </div>
            ) : (
              <div className="text-center text-xs text-slate-500 py-12">No stats computed.</div>
            )}
          </div>
        )}

        {/* TAB 2: User accounts */}
        {activeTab === 'users' && (
          <div className="glass rounded-3xl overflow-hidden border-slate-800 shadow-2xl">
            <div className="overflow-x-auto">
              <table className="w-full border-collapse">
                <thead>
                  <tr className="border-b border-slate-800/60 text-[10px] font-bold text-slate-500 uppercase tracking-wider text-left">
                    <th className="px-6 py-4">Name</th>
                    <th className="px-6 py-4">Email</th>
                    <th className="px-6 py-4">Role</th>
                    <th className="px-6 py-4">Status</th>
                    <th className="px-6 py-4 text-center">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-800/50">
                  {loading ? (
                    <tr>
                      <td colSpan={5} className="px-6 py-12 text-center text-xs text-slate-500">Loading user registries...</td>
                    </tr>
                  ) : users.length === 0 ? (
                    <tr>
                      <td colSpan={5} className="px-6 py-12 text-center text-xs text-slate-500">No registered users.</td>
                    </tr>
                  ) : (
                    users.map((u) => (
                      <tr key={u.id} className="text-xs text-slate-300 hover:bg-slate-800/10">
                        <td className="px-6 py-4 font-semibold text-slate-200">{u.name}</td>
                        <td className="px-6 py-4">{u.email}</td>
                        <td className="px-6 py-4 capitalize font-semibold">{u.role.toLowerCase()}</td>
                        <td className="px-6 py-4">
                          <span className={`px-2 py-0.5 rounded text-[10px] font-bold ${
                            u.isVerified ? 'bg-emerald-500/10 text-emerald-500' : 'bg-rose-500/10 text-rose-500'
                          }`}>
                            {u.isVerified ? 'Verified' : 'Suspended'}
                          </span>
                        </td>
                        <td className="px-6 py-4 text-center flex items-center justify-center gap-3">
                          <button
                            onClick={() => handleToggleVerify(u.id)}
                            className={`p-1.5 rounded-lg border transition-colors ${
                              u.isVerified 
                                ? 'bg-rose-500/10 border-rose-500/20 text-rose-500' 
                                : 'bg-emerald-500/10 border-emerald-500/20 text-emerald-500'
                            }`}
                            title={u.isVerified ? 'Suspend User access' : 'Verify User access'}
                          >
                            {u.isVerified ? <ToggleRight className="w-4 h-4" /> : <ToggleLeft className="w-4 h-4" />}
                          </button>
                          
                          <button
                            onClick={() => handleDeleteUser(u.id)}
                            className="p-1.5 rounded-lg bg-slate-800 border border-slate-700/60 text-slate-400 hover:text-rose-500 transition-colors"
                            title="Delete User"
                          >
                            <Trash2 className="w-4 h-4" />
                          </button>
                        </td>
                      </tr>
                    ))
                  )}
                </tbody>
              </table>
            </div>
          </div>
        )}

        {/* TAB 3: Question bank */}
        {activeTab === 'questions' && (
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 items-start">
            {/* Creator Form */}
            <div className="lg:col-span-1 glass p-6 rounded-3xl space-y-4">
              <h3 className="font-bold text-slate-200">Create Challenge</h3>
              
              <form onSubmit={handleAddQuestion} className="space-y-4">
                <div>
                  <label className="block text-[10px] uppercase font-bold text-slate-500 tracking-wider mb-2">Question Type</label>
                  <select
                    value={qType}
                    onChange={(e) => setQType(e.target.value)}
                    className="w-full bg-slate-950 border border-slate-800 rounded-xl py-2 px-3 text-xs text-slate-300"
                  >
                    <option value="MCQ">MCQ Options</option>
                    <option value="CODING">Coding Block</option>
                    <option value="SYSTEM_DESIGN">System Design Scenario</option>
                    <option value="BEHAVIORAL">Behavioral</option>
                  </select>
                </div>

                <div>
                  <label className="block text-[10px] uppercase font-bold text-slate-500 tracking-wider mb-2">Topic</label>
                  <input
                    type="text"
                    value={qTopic}
                    onChange={(e) => setQTopic(e.target.value)}
                    placeholder="E.g. Binary Search, Arrays"
                    className="w-full bg-slate-950 border border-slate-800 rounded-xl py-2 px-3 text-xs text-slate-200"
                    required
                  />
                </div>

                <div>
                  <label className="block text-[10px] uppercase font-bold text-slate-500 tracking-wider mb-2">Difficulty</label>
                  <select
                    value={qDifficulty}
                    onChange={(e) => setQDifficulty(e.target.value)}
                    className="w-full bg-slate-950 border border-slate-800 rounded-xl py-2 px-3 text-xs text-slate-300"
                  >
                    <option value="EASY">EASY</option>
                    <option value="MEDIUM">MEDIUM</option>
                    <option value="HARD">HARD</option>
                  </select>
                </div>

                <div>
                  <label className="block text-[10px] uppercase font-bold text-slate-500 tracking-wider mb-2">Question Text</label>
                  <textarea
                    value={qText}
                    onChange={(e) => setQText(e.target.value)}
                    placeholder="Enter question prompt..."
                    className="w-full min-h-[80px] bg-slate-950 border border-slate-800 rounded-xl p-3 text-xs text-slate-200"
                    required
                  />
                </div>

                {qType === 'MCQ' && (
                  <div>
                    <label className="block text-[10px] uppercase font-bold text-slate-500 tracking-wider mb-2">MCQ Options (comma separated)</label>
                    <input
                      type="text"
                      value={qOptions}
                      onChange={(e) => setQOptions(e.target.value)}
                      placeholder="Opt A, Opt B, Opt C, Opt D"
                      className="w-full bg-slate-950 border border-slate-800 rounded-xl py-2 px-3 text-xs text-slate-200"
                    />
                  </div>
                )}

                <div>
                  <label className="block text-[10px] uppercase font-bold text-slate-500 tracking-wider mb-2">Ideal Solution / Reference Answer</label>
                  <textarea
                    value={qReference}
                    onChange={(e) => setQReference(e.target.value)}
                    placeholder="Enter optimal coding answer or explanation criteria..."
                    className="w-full min-h-[80px] bg-slate-950 border border-slate-800 rounded-xl p-3 text-xs text-slate-200 font-mono"
                  />
                </div>

                <div>
                  <label className="block text-[10px] uppercase font-bold text-slate-500 tracking-wider mb-2">Hints (comma separated)</label>
                  <input
                    type="text"
                    value={qHints}
                    onChange={(e) => setQHints(e.target.value)}
                    placeholder="Hint 1, Hint 2"
                    className="w-full bg-slate-950 border border-slate-800 rounded-xl py-2 px-3 text-xs text-slate-200"
                  />
                </div>

                <button
                  type="submit"
                  disabled={formSubmitting}
                  className="w-full bg-indigo-600 hover:bg-indigo-700 py-3 rounded-xl text-xs font-bold text-white transition-all shadow-lg flex items-center justify-center gap-1.5"
                >
                  {formSubmitting ? (
                    <div className="w-4 h-4 border-2 border-white/20 border-t-white rounded-full animate-spin" />
                  ) : (
                    <>
                      Save Question <Save className="w-4 h-4" />
                    </>
                  )}
                </button>
              </form>
            </div>

            {/* Questions bank list */}
            <div className="lg:col-span-2 space-y-4">
              <h3 className="font-bold text-slate-200 text-base">Active Databases Bank ({questions.length})</h3>
              
              <div className="flex flex-col gap-3 max-h-[500px] overflow-y-auto pr-1">
                {loading ? (
                  <div className="text-center text-xs text-slate-500 animate-pulse py-12">Loading bank list...</div>
                ) : questions.length === 0 ? (
                  <div className="text-center text-xs text-slate-500 py-12">Question bank is empty.</div>
                ) : (
                  questions.map((q) => (
                    <div key={q.id} className="glass p-5 rounded-2xl border-slate-850 flex items-start justify-between gap-4">
                      <div>
                        <div className="flex items-center gap-2 text-[9px] font-bold text-slate-500 uppercase tracking-wider">
                          <span className="bg-indigo-500/10 border border-indigo-500/20 text-indigo-400 px-1.5 py-0.5 rounded">{q.type}</span>
                          <span>Topic: {q.topic} | Diff: {q.difficulty}</span>
                        </div>
                        <p className="text-xs font-bold text-slate-300 mt-2 text-left">{q.questionText}</p>
                      </div>

                      <button
                        onClick={() => handleDeleteQuestion(q.id)}
                        className="p-2 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-450 hover:text-rose-500 border border-slate-700/60 transition-colors shrink-0"
                        title="Delete Question"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>
                  ))
                )}
              </div>
            </div>
          </div>
        )}

      </div>

    </div>
  );
};
export default AdminDashboard;
