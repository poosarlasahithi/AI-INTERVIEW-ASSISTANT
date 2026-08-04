import React, { useEffect, useState } from 'react';
import api from '../../services/api';
import { toast } from '../../components/ui/Toast';
import { 
  Map, Sparkles, Plus, X, ChevronRight, CheckCircle2, 
  AlertCircle, Trophy, BookOpen, Clock, Lightbulb
} from 'lucide-react';
import confetti from 'canvas-confetti';

export const RoadmapPage: React.FC = () => {
  const [roadmap, setRoadmap] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const [generating, setGenerating] = useState(false);
  
  // Weak area input tagging
  const [weakInput, setWeakInput] = useState('');
  const [weakTags, setWeakTags] = useState<string[]>(['Trees', 'Dynamic Programming', 'System Design']);

  useEffect(() => {
    fetchRoadmap();
  }, []);

  const fetchRoadmap = async () => {
    try {
      const res = await api.get('/roadmap');
      if (res.data && res.data.success) {
        setRoadmap(res.data.roadmap);
      }
    } catch {
      // Fail silently
    } finally {
      setLoading(false);
    }
  };

  const handleAddTag = (e: React.FormEvent) => {
    e.preventDefault();
    const tag = weakInput.trim();
    if (tag && !weakTags.includes(tag)) {
      setWeakTags(prev => [...prev, tag]);
      setWeakInput('');
    }
  };

  const handleRemoveTag = (tag: string) => {
    setWeakTags(prev => prev.filter(t => t !== tag));
  };

  const handleGenerateRoadmap = async () => {
    if (weakTags.length === 0) {
      toast.error('Please specify at least 1 weak topic area.');
      return;
    }

    setGenerating(true);
    toast.info('Generating career study guide roadmap. This takes about 10 seconds...');
    
    try {
      const res = await api.post('/roadmap/generate', { weakAreas: weakTags });
      if (res.data && res.data.success) {
        setRoadmap(res.data.roadmap);
        toast.success('Study roadmap generated! Complete weekly tasks to unlock skills.');
        confetti({
          particleCount: 100,
          spread: 60,
          origin: { y: 0.6 }
        });
      }
    } catch (err) {
      toast.error('Failed to generate roadmap study guide.');
    } finally {
      setGenerating(false);
    }
  };

  return (
    <div className="space-y-6 text-left relative z-10 font-sans">
      
      {/* Title */}
      <div className="border-b border-slate-800 pb-4">
        <h1 className="text-2xl md:text-3xl font-extrabold text-slate-100 font-sans">Study Roadmap</h1>
        <p className="text-slate-400 text-xs mt-1">Generate personalized learning pathways mapping weekly target study modules based on profile capabilities.</p>
      </div>

      {loading ? (
        <div className="glass p-8 text-center animate-pulse text-slate-500">Retrieving career study planner...</div>
      ) : roadmap ? (
        /* ROADMAP DETAILS VIEW */
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 items-start">
          
          {/* Left Summary Card */}
          <div className="lg:col-span-1 space-y-6">
            <div className="glass p-6 rounded-3xl space-y-5">
              <h3 className="font-bold text-slate-200">Preparation Summary</h3>

              {/* Readiness Score */}
              <div className="text-center py-4 bg-slate-800/10 border border-slate-800 rounded-2xl">
                <div className="w-20 h-20 rounded-full border-4 border-indigo-500/20 border-t-indigo-500 flex items-center justify-center font-extrabold text-xl text-indigo-400 font-sans mx-auto">
                  {roadmap.estimatedReadiness}%
                </div>
                <h4 className="text-[10px] font-bold text-slate-500 uppercase tracking-wider mt-3">Estimated Readiness Score</h4>
              </div>

              {/* Skills breakdown */}
              <div className="space-y-3.5">
                <div>
                  <h4 className="text-[10px] uppercase font-bold text-emerald-400 tracking-wider">Verified Strong Areas:</h4>
                  <div className="flex flex-wrap gap-1.5 mt-1.5">
                    {(roadmap.strongAreas || ['JavaScript', 'React', 'HTML/CSS']).map((tag: string, i: number) => (
                      <span key={i} className="px-2 py-0.5 rounded bg-emerald-500/10 border border-emerald-500/20 text-emerald-400 text-[10px] font-semibold">
                        {tag}
                      </span>
                    ))}
                  </div>
                </div>

                <div>
                  <h4 className="text-[10px] uppercase font-bold text-rose-400 tracking-wider">Targets For Improvement:</h4>
                  <div className="flex flex-wrap gap-1.5 mt-1.5">
                    {(roadmap.weakAreas || weakTags).map((tag: string, i: number) => (
                      <span key={i} className="px-2 py-0.5 rounded bg-rose-500/10 border border-rose-500/20 text-rose-450 text-[10px] font-semibold">
                        {tag}
                      </span>
                    ))}
                  </div>
                </div>
              </div>

              {/* Re-generate button trigger */}
              <button
                onClick={() => setRoadmap(null)}
                className="w-full py-2.5 rounded-xl border border-slate-800 hover:bg-slate-800 text-xs font-semibold text-slate-400 hover:text-slate-200 transition-all text-center"
              >
                Reconfigure Weak Areas
              </button>
            </div>
          </div>

          {/* Right Roadmap weeks list */}
          <div className="lg:col-span-2 space-y-6">
            <h3 className="font-extrabold text-slate-200 text-lg">Weekly Study Timeline</h3>
            
            <div className="relative border-l border-slate-800 ml-4 pl-8 space-y-8">
              {(roadmap.plan || []).map((week: any, idx: number) => (
                <div key={idx} className="relative">
                  {/* Timeline bullet dot */}
                  <span className="absolute -left-12 top-0.5 flex h-8 w-8 items-center justify-center rounded-full bg-slate-900 border-2 border-indigo-500 font-bold text-xs text-indigo-400 ring-4 ring-slate-950">
                    {week.week}
                  </span>

                  <div className="glass p-6 rounded-3xl space-y-4">
                    <div>
                      <h4 className="text-xs text-indigo-400 font-bold uppercase tracking-wider">Week {week.week} Goal</h4>
                      <h3 className="text-base font-extrabold text-slate-200 mt-1">{week.goal}</h3>
                    </div>

                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                      {/* Topics */}
                      <div className="space-y-2">
                        <h5 className="text-[10px] uppercase font-bold text-slate-500 tracking-wider">Topics Focus</h5>
                        <ul className="text-xs text-slate-350 space-y-1">
                          {week.topics.map((t: string, i: number) => (
                            <li key={i} className="flex items-center gap-1.5">
                              <BookOpen className="w-3.5 h-3.5 text-slate-500 shrink-0" />
                              <span>{t}</span>
                            </li>
                          ))}
                        </ul>
                      </div>

                      {/* Tasks */}
                      <div className="space-y-2">
                        <h5 className="text-[10px] uppercase font-bold text-slate-500 tracking-wider">Weekly Tasks</h5>
                        <ul className="text-xs text-slate-355 space-y-1">
                          {week.tasks.map((t: string, i: number) => (
                            <li key={i} className="flex items-start gap-1.5">
                              <CheckCircle2 className="w-3.5 h-3.5 text-slate-500 shrink-0 mt-0.5" />
                              <span>{t}</span>
                            </li>
                          ))}
                        </ul>
                      </div>
                    </div>

                  </div>
                </div>
              ))}
            </div>
          </div>

        </div>
      ) : (
        /* SETUP / CREATION VIEW */
        <div className="glass p-8 rounded-3xl max-w-2xl mx-auto space-y-6 text-center flex flex-col items-center">
          <div className="p-4 rounded-full bg-indigo-500/10 text-indigo-400">
            <Map className="w-8 h-8 animate-pulse" />
          </div>
          
          <div className="space-y-2">
            <h2 className="text-xl font-extrabold text-slate-200 font-sans">No Career Study Guide Found</h2>
            <p className="text-slate-400 text-xs max-w-sm mx-auto">
              Choose topics where you feel you need practice to let our Gemini model structure a 4-week study timeline with estimated readiness checkpoints.
            </p>
          </div>

          {/* Tags list */}
          <div className="w-full space-y-4 text-left border-y border-slate-800/80 py-6 my-2">
            <div className="flex flex-wrap gap-2 mb-2">
              {weakTags.map((tag) => (
                <span 
                  key={tag} 
                  className="px-3 py-1.5 rounded-xl bg-slate-900 border border-slate-800 text-slate-300 text-xs font-semibold flex items-center gap-1.5"
                >
                  <span>{tag}</span>
                  <button 
                    onClick={() => handleRemoveTag(tag)}
                    className="text-slate-500 hover:text-slate-300 transition-colors"
                  >
                    <X className="w-3.5 h-3.5" />
                  </button>
                </span>
              ))}
            </div>

            {/* Input tag form */}
            <form onSubmit={handleAddTag} className="flex gap-2">
              <input
                type="text"
                value={weakInput}
                onChange={(e) => setWeakInput(e.target.value)}
                placeholder="Type topic (e.g. Recursion, Heaps) and press Enter"
                className="flex-1 bg-slate-950 border border-slate-800 rounded-xl py-2.5 px-4 text-xs text-slate-300 focus:outline-none"
              />
              <button
                type="submit"
                className="px-4 py-2.5 rounded-xl bg-slate-800 hover:bg-slate-700 text-xs font-bold text-slate-200 border border-slate-700 transition-colors flex items-center gap-1"
              >
                <Plus className="w-4 h-4" /> Add Topic
              </button>
            </form>
          </div>

          <button
            onClick={handleGenerateRoadmap}
            disabled={generating}
            className="w-full bg-indigo-600 hover:bg-indigo-700 disabled:opacity-50 py-3.5 rounded-xl text-xs font-bold text-white transition-all shadow-lg flex items-center justify-center gap-1.5"
          >
            {generating ? (
              <div className="w-5 h-5 border-2 border-white/20 border-t-white rounded-full animate-spin" />
            ) : (
              <>
                Generate Personalized study roadmap <Sparkles className="w-4 h-4" />
              </>
            )}
          </button>
        </div>
      )}

    </div>
  );
};
export default RoadmapPage;
