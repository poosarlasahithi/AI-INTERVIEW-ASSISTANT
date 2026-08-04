import React, { useState } from 'react';
import api from '../../services/api';
import { toast } from '../../components/ui/Toast';
import { 
  Settings, Sparkles, Send, CheckCircle2, XCircle, 
  HelpCircle, ChevronRight, Bookmark, Lightbulb
} from 'lucide-react';
import confetti from 'canvas-confetti';

export const QuestionGenerator: React.FC = () => {
  const [type, setType] = useState('MCQ');
  const [topic, setTopic] = useState('React');
  const [difficulty, setDifficulty] = useState('EASY');
  const [role, setRole] = useState('Software Developer');
  const [company, setCompany] = useState('');
  const [loading, setLoading] = useState(false);
  
  // Generated questions
  const [questions, setQuestions] = useState<any[]>([]);
  const [mcqAnswers, setMcqAnswers] = useState<{ [key: number]: string }>({});
  const [showSolutions, setShowSolutions] = useState<{ [key: number]: boolean }>({});

  const handleGenerate = async () => {
    setLoading(true);
    setQuestions([]);
    setMcqAnswers({});
    setShowSolutions({});
    
    try {
      const res = await api.post('/interview/practice/generate', {
        type,
        topic,
        difficulty,
        role,
        company: company || undefined,
        count: 3
      });

      if (res.data && res.data.success) {
        setQuestions(res.data.questions);
        toast.success('Custom questions generated successfully!');
      }
    } catch (err) {
      toast.error('Failed to generate custom questions.');
    } finally {
      setLoading(false);
    }
  };

  const handleMcqSelect = (qIdx: number, option: string, correctAns: string) => {
    if (mcqAnswers[qIdx]) return; // Already answered
    setMcqAnswers(prev => ({ ...prev, [qIdx]: option }));
    
    if (option === correctAns) {
      toast.success('Correct answer!');
      confetti({
        particleCount: 50,
        spread: 40,
        origin: { y: 0.8 }
      });
    } else {
      toast.error(`Incorrect! The correct answer is: ${correctAns}`);
    }
  };

  const toggleSolution = (qIdx: number) => {
    setShowSolutions(prev => ({ ...prev, [qIdx]: !prev[qIdx] }));
  };

  return (
    <div className="space-y-6 text-left relative z-10">
      
      {/* Title */}
      <div className="border-b border-slate-800 pb-4">
        <h1 className="text-2xl md:text-3xl font-extrabold text-slate-100 font-sans">AI Question Generator</h1>
        <p className="text-slate-400 text-xs mt-1">Generate targeted MCQs, coding challenges, system designs, or scenario prompts on the fly.</p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 items-start">
        
        {/* Left Side: Parameters Form */}
        <div className="lg:col-span-1 glass p-6 rounded-3xl space-y-4">
          <h3 className="font-bold text-slate-200">Generator Options</h3>

          <div>
            <label className="block text-[10px] uppercase font-bold text-slate-500 tracking-wider mb-2">Question Type</label>
            <select
              value={type}
              onChange={(e) => setType(e.target.value)}
              className="w-full bg-slate-950 border border-slate-800 rounded-xl py-2.5 px-3.5 text-xs text-slate-350 focus:outline-none"
            >
              <option value="MCQ">Multiple Choice (MCQ)</option>
              <option value="CODING">Coding Practice</option>
              <option value="SYSTEM_DESIGN">System Design Scenario</option>
              <option value="BEHAVIORAL">Behavioral prompt</option>
              <option value="SCENARIO">Scenario question</option>
            </select>
          </div>

          <div>
            <label className="block text-[10px] uppercase font-bold text-slate-500 tracking-wider mb-2">Topic Focus</label>
            <input
              type="text"
              value={topic}
              onChange={(e) => setTopic(e.target.value)}
              placeholder="E.g. Binary Search, React Hooks"
              className="w-full bg-slate-950 border border-slate-800 rounded-xl py-2.5 px-3.5 text-xs text-slate-200 placeholder-slate-600 focus:outline-none"
              required
            />
          </div>

          <div>
            <label className="block text-[10px] uppercase font-bold text-slate-500 tracking-wider mb-2">Difficulty</label>
            <select
              value={difficulty}
              onChange={(e) => setDifficulty(e.target.value)}
              className="w-full bg-slate-950 border border-slate-800 rounded-xl py-2.5 px-3.5 text-xs text-slate-350 focus:outline-none"
            >
              <option value="EASY">EASY</option>
              <option value="MEDIUM">MEDIUM</option>
              <option value="HARD">HARD</option>
            </select>
          </div>

          <div>
            <label className="block text-[10px] uppercase font-bold text-slate-500 tracking-wider mb-2">Target Role</label>
            <input
              type="text"
              value={role}
              onChange={(e) => setRole(e.target.value)}
              className="w-full bg-slate-950 border border-slate-800 rounded-xl py-2.5 px-3.5 text-xs text-slate-250 focus:outline-none"
              required
            />
          </div>

          <div>
            <label className="block text-[10px] uppercase font-bold text-slate-500 tracking-wider mb-2">Target Company (Optional)</label>
            <input
              type="text"
              value={company}
              onChange={(e) => setCompany(e.target.value)}
              placeholder="E.g. Google, Netflix"
              className="w-full bg-slate-950 border border-slate-800 rounded-xl py-2.5 px-3.5 text-xs text-slate-250 focus:outline-none"
            />
          </div>

          <button
            onClick={handleGenerate}
            disabled={loading || !topic}
            className="w-full bg-indigo-600 hover:bg-indigo-700 disabled:opacity-50 py-3 rounded-xl text-xs font-bold text-white transition-all shadow-lg flex items-center justify-center gap-1.5"
          >
            {loading ? (
              <div className="w-4 h-4 border-2 border-white/20 border-t-white rounded-full animate-spin" />
            ) : (
              <>
                Generate Questions <Sparkles className="w-4 h-4" />
              </>
            )}
          </button>
        </div>

        {/* Right Side: Questions Output */}
        <div className="lg:col-span-2 space-y-6">
          {loading ? (
            <div className="glass p-8 rounded-3xl animate-pulse space-y-6">
              <div className="h-6 bg-slate-850 rounded-lg w-1/3" />
              <div className="h-20 bg-slate-850 rounded-2xl" />
              <div className="h-20 bg-slate-850 rounded-2xl" />
            </div>
          ) : questions.length > 0 ? (
            <div className="space-y-6">
              <div className="flex justify-between items-center bg-slate-900/40 p-4 rounded-2xl border border-slate-850">
                <span className="text-xs font-bold text-slate-350">Generated {questions.length} Items</span>
                <span className="text-[10px] text-slate-500 uppercase font-bold tracking-wider">Source: Gemini Engine</span>
              </div>

              {questions.map((q, idx) => {
                const answer = mcqAnswers[idx];
                const showingSolution = showSolutions[idx];
                
                // Parse options if MCQ
                const optionsList = q.options 
                  ? (Array.isArray(q.options) ? q.options : JSON.parse(q.options))
                  : null;

                return (
                  <div key={idx} className="glass p-6 rounded-3xl space-y-4">
                    <div className="flex justify-between items-center text-[10px] font-bold text-slate-500">
                      <span>Question {idx + 1}</span>
                      <span>Topic: {q.topic}</span>
                    </div>

                    <p className="text-slate-250 font-bold text-sm leading-relaxed">{q.questionText}</p>

                    {/* MCQ Options Rendering */}
                    {optionsList && (
                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 mt-4">
                        {optionsList.map((opt: string, oIdx: number) => {
                          const isSelected = answer === opt;
                          const isCorrect = opt === q.referenceAnswer;
                          
                          let btnStyle = 'bg-slate-950/60 border-slate-850 text-slate-300 hover:bg-slate-800/40';
                          if (answer) {
                            if (isSelected) {
                              btnStyle = isCorrect 
                                ? 'bg-emerald-500/10 border-emerald-500/30 text-emerald-400'
                                : 'bg-red-500/10 border-red-500/30 text-red-400';
                            } else if (isCorrect) {
                              btnStyle = 'bg-emerald-500/10 border-emerald-500/30 text-emerald-400';
                            }
                          }

                          return (
                            <button
                              key={oIdx}
                              onClick={() => handleMcqSelect(idx, opt, q.referenceAnswer)}
                              disabled={!!answer}
                              className={`p-3.5 rounded-xl border text-xs font-medium text-left transition-colors flex items-center justify-between ${btnStyle}`}
                            >
                              <span>{opt}</span>
                              {answer && isCorrect && <CheckCircle2 className="w-4 h-4 text-emerald-500 shrink-0 ml-3" />}
                              {answer && isSelected && !isCorrect && <XCircle className="w-4 h-4 text-red-500 shrink-0 ml-3" />}
                            </button>
                          );
                        })}
                      </div>
                    )}

                    {/* Solutions toggles for Coding / System Design */}
                    {!optionsList && (
                      <div className="pt-2">
                        <button
                          onClick={() => toggleSolution(idx)}
                          className="px-4 py-2 rounded-xl bg-slate-900 border border-slate-850 hover:bg-slate-800 text-xs font-bold text-slate-300 hover:text-white transition-colors"
                        >
                          {showingSolution ? 'Hide Solution Guide' : 'Reveal Solution Guide'}
                        </button>

                        {showingSolution && (
                          <div className="mt-4 space-y-3 bg-slate-950 p-5 rounded-2xl border border-slate-850">
                            {q.hints && (
                              <div className="space-y-1">
                                <h4 className="text-[10px] uppercase font-bold text-indigo-400 tracking-wider">Solution Hints:</h4>
                                <ul className="list-disc pl-4 text-xs text-slate-400 space-y-0.5">
                                  {(Array.isArray(q.hints) ? q.hints : JSON.parse(q.hints)).map((h: string, hi: number) => (
                                    <li key={hi}>{h}</li>
                                  ))}
                                </ul>
                              </div>
                            )}

                            {q.referenceAnswer && (
                              <div className="space-y-1.5 pt-2 border-t border-slate-850">
                                <h4 className="text-[10px] uppercase font-bold text-indigo-400 tracking-wider">Ideal Reference Answer:</h4>
                                <pre className="bg-slate-900 p-3.5 rounded-xl border border-slate-800 overflow-x-auto text-[11px] text-slate-300 font-mono leading-relaxed max-w-full">
                                  {q.referenceAnswer}
                                </pre>
                              </div>
                            )}
                          </div>
                        )}
                      </div>
                    )}

                  </div>
                );
              })}
            </div>
          ) : (
            <div className="glass p-12 rounded-3xl text-center flex flex-col items-center gap-4">
              <div className="p-4 rounded-full bg-slate-800/40">
                <Settings className="w-8 h-8 text-slate-500" />
              </div>
              <h3 className="font-extrabold text-slate-200">No Custom Questions</h3>
              <p className="text-slate-400 text-xs max-w-sm">
                Enter your target topics and select question models on the left parameters sidebar to generate structured practice questions.
              </p>
            </div>
          )}
        </div>

      </div>

    </div>
  );
};
export default QuestionGenerator;
