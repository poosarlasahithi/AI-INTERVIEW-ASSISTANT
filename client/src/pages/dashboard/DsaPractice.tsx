import React, { useEffect, useState } from 'react';
import api from '../../services/api';
import { toast } from '../../components/ui/Toast';
import { 
  Code2, Filter, Search, Bookmark, CheckCircle, HelpCircle, 
  ChevronRight, Sparkles, BookOpen, Star, RefreshCw, Send
} from 'lucide-react';
import confetti from 'canvas-confetti';

export const DsaPractice: React.FC = () => {
  const [questions, setQuestions] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [selectedQuestion, setSelectedQuestion] = useState<any>(null);
  
  // Code editor values
  const [code, setCode] = useState('');
  const [language, setLanguage] = useState('JavaScript');
  const [submitting, setSubmitting] = useState(false);
  const [evaluation, setEvaluation] = useState<any>(null);
  
  // Filter settings
  const [search, setSearch] = useState('');
  const [selectedTopic, setSelectedTopic] = useState('All');
  const [selectedDiff, setSelectedDiff] = useState('All');
  const [bookmarkedList, setBookmarkedList] = useState<string[]>([]);
  const [solvedList, setSolvedList] = useState<string[]>([]);
  
  const topics = ['All', 'Arrays', 'Strings', 'Linked List', 'Stack', 'Queue', 'Tree', 'Graph', 'DP', 'System Design'];
  const difficulties = ['All', 'EASY', 'MEDIUM', 'HARD'];

  useEffect(() => {
    fetchQuestions();
    fetchHistoryAndBookmarks();
  }, []);

  const fetchQuestions = async () => {
    try {
      // Fetch platform default database questions (via admin endpoints or seeding)
      const res = await api.get('/admin/questions');
      if (res.data && res.data.success) {
        setQuestions(res.data.questions);
        if (res.data.questions.length > 0 && !selectedQuestion) {
          loadQuestion(res.data.questions[0]);
        }
      }
    } catch (err) {
      // Fallback standard seeded questions if admin is offline or restricted
      const seeded = [
        {
          id: 'q-two-sum',
          type: 'CODING',
          questionText: 'Given an array of integers nums and an integer target, return indices of the two numbers such that they add up to target.',
          difficulty: 'EASY',
          topic: 'Arrays',
          language: 'JavaScript',
          constraints: ['2 <= nums.length <= 10^4', '-10^9 <= nums[i] <= 10^9', 'Only one valid answer exists.'],
          examples: [{ input: 'nums = [2,7,11,15], target = 9', output: '[0,1]', explanation: 'Because nums[0] + nums[1] == 9, we return [0, 1].' }],
          hints: ['A brute force search checks all pairs. Can you do it in O(n) by caching complements?'],
          referenceAnswer: 'function twoSum(nums, target) {\n  const map = new Map();\n  for (let i = 0; i < nums.length; i++) {\n    const complement = target - nums[i];\n    if (map.has(complement)) {\n      return [map.get(complement), i];\n    }\n    map.set(nums[i], i);\n  }\n  return [];\n}',
          companyTags: ['Google', 'Amazon', 'Meta']
        },
        {
          id: 'q-valid-parentheses',
          type: 'CODING',
          questionText: 'Determine if an input string s containing brackets is valid. Brackets must close in correct order.',
          difficulty: 'EASY',
          topic: 'Stack',
          language: 'JavaScript',
          constraints: ['1 <= s.length <= 10^4', 's consists of brackets only: "()[]{}"'],
          examples: [{ input: 's = "()[]{}"', output: 'true' }],
          hints: ['Use a stack. Pop when finding a matching closing bracket.'],
          referenceAnswer: 'function isValid(s) {\n  const stack = [];\n  const pairs = { ")": "(", "}": "{", "]": "[" };\n  for (let char of s) {\n    if (char in pairs) {\n      if (stack.pop() !== pairs[char]) return false;\n    } else {\n      stack.push(char);\n    }\n  }\n  return stack.length === 0;\n}',
          companyTags: ['Microsoft', 'Adobe']
        }
      ];
      setQuestions(seeded);
      if (!selectedQuestion) loadQuestion(seeded[0]);
    } finally {
      setLoading(false);
    }
  };

  const fetchHistoryAndBookmarks = async () => {
    try {
      const res = await api.get('/interview/history');
      if (res.data && res.data.success) {
        const solved = res.data.practiceHistory
          .filter((h: any) => h.score >= 7)
          .map((h: any) => h.question); // Solved if score >= 7
        setSolvedList(solved);
      }
    } catch {
      // Fail silently
    }
  };

  const loadQuestion = (q: any) => {
    setSelectedQuestion(q);
    setEvaluation(null);
    // Set default boilerplate template based on target languages
    if (q.id === 'q-two-sum') {
      setCode(`function twoSum(nums, target) {\n  // Write your code here\n  \n}`);
    } else if (q.id === 'q-valid-parentheses') {
      setCode(`function isValid(s) {\n  // Write your code here\n  \n}`);
    } else {
      setCode(`// Solve: ${q.questionText.slice(0, 40)}...\nfunction solve() {\n  \n}`);
    }
  };

  const handleBookmarkToggle = async (qId: string) => {
    try {
      const res = await api.post('/interview/bookmark', { questionId: qId });
      if (res.data && res.data.success) {
        if (res.data.bookmarked) {
          setBookmarkedList(prev => [...prev, qId]);
          toast.success('Question added to bookmarks.');
        } else {
          setBookmarkedList(prev => prev.filter(id => id !== qId));
          toast.info('Bookmark removed.');
        }
      }
    } catch {
      toast.error('Could not toggle bookmark.');
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!code.trim()) {
      toast.error('Editor is empty. Write code first.');
      return;
    }

    setSubmitting(true);
    setEvaluation(null);
    try {
      const res = await api.post('/interview/practice/submit', {
        type: 'TECH',
        topic: selectedQuestion.topic,
        difficulty: selectedQuestion.difficulty,
        question: selectedQuestion.questionText,
        studentAnswer: code,
        language
      });

      if (res.data && res.data.success) {
        const evalData = res.data.evaluation;
        setEvaluation(evalData);
        
        if (evalData.score >= 7) {
          toast.success(`Success! Code score: ${evalData.score}/10`);
          // Trigger confetti animations on high scores
          confetti({
            particleCount: 100,
            spread: 70,
            origin: { y: 0.6 }
          });
          setSolvedList(prev => [...prev, selectedQuestion.questionText]);
        } else {
          toast.warning(`Code score: ${evalData.score}/10. Review AI tips.`);
        }
      }
    } catch {
      toast.error('Failed to submit code for evaluation.');
    } finally {
      setSubmitting(false);
    }
  };

  // Filter conditions
  const filteredQuestions = questions.filter(q => {
    const matchesSearch = q.questionText.toLowerCase().includes(search.toLowerCase()) || q.topic.toLowerCase().includes(search.toLowerCase());
    const matchesTopic = selectedTopic === 'All' || q.topic === selectedTopic;
    const matchesDiff = selectedDiff === 'All' || q.difficulty === selectedDiff;
    return matchesSearch && matchesTopic && matchesDiff;
  });

  return (
    <div className="space-y-6 text-left relative z-10">
      
      {/* Title */}
      <div className="border-b border-slate-800 pb-4">
        <h1 className="text-2xl md:text-3xl font-extrabold text-slate-100 font-sans">DSA Practice Center</h1>
        <p className="text-slate-400 text-xs mt-1">Practice coding challenges, submit implementations, and view optimal execution patterns.</p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 items-start">
        
        {/* Left column: Filters & Question list */}
        <div className="lg:col-span-1 space-y-4">
          <div className="glass p-5 rounded-3xl space-y-4">
            
            {/* Search Bar */}
            <div className="relative">
              <Search className="absolute left-3.5 top-3.5 w-4 h-4 text-slate-500" />
              <input
                type="text"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="Search arrays, trees, stacks..."
                className="w-full bg-slate-950/60 border border-slate-800 rounded-xl py-3 pl-11 pr-4 text-xs text-slate-200 placeholder-slate-600 focus:outline-none focus:border-indigo-500 focus:ring-1 focus:ring-indigo-500"
              />
            </div>

            {/* Topic Filter */}
            <div>
              <label className="block text-[10px] uppercase font-bold text-slate-500 tracking-wider mb-2">Topic</label>
              <select
                value={selectedTopic}
                onChange={(e) => setSelectedTopic(e.target.value)}
                className="w-full bg-slate-950 border border-slate-800 rounded-xl py-2.5 px-3.5 text-xs text-slate-300 focus:outline-none focus:border-indigo-500"
              >
                {topics.map(t => <option key={t} value={t}>{t}</option>)}
              </select>
            </div>

            {/* Difficulty Filter */}
            <div>
              <label className="block text-[10px] uppercase font-bold text-slate-500 tracking-wider mb-2">Difficulty</label>
              <select
                value={selectedDiff}
                onChange={(e) => setSelectedDiff(e.target.value)}
                className="w-full bg-slate-950 border border-slate-800 rounded-xl py-2.5 px-3.5 text-xs text-slate-300 focus:outline-none focus:border-indigo-500"
              >
                {difficulties.map(d => <option key={d} value={d}>{d}</option>)}
              </select>
            </div>

          </div>

          {/* Question List Cards */}
          <div className="flex flex-col gap-3 max-h-[450px] overflow-y-auto pr-1">
            {loading ? (
              <div className="py-8 text-center text-xs text-slate-500 animate-pulse">Loading question cards...</div>
            ) : filteredQuestions.length === 0 ? (
              <div className="py-8 text-center text-xs text-slate-500">No questions match filters.</div>
            ) : (
              filteredQuestions.map((q) => {
                const isSolved = solvedList.includes(q.questionText);
                const isBookmarked = bookmarkedList.includes(q.id);
                return (
                  <button
                    key={q.id}
                    onClick={() => loadQuestion(q)}
                    className={`w-full text-left p-4 rounded-2xl border transition-all flex items-start justify-between gap-3 ${
                      selectedQuestion?.id === q.id 
                        ? 'bg-indigo-500/10 border-indigo-500/30 shadow-lg' 
                        : 'bg-slate-800/10 border-slate-800/80 hover:bg-slate-800/30'
                    }`}
                  >
                    <div>
                      <div className="flex items-center gap-2">
                        {isSolved ? (
                          <CheckCircle className="w-4 h-4 text-emerald-500" />
                        ) : (
                          <div className="w-4 h-4 rounded-full border border-slate-700/60 shrink-0" />
                        )}
                        <h3 className="text-xs font-bold text-slate-200 truncate max-w-[150px]">{q.questionText}</h3>
                      </div>
                      <div className="flex items-center gap-2 mt-2 text-[10px] font-semibold text-slate-500">
                        <span className={`px-1.5 py-0.5 rounded-md ${
                          q.difficulty === 'EASY' ? 'bg-emerald-500/10 text-emerald-500' :
                          q.difficulty === 'MEDIUM' ? 'bg-amber-500/10 text-amber-500' : 'bg-red-500/10 text-red-500'
                        }`}>{q.difficulty}</span>
                        <span>{q.topic}</span>
                      </div>
                    </div>
                    <Star 
                      onClick={(e) => {
                        e.stopPropagation();
                        handleBookmarkToggle(q.id);
                      }}
                      className={`w-4 h-4 cursor-pointer hover:text-indigo-400 ${isBookmarked ? 'text-indigo-400 fill-indigo-400' : 'text-slate-600'}`} 
                    />
                  </button>
                );
              })
            )}
          </div>
        </div>

        {/* Right column: Sandbox Code Editor & AI Review */}
        <div className="lg:col-span-2 space-y-6">
          {selectedQuestion ? (
            <div className="space-y-6">
              
              {/* Challenge description */}
              <div className="glass p-6 rounded-3xl space-y-4">
                <div className="flex items-center justify-between border-b border-slate-800/80 pb-3">
                  <div>
                    <span className="px-2.5 py-0.5 rounded-md bg-indigo-500/10 border border-indigo-500/20 text-indigo-400 text-[10px] uppercase font-bold">
                      {selectedQuestion.topic}
                    </span>
                    <h2 className="text-lg font-extrabold text-slate-200 mt-2">{selectedQuestion.questionText}</h2>
                  </div>
                  
                  <select
                    value={language}
                    onChange={(e) => setLanguage(e.target.value)}
                    className="bg-slate-950 border border-slate-800 rounded-xl py-1.5 px-3 text-xs text-slate-400"
                  >
                    <option value="JavaScript">JavaScript (Node)</option>
                    <option value="TypeScript">TypeScript</option>
                  </select>
                </div>

                {/* Constraints & Examples tabs */}
                <div className="space-y-3">
                  {selectedQuestion.constraints && (
                    <div>
                      <h4 className="text-[10px] uppercase font-bold text-slate-500 tracking-wider">Constraints:</h4>
                      <ul className="list-disc pl-4 text-[11px] text-slate-400 mt-1 space-y-0.5">
                        {(Array.isArray(selectedQuestion.constraints) ? selectedQuestion.constraints : JSON.parse(selectedQuestion.constraints)).map((c: string, idx: number) => (
                          <li key={idx}>{c}</li>
                        ))}
                      </ul>
                    </div>
                  )}

                  {selectedQuestion.examples && (
                    <div>
                      <h4 className="text-[10px] uppercase font-bold text-slate-500 tracking-wider">Examples:</h4>
                      <div className="space-y-2 mt-1">
                        {(Array.isArray(selectedQuestion.examples) ? selectedQuestion.examples : JSON.parse(selectedQuestion.examples)).map((ex: any, idx: number) => (
                          <div key={idx} className="bg-slate-950/60 p-3 rounded-xl border border-slate-800/60 text-xs font-mono">
                            <div><span className="text-slate-500">Input:</span> {ex.input}</div>
                            <div><span className="text-slate-500">Output:</span> {ex.output}</div>
                            {ex.explanation && <div><span className="text-slate-500">Explanation:</span> {ex.explanation}</div>}
                          </div>
                        ))}
                      </div>
                    </div>
                  )}
                </div>
              </div>

              {/* Code Editor Sandbox */}
              <div className="glass rounded-3xl overflow-hidden border-slate-800/80 shadow-2xl">
                <div className="bg-slate-900 px-5 py-3.5 border-b border-slate-800 flex justify-between items-center">
                  <div className="flex items-center gap-1.5">
                    <div className="w-3 h-3 rounded-full bg-rose-500/80" />
                    <div className="w-3 h-3 rounded-full bg-amber-500/80" />
                    <div className="w-3 h-3 rounded-full bg-emerald-500/80" />
                    <span className="text-[11px] font-mono text-slate-500 ml-2">sandbox_editor.js</span>
                  </div>
                  
                  <span className="text-[10px] font-mono text-indigo-400 bg-indigo-500/10 px-2.5 py-1 rounded-md">
                    Live compilation
                  </span>
                </div>

                <textarea
                  value={code}
                  onChange={(e) => setCode(e.target.value)}
                  className="w-full min-h-[220px] bg-slate-950/80 text-emerald-400 font-mono text-sm p-5 focus:outline-none placeholder-slate-700 leading-relaxed resize-y border-none"
                  spellCheck="false"
                  placeholder="// Write your logic function here"
                />

                <div className="bg-slate-900/60 px-6 py-4 border-t border-slate-800 flex justify-between items-center">
                  <div className="text-[10px] text-slate-500">Press Cmd+Enter to run</div>
                  <button
                    onClick={handleSubmit}
                    disabled={submitting}
                    className="px-6 py-2.5 rounded-xl bg-indigo-600 hover:bg-indigo-700 disabled:opacity-50 text-xs font-bold text-white transition-all shadow-lg flex items-center gap-1.5"
                  >
                    {submitting ? (
                      <div className="w-4 h-4 border-2 border-white/20 border-t-white rounded-full animate-spin" />
                    ) : (
                      <>
                        Submit Solution <Send className="w-3.5 h-3.5" />
                      </>
                    )}
                  </button>
                </div>
              </div>

              {/* Evaluation results */}
              {evaluation && (
                <div className="glass p-6 rounded-3xl space-y-4">
                  <div className="flex items-center justify-between border-b border-slate-800 pb-3">
                    <h3 className="font-extrabold text-slate-200">AI Evaluation Feedback</h3>
                    <div className="flex items-center gap-3">
                      <div className="text-right">
                        <div className="text-[10px] text-slate-500">Evaluation Score</div>
                        <div className="text-base font-extrabold text-indigo-400">{evaluation.score}/10</div>
                      </div>
                      <div className="w-10 h-10 rounded-xl bg-indigo-500/10 flex items-center justify-center font-bold text-indigo-400">
                        {evaluation.score}
                      </div>
                    </div>
                  </div>

                  <div className="space-y-4">
                    <div className="text-xs text-slate-400 leading-relaxed">
                      <span className="font-bold text-slate-300">Feedback:</span> {evaluation.feedback}
                    </div>

                    <div className="space-y-2">
                      <h4 className="text-[10px] uppercase font-bold text-slate-500 tracking-wider">Optimal Reference Code</h4>
                      <pre className="bg-slate-950 p-4 rounded-xl border border-slate-800 overflow-x-auto text-[11px] text-indigo-300 font-mono leading-relaxed">
                        {evaluation.improvedAnswer}
                      </pre>
                    </div>
                  </div>
                </div>
              )}

            </div>
          ) : (
            <div className="glass p-12 rounded-3xl text-center">
              Select a question from the challenge lists to open sandbox coding.
            </div>
          )}
        </div>

      </div>

    </div>
  );
};
export default DsaPractice;
