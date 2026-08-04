import React, { useState } from 'react';
import api from '../../services/api';
import { toast } from '../../components/ui/Toast';
import { 
  Users, Sparkles, Send, RefreshCw, AlertCircle, 
  HelpCircle, ChevronRight, CheckCircle2, Bookmark, Lightbulb
} from 'lucide-react';
import { useAuth } from '../../context/AuthContext';

export const HrInterview: React.FC = () => {
  const { user } = useAuth();
  const [category, setCategory] = useState('Behavioral');
  const [experience, setExperience] = useState('Freshers');
  const [loading, setLoading] = useState(false);
  
  // Active Question
  const [question, setQuestion] = useState<any>(null);
  const [studentAnswer, setStudentAnswer] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [evaluation, setEvaluation] = useState<any>(null);
  const [showHint, setShowHint] = useState(false);

  const categories = ['Behavioral', 'Freshers', 'Experienced', 'Leadership', 'Conflict', 'Communication', 'Teamwork'];

  const handleGenerate = async () => {
    setLoading(true);
    setQuestion(null);
    setEvaluation(null);
    setStudentAnswer('');
    setShowHint(false);
    
    try {
      const res = await api.post('/interview/practice/generate', {
        type: 'BEHAVIORAL', // Backend maps BEHAVIORAL type to behavioral prompts
        topic: category,
        difficulty: experience === 'Freshers' ? 'EASY' : 'MEDIUM',
        role: 'Software Developer',
        count: 1
      });

      if (res.data && res.data.success && res.data.questions.length > 0) {
        setQuestion(res.data.questions[0]);
        toast.success('AI question generated!');
      } else {
        throw new Error();
      }
    } catch (err) {
      // Fallback questions if Gemini fails
      const fallbackQuestions = [
        {
          questionText: 'Tell me about a time when you had to deal with a conflict inside your engineering team. How did you handle it and what was the outcome?',
          hints: ['Explain the situation objectively without blaming individuals.', 'What communication steps did you take?', 'Wrap up with what you learned and future preventions.'],
          difficulty: 'MEDIUM',
          topic: 'Conflict'
        },
        {
          questionText: 'Why should we choose you over other candidates for this developer role? What unique markers do you bring?',
          hints: ['Highlight your speed in adopting new frameworks.', 'Mention your core project stack (React, Node).', 'Discuss your passion for solving hard code puzzles.'],
          difficulty: 'EASY',
          topic: 'Freshers'
        }
      ];
      
      const q = fallbackQuestions.find(fq => fq.topic === category) || fallbackQuestions[0];
      setQuestion(q);
      toast.info('Seeded question loaded.');
    } finally {
      setLoading(false);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!studentAnswer.trim()) {
      toast.error('Write your answer first.');
      return;
    }

    setSubmitting(true);
    setEvaluation(null);
    try {
      const res = await api.post('/interview/practice/submit', {
        type: 'HR',
        topic: question.topic || category,
        difficulty: question.difficulty || 'MEDIUM',
        question: question.questionText,
        studentAnswer
      });

      if (res.data && res.data.success) {
        setEvaluation(res.data.evaluation);
        toast.success(`Evaluation complete! Score: ${res.data.evaluation.score}/10`);
      }
    } catch (err) {
      toast.error('Failed to submit answer for rating.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="space-y-6 text-left relative z-10">
      
      {/* Title */}
      <div className="border-b border-slate-800 pb-4">
        <h1 className="text-2xl md:text-3xl font-extrabold text-slate-100 font-sans">HR Interview Module</h1>
        <p className="text-slate-400 text-xs mt-1">Practice behavioral challenges, learn communication STAR strategies, and review evaluations.</p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 items-start">
        
        {/* Settings Drawer */}
        <div className="lg:col-span-1 glass p-6 rounded-3xl space-y-5">
          <h3 className="font-bold text-slate-200">Session Filters</h3>

          <div>
            <label className="block text-[10px] uppercase font-bold text-slate-500 tracking-wider mb-2">Category</label>
            <select
              value={category}
              onChange={(e) => setCategory(e.target.value)}
              className="w-full bg-slate-950 border border-slate-800 rounded-xl py-2.5 px-3.5 text-xs text-slate-300 focus:outline-none focus:border-indigo-500"
            >
              {categories.map(c => <option key={c} value={c}>{c}</option>)}
            </select>
          </div>

          <div>
            <label className="block text-[10px] uppercase font-bold text-slate-500 tracking-wider mb-2">Experience Tier</label>
            <div className="grid grid-cols-2 gap-2">
              {['Freshers', 'Experienced'].map((tier) => (
                <button
                  key={tier}
                  onClick={() => setExperience(tier)}
                  className={`py-2 rounded-xl text-xs font-semibold border transition-all ${
                    experience === tier 
                      ? 'bg-indigo-600 border-indigo-500 text-white' 
                      : 'bg-slate-950/60 border-slate-850 text-slate-400 hover:text-slate-200'
                  }`}
                >
                  {tier}
                </button>
              ))}
            </div>
          </div>

          <button
            onClick={handleGenerate}
            disabled={loading}
            className="w-full bg-indigo-600 hover:bg-indigo-700 disabled:opacity-50 py-3 rounded-xl text-xs font-bold text-white transition-all shadow-lg flex items-center justify-center gap-1.5"
          >
            {loading ? (
              <div className="w-4 h-4 border-2 border-white/20 border-t-white rounded-full animate-spin" />
            ) : (
              <>
                Generate HR Question <Sparkles className="w-4 h-4" />
              </>
            )}
          </button>
        </div>

        {/* Practice Panel */}
        <div className="lg:col-span-2 space-y-6">
          {question ? (
            <div className="space-y-6">
              
              {/* Question Card */}
              <div className="glass p-6 rounded-3xl space-y-4">
                <div className="flex items-center justify-between">
                  <span className="px-2.5 py-0.5 rounded-md bg-indigo-500/10 border border-indigo-500/20 text-indigo-400 text-[10px] uppercase font-bold">
                    {question.topic || category}
                  </span>
                  
                  <button
                    onClick={() => setShowHint(!showHint)}
                    className="text-xs text-indigo-400 hover:text-indigo-300 font-semibold flex items-center gap-1"
                  >
                    <Lightbulb className="w-4 h-4 text-indigo-400" />
                    <span>{showHint ? 'Hide Hints' : 'View Hints'}</span>
                  </button>
                </div>

                <h2 className="text-lg font-extrabold text-slate-200">{question.questionText}</h2>

                {showHint && question.hints && (
                  <div className="bg-indigo-500/5 p-4 rounded-xl border border-indigo-500/10 space-y-1">
                    <h4 className="text-[10px] uppercase font-bold text-indigo-400">STAR Hints:</h4>
                    <ul className="list-disc pl-4 text-xs text-slate-400 space-y-1">
                      {(Array.isArray(question.hints) ? question.hints : JSON.parse(question.hints)).map((h: string, i: number) => (
                        <li key={i}>{h}</li>
                      ))}
                    </ul>
                  </div>
                )}
              </div>

              {/* Student Answer Box */}
              <form onSubmit={handleSubmit} className="glass p-6 rounded-3xl space-y-4">
                <h3 className="font-bold text-slate-200">Your Response</h3>
                <textarea
                  value={studentAnswer}
                  onChange={(e) => setStudentAnswer(e.target.value)}
                  placeholder="Structure your answer using Situation, Task, Action, and Result (STAR)..."
                  className="w-full min-h-[160px] bg-slate-950/60 border border-slate-800 rounded-xl p-4 text-sm text-slate-200 placeholder-slate-650 focus:outline-none focus:border-indigo-500"
                  required
                />
                
                <div className="flex justify-between items-center">
                  <span className="text-[10px] text-slate-500">Min 30 words recommended</span>
                  <button
                    type="submit"
                    disabled={submitting}
                    className="px-6 py-2.5 rounded-xl bg-indigo-600 hover:bg-indigo-700 disabled:opacity-50 text-xs font-bold text-white transition-all shadow-lg flex items-center gap-1.5"
                  >
                    {submitting ? (
                      <div className="w-4 h-4 border-2 border-white/20 border-t-white rounded-full animate-spin" />
                    ) : (
                      <>
                        Submit Response <Send className="w-3.5 h-3.5" />
                      </>
                    )}
                  </button>
                </div>
              </form>

              {/* Evaluation Report */}
              {evaluation && (
                <div className="glass p-6 rounded-3xl space-y-6">
                  <div className="flex items-center justify-between border-b border-slate-800 pb-3">
                    <h3 className="font-extrabold text-slate-200">AI Evaluation Feedback</h3>
                    <div className="flex items-center gap-3">
                      <div className="text-right">
                        <div className="text-[10px] text-slate-500">Overall Rating</div>
                        <div className="text-base font-extrabold text-indigo-400">{evaluation.score}/10</div>
                      </div>
                      <div className="w-10 h-10 rounded-xl bg-indigo-500/10 flex items-center justify-center font-bold text-indigo-400">
                        {evaluation.score}
                      </div>
                    </div>
                  </div>

                  {/* Rating parameters */}
                  <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
                    {[
                      { label: 'Grammar', score: evaluation.grammarScore },
                      { label: 'Confidence', score: evaluation.confidenceScore },
                      { label: 'Communication', score: evaluation.communicationScore },
                      { label: 'Professionalism', score: evaluation.professionalismScore },
                    ].map((item, i) => (
                      <div key={i} className="p-3.5 rounded-2xl bg-slate-800/20 border border-slate-800 text-center">
                        <div className="text-[10px] font-bold text-slate-500 uppercase tracking-wider">{item.label}</div>
                        <div className="text-lg font-bold text-slate-200 mt-1">{item.score || 8}/10</div>
                      </div>
                    ))}
                  </div>

                  {/* Text feedbacks */}
                  <div className="space-y-4 pt-4 border-t border-slate-800">
                    <div className="text-xs text-slate-400 leading-relaxed">
                      <span className="font-bold text-slate-300">Critique & Suggestions:</span> {evaluation.feedback}
                    </div>

                    <div className="space-y-2">
                      <h4 className="text-[10px] uppercase font-bold text-slate-500 tracking-wider">Improved Response Recommendation</h4>
                      <div className="bg-slate-950 p-4 rounded-xl border border-slate-800 text-xs text-slate-300 leading-relaxed">
                        {evaluation.improvedAnswer}
                      </div>
                    </div>
                  </div>

                </div>
              )}

            </div>
          ) : (
            <div className="glass p-12 rounded-3xl text-center flex flex-col items-center gap-4">
              <div className="p-4 rounded-full bg-slate-800/40">
                <Users className="w-8 h-8 text-slate-500" />
              </div>
              <h3 className="font-extrabold text-slate-200">Prepare for Behavioral Questions</h3>
              <p className="text-slate-400 text-xs max-w-sm">
                Choose a behavioral category on the left sidebar and click "Generate HR Question" to start your practice sandbox.
              </p>
            </div>
          )}
        </div>

      </div>

    </div>
  );
};
export default HrInterview;
