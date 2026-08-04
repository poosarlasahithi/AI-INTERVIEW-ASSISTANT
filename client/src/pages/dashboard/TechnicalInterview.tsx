import React, { useState } from 'react';
import api from '../../services/api';
import { toast } from '../../components/ui/Toast';
import { 
  BookOpen, Sparkles, Send, RefreshCw, AlertCircle, 
  HelpCircle, ChevronRight, CheckCircle2, Lightbulb
} from 'lucide-react';
import { useAuth } from '../../context/AuthContext';

export const TechnicalInterview: React.FC = () => {
  const [topic, setTopic] = useState('React');
  const [difficulty, setDifficulty] = useState('MEDIUM');
  const [loading, setLoading] = useState(false);
  
  // Active Question
  const [question, setQuestion] = useState<any>(null);
  const [studentAnswer, setStudentAnswer] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [evaluation, setEvaluation] = useState<any>(null);
  const [showHint, setShowHint] = useState(false);

  const topics = ['React', 'Node.js', 'SQL Databases', 'Caching & Redis', 'System Design', 'JavaScript Core'];

  const handleGenerate = async () => {
    setLoading(true);
    setQuestion(null);
    setEvaluation(null);
    setStudentAnswer('');
    setShowHint(false);
    
    try {
      const res = await api.post('/interview/practice/generate', {
        type: 'SCENARIO', // Tech practice focuses on scenario definitions
        topic,
        difficulty,
        role: 'Full Stack Engineer',
        count: 1
      });

      if (res.data && res.data.success && res.data.questions.length > 0) {
        setQuestion(res.data.questions[0]);
        toast.success('AI technical challenge loaded!');
      } else {
        throw new Error();
      }
    } catch (err) {
      // Fallback questions if Gemini fails
      const fallbackQuestions = [
        {
          questionText: 'Explain the difference between SQL indexes and full-table scans. How do they affect write performance versus read performance?',
          hints: ['Explain indexes using a book-index metaphor.', 'Explain index-lookup tree architectures (B-Trees).', 'Why does updating indices slow down write performance (INSERT/UPDATE)?'],
          difficulty: 'MEDIUM',
          topic: 'SQL Databases'
        },
        {
          questionText: 'Explain the Event Loop in Node.js. How does it handle async task queues (Macrotasks vs Microtasks)?',
          hints: ['Discuss call stack, Web APIs, callback queue, and loop ticks.', 'Specify queue priorities (Promise .then microtasks run first).', 'Mention libuv thread pools.'],
          difficulty: 'HARD',
          topic: 'Node.js'
        }
      ];
      
      const q = fallbackQuestions.find(fq => fq.topic === topic) || fallbackQuestions[0];
      setQuestion(q);
      toast.info('Seeded challenge loaded.');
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
        type: 'TECH',
        topic: question.topic || topic,
        difficulty: question.difficulty || difficulty,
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
        <h1 className="text-2xl md:text-3xl font-extrabold text-slate-100 font-sans">Technical Preparation</h1>
        <p className="text-slate-400 text-xs mt-1">Review core framework details, system indexes, architecture concepts, and test responses.</p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 items-start">
        
        {/* Settings Drawer */}
        <div className="lg:col-span-1 glass p-6 rounded-3xl space-y-5">
          <h3 className="font-bold text-slate-200">Session Filters</h3>

          <div>
            <label className="block text-[10px] uppercase font-bold text-slate-500 tracking-wider mb-2">Topic</label>
            <select
              value={topic}
              onChange={(e) => setTopic(e.target.value)}
              className="w-full bg-slate-950 border border-slate-800 rounded-xl py-2.5 px-3.5 text-xs text-slate-300 focus:outline-none focus:border-indigo-500"
            >
              {topics.map(t => <option key={t} value={t}>{t}</option>)}
            </select>
          </div>

          <div>
            <label className="block text-[10px] uppercase font-bold text-slate-500 tracking-wider mb-2">Difficulty</label>
            <div className="grid grid-cols-3 gap-2">
              {['EASY', 'MEDIUM', 'HARD'].map((diff) => (
                <button
                  key={diff}
                  onClick={() => setDifficulty(diff)}
                  className={`py-2 rounded-xl text-xs font-semibold border transition-all ${
                    difficulty === diff 
                      ? 'bg-indigo-600 border-indigo-500 text-white' 
                      : 'bg-slate-950/60 border-slate-850 text-slate-450 hover:text-slate-200'
                  }`}
                >
                  {diff}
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
                Generate Challenge <Sparkles className="w-4 h-4" />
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
                    {question.topic || topic}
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
                    <h4 className="text-[10px] uppercase font-bold text-indigo-400">Technical Hints:</h4>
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
                <h3 className="font-bold text-slate-200">Your Technical Response</h3>
                <textarea
                  value={studentAnswer}
                  onChange={(e) => setStudentAnswer(e.target.value)}
                  placeholder="Detail your answer using clear technical keywords and structured architecture logic..."
                  className="w-full min-h-[160px] bg-slate-950/60 border border-slate-800 rounded-xl p-4 text-sm text-slate-200 placeholder-slate-650 focus:outline-none focus:border-indigo-500 font-mono"
                  required
                />
                
                <div className="flex justify-between items-center">
                  <span className="text-[10px] text-slate-500">Provide code pseudoblocks inside backticks if helpful</span>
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
                      { label: 'Technical Accuracy', score: evaluation.score },
                      { label: 'Vocabulary', score: evaluation.grammarScore },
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
                      <h4 className="text-[10px] uppercase font-bold text-slate-500 tracking-wider">Optimal Code / Text Reference</h4>
                      <pre className="bg-slate-950 p-4 rounded-xl border border-slate-800 overflow-x-auto text-[11px] text-indigo-300 font-mono leading-relaxed">
                        {evaluation.improvedAnswer}
                      </pre>
                    </div>
                  </div>

                </div>
              )}

            </div>
          ) : (
            <div className="glass p-12 rounded-3xl text-center flex flex-col items-center gap-4">
              <div className="p-4 rounded-full bg-slate-800/40">
                <BookOpen className="w-8 h-8 text-slate-500" />
              </div>
              <h3 className="font-extrabold text-slate-200">Prepare for Technical Questions</h3>
              <p className="text-slate-400 text-xs max-w-sm">
                Choose a framework or systems category on the left sidebar and click "Generate Challenge" to begin.
              </p>
            </div>
          )}
        </div>

      </div>

    </div>
  );
};
export default TechnicalInterview;
