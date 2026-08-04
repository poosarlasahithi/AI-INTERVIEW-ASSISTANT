import React, { useEffect, useState } from 'react';
import api from '../../services/api';
import { useAuth } from '../../context/AuthContext';
import { toast } from '../../components/ui/Toast';
import { 
  User, Mail, School, BookOpen, Calendar, 
  Linkedin, Github, Globe, Award, Sparkles, Plus, X, Save
} from 'lucide-react';

export const ProfilePage: React.FC = () => {
  const { user, updateUserState } = useAuth() as any;
  const [loading, setLoading] = useState(false);

  // Edit fields state
  const [name, setName] = useState('');
  const [college, setCollege] = useState('');
  const [degree, setDegree] = useState('');
  const [gradYear, setGradYear] = useState(2026);
  const [linkedin, setLinkedin] = useState('');
  const [github, setGithub] = useState('');
  const [portfolio, setPortfolio] = useState('');
  
  // Skills list state
  const [skills, setSkills] = useState<string[]>([]);
  const [skillInput, setSkillInput] = useState('');

  useEffect(() => {
    if (user && user.profile) {
      setName(user.profile.name || '');
      setCollege(user.profile.college || '');
      setDegree(user.profile.degree || '');
      setGradYear(user.profile.gradYear || 2026);
      setLinkedin(user.profile.linkedin || '');
      setGithub(user.profile.github || '');
      setPortfolio(user.profile.portfolio || '');
      setSkills(user.profile.skills || []);
    }
  }, [user]);

  const handleAddSkill = (e: React.FormEvent) => {
    e.preventDefault();
    const clean = skillInput.trim();
    if (clean && !skills.includes(clean)) {
      setSkills(prev => [...prev, clean]);
      setSkillInput('');
    }
  };

  const handleRemoveSkill = (tag: string) => {
    setSkills(prev => prev.filter(s => s !== tag));
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    
    try {
      const res = await api.put('/profile', {
        name,
        college,
        degree,
        gradYear,
        linkedin,
        github,
        portfolio,
        skills
      });

      if (res.data && res.data.success) {
        toast.success('Profile updated successfully!');
        if (updateUserState) {
          updateUserState(res.data.profile); // Sync auth state cache
        }
      }
    } catch (err) {
      toast.error('Failed to update profile settings.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="space-y-6 text-left relative z-10 font-sans">
      
      {/* Title */}
      <div className="border-b border-slate-800 pb-4">
        <h1 className="text-2xl md:text-3xl font-extrabold text-slate-100 font-sans">Profile Settings</h1>
        <p className="text-slate-400 text-xs mt-1">Manage academic details, portfolio endpoints, and targeted technical skills.</p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 items-start">
        
        {/* Left Side: Avatar Card */}
        <div className="lg:col-span-1 glass p-6 rounded-3xl text-center space-y-6">
          <div className="w-24 h-24 rounded-full border-4 border-slate-800 bg-slate-950 flex items-center justify-center font-bold text-slate-400 text-3xl mx-auto overflow-hidden">
            {user?.profile.avatarUrl ? (
              <img src={user.profile.avatarUrl} alt={name} className="w-full h-full object-cover" />
            ) : (
              name.slice(0, 2).toUpperCase()
            )}
          </div>

          <div>
            <h2 className="text-lg font-extrabold text-slate-200">{name || 'Alex Coder'}</h2>
            <p className="text-xs text-slate-500 mt-0.5">{user?.email}</p>
          </div>

          <div className="pt-4 border-t border-slate-800 flex items-center justify-around text-center">
            <div>
              <div className="text-xs text-slate-500 font-bold uppercase tracking-wider">Streak</div>
              <div className="text-base font-bold text-orange-500 mt-1">{user?.profile.streak || 0} days</div>
            </div>
            <div>
              <div className="text-xs text-slate-500 font-bold uppercase tracking-wider">XP Points</div>
              <div className="text-base font-bold text-indigo-400 mt-1">{user?.profile.xp || 0} XP</div>
            </div>
          </div>
        </div>

        {/* Right Side: Edit Form */}
        <div className="lg:col-span-2 glass p-8 rounded-3xl">
          <form onSubmit={handleSubmit} className="space-y-6">
            
            <h3 className="font-extrabold text-slate-200 text-base">Edit Details</h3>
            
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
              
              <div>
                <label className="block text-xs font-semibold text-slate-400 uppercase tracking-wider mb-2">
                  Full Name
                </label>
                <div className="relative">
                  <User className="absolute left-3.5 top-3.5 w-4 h-4 text-slate-500" />
                  <input
                    type="text"
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    className="w-full bg-slate-950 border border-slate-800 rounded-xl py-3 pl-11 pr-4 text-sm text-slate-200 focus:outline-none"
                    required
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-400 uppercase tracking-wider mb-2">
                  Email (read-only)
                </label>
                <div className="relative">
                  <Mail className="absolute left-3.5 top-3.5 w-4 h-4 text-slate-650" />
                  <input
                    type="email"
                    value={user?.email || ''}
                    className="w-full bg-slate-950/40 border border-slate-850 rounded-xl py-3 pl-11 pr-4 text-sm text-slate-500 cursor-not-allowed focus:outline-none"
                    readOnly
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-400 uppercase tracking-wider mb-2">
                  College / University
                </label>
                <div className="relative">
                  <School className="absolute left-3.5 top-3.5 w-4 h-4 text-slate-500" />
                  <input
                    type="text"
                    value={college}
                    onChange={(e) => setCollege(e.target.value)}
                    placeholder="Enter university"
                    className="w-full bg-slate-950 border border-slate-800 rounded-xl py-3 pl-11 pr-4 text-sm text-slate-200 focus:outline-none"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-400 uppercase tracking-wider mb-2">
                  Degree Course
                </label>
                <div className="relative">
                  <BookOpen className="absolute left-3.5 top-3.5 w-4 h-4 text-slate-500" />
                  <input
                    type="text"
                    value={degree}
                    onChange={(e) => setDegree(e.target.value)}
                    placeholder="B.Tech, MS Computer Science"
                    className="w-full bg-slate-950 border border-slate-800 rounded-xl py-3 pl-11 pr-4 text-sm text-slate-200 focus:outline-none"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-400 uppercase tracking-wider mb-2">
                  Graduation Year
                </label>
                <div className="relative">
                  <Calendar className="absolute left-3.5 top-3.5 w-4 h-4 text-slate-500" />
                  <input
                    type="number"
                    value={gradYear}
                    onChange={(e) => setGradYear(parseInt(e.target.value))}
                    className="w-full bg-slate-950 border border-slate-800 rounded-xl py-3 pl-11 pr-4 text-sm text-slate-200 focus:outline-none"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-400 uppercase tracking-wider mb-2">
                  LinkedIn Profile URL
                </label>
                <div className="relative">
                  <Linkedin className="absolute left-3.5 top-3.5 w-4 h-4 text-slate-500" />
                  <input
                    type="url"
                    value={linkedin}
                    onChange={(e) => setLinkedin(e.target.value)}
                    placeholder="https://linkedin.com/in/username"
                    className="w-full bg-slate-950 border border-slate-800 rounded-xl py-3 pl-11 pr-4 text-sm text-slate-205 focus:outline-none"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-400 uppercase tracking-wider mb-2">
                  GitHub Profile URL
                </label>
                <div className="relative">
                  <Github className="absolute left-3.5 top-3.5 w-4 h-4 text-slate-500" />
                  <input
                    type="url"
                    value={github}
                    onChange={(e) => setGithub(e.target.value)}
                    placeholder="https://github.com/username"
                    className="w-full bg-slate-950 border border-slate-800 rounded-xl py-3 pl-11 pr-4 text-sm text-slate-205 focus:outline-none"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-400 uppercase tracking-wider mb-2">
                  Portfolio Website URL
                </label>
                <div className="relative">
                  <Globe className="absolute left-3.5 top-3.5 w-4 h-4 text-slate-500" />
                  <input
                    type="url"
                    value={portfolio}
                    onChange={(e) => setPortfolio(e.target.value)}
                    placeholder="https://mywebsite.dev"
                    className="w-full bg-slate-950 border border-slate-800 rounded-xl py-3 pl-11 pr-4 text-sm text-slate-205 focus:outline-none"
                  />
                </div>
              </div>

            </div>

            {/* Technical Skills Manager */}
            <div className="space-y-3 pt-6 border-t border-slate-800/85">
              <label className="block text-xs font-semibold text-slate-400 uppercase tracking-wider">
                Target Professional Skills
              </label>
              
              <div className="flex flex-wrap gap-1.5 mb-2">
                {skills.length === 0 ? (
                  <span className="text-[10px] text-slate-500 italic">No skills added yet.</span>
                ) : (
                  skills.map((skill) => (
                    <span 
                      key={skill} 
                      className="px-2.5 py-1 rounded bg-indigo-500/10 border border-indigo-500/20 text-indigo-400 text-xs font-semibold flex items-center gap-1"
                    >
                      <span>{skill}</span>
                      <button 
                        type="button" 
                        onClick={() => handleRemoveSkill(skill)}
                        className="text-slate-500 hover:text-slate-300 transition-colors"
                      >
                        <X className="w-3.5 h-3.5" />
                      </button>
                    </span>
                  ))
                )}
              </div>

              {/* Tag add form */}
              <div className="flex gap-2">
                <input
                  type="text"
                  value={skillInput}
                  onChange={(e) => setSkillInput(e.target.value)}
                  placeholder="Enter skill tag (e.g. Docker, TypeScript)"
                  className="bg-slate-950 border border-slate-800 rounded-xl py-2.5 px-4 text-xs text-slate-300 focus:outline-none max-w-sm"
                />
                <button
                  type="button"
                  onClick={handleAddSkill}
                  className="px-4 py-2.5 rounded-xl bg-slate-900 border border-slate-800 text-xs font-bold hover:bg-slate-800 text-slate-250 transition-colors flex items-center gap-1"
                >
                  <Plus className="w-4 h-4" /> Add Tag
                </button>
              </div>
            </div>

            <button
              type="submit"
              disabled={loading}
              className="px-6 py-3 rounded-xl bg-indigo-600 hover:bg-indigo-700 disabled:opacity-50 text-xs font-bold text-white transition-all shadow-lg flex items-center gap-1.5"
            >
              {loading ? (
                <div className="w-4 h-4 border-2 border-white/20 border-t-white rounded-full animate-spin" />
              ) : (
                <>
                  Save Changes <Save className="w-4 h-4" />
                </>
              )}
            </button>

          </form>
        </div>

      </div>

    </div>
  );
};
export default ProfilePage;
