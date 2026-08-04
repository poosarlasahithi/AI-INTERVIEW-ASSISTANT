import React, { useState, useEffect } from 'react';
import api from '../../services/api';
import { useSpeech } from '../../hooks/useSpeech';
import { toast } from '../../components/ui/Toast';
import { 
  FileQuestion, Mic, MicOff, Volume2, VolumeX, Send, 
  Award, RefreshCw, Star, ArrowRight, Brain, AlertCircle, CheckCircle
} from 'lucide-react';
import { useAuth } from '../../context/AuthContext';

export const MockInterview: React.FC = () => {
  const { user } = useAuth();
  const speech = useSpeech();
  
  // Selection Settings
  const [role, setRole] = useState('Frontend Engineer');
  const [experience, setExperience] = useState('Junior');
  const [difficulty, setDifficulty] = useState('MEDIUM');
  const [duration, setDuration] = useState(15);
  
  // Interview state
  const [sessionId, setSessionId] = useState<string | null>(null);
  const [status, setStatus] = useState<'SETUP' | 'ACTIVE' | 'REPORT'>('SETUP');
  const [currentQuestion, setCurrentQuestion] = useState('');
  const [answerInput, setAnswerInput] = useState('');
  const [loading, setLoading] = useState(false);
  const [avatarState, setAvatarState] = useState<'speaking' | 'listening' | 'thinking'>('speaking');
  const [isMuted, setIsMuted] = useState(false);
  const [questionCount, setQuestionCount] = useState(1);
  
  // Report results
  const [report, setReport] = useState<any>(null);

  // Sync transcription updates into input box
  useEffect(() => {
    if (speech.transcript) {
      setAnswerInput(prev => prev + speech.transcript);
      speech.setTranscript('');
    }
  }, [speech.transcript]);

  // Audio Play Question out loud when loaded
  useEffect(() => {
    if (currentQuestion && status === 'ACTIVE' && !isMuted) {
      setAvatarState('speaking');
      speech.speakText(currentQuestion, () => {
        setAvatarState('listening');
      });
    }
    return () => {
      speech.cancelSpeech();
    };
  }, [currentQuestion, status, isMuted]);

  const handleStartSession = async () => {
    setLoading(true);
    setReport(null);
    setQuestionCount(1);
    
    try {
      const res = await api.post('/interview/mock/start', {
        role,
        experience,
        difficulty,
        duration
      });

      if (res.data && res.data.success) {
        const session = res.data.session;
        setSessionId(session.id);
        const transcript = session.transcript;
        const initialQuestion = transcript[transcript.length - 1].text;
        
        setCurrentQuestion(initialQuestion);
        setStatus('ACTIVE');
        toast.success('Interview started! Answer out loud or type below.');
      }
    } catch (err) {
      toast.error('Failed to initialize mock session.');
    } finally {
      setLoading(false);
    }
  };

  const handleSubmitAnswer = async () => {
    if (!answerInput.trim()) {
      toast.error('Write or speak your answer before submitting.');
      return;
    }

    setLoading(true);
    setAvatarState('thinking');
    speech.stopListening();
    
    try {
      const res = await api.post('/interview/mock/submit-answer', {
        sessionId,
        studentAnswer: answerInput
      });

      if (res.data && res.data.success) {
        setCurrentQuestion(res.data.nextQuestion);
        setAnswerInput('');
        setQuestionCount(prev => prev + 1);
        toast.success('Response received. Next question loaded.');
      }
    } catch (err) {
      toast.error('Failed to submit response.');
      setAvatarState('listening');
    } finally {
      setLoading(false);
    }
  };

  const handleCompleteInterview = async () => {
    setLoading(true);
    setAvatarState('thinking');
    speech.stopListening();
    speech.cancelSpeech();
    toast.info('AI is generating your comprehensive report. Please wait...');
    
    try {
      const res = await api.post('/interview/mock/complete', { sessionId });
      if (res.data && res.data.success) {
        setReport(res.data.session);
        setStatus('REPORT');
        toast.success('Evaluation report ready! +300 XP awarded.');
      }
    } catch (err) {
      toast.error('Failed to compile report.');
      setAvatarState('listening');
    } finally {
      setLoading(false);
    }
  };

  const toggleSpeechRecording = () => {
    if (!speech.recognitionSupported) {
      toast.error('Speech Recognition not supported in this browser. Please type.');
      return;
    }
    
    if (speech.isListening) {
      speech.stopListening();
      setAvatarState('listening');
    } else {
      speech.startListening();
      setAvatarState('listening');
      toast.info('Microphone recording active. Speak clearly.');
    }
  };

  const handleToggleMute = () => {
    if (!isMuted) {
      speech.cancelSpeech();
      setAvatarState('listening');
    }
    setIsMuted(!isMuted);
  };

  return (
    <div className="space-y-6 text-left relative z-10">
      
      {/* Title */}
      <div className="border-b border-slate-800 pb-4">
        <h1 className="text-2xl md:text-3xl font-extrabold text-slate-100 font-sans">AI Mock Interview</h1>
        <p className="text-slate-400 text-xs mt-1">Simulate real-time whiteboard loops, speak voice replies, and receive grading rubrics.</p>
      </div>

      {status === 'SETUP' && (
        /* SETUP PANEL */
        <div className="glass p-8 rounded-3xl max-w-2xl mx-auto space-y-6">
          <h2 className="text-xl font-extrabold text-slate-200 flex items-center gap-2">
            <Brain className="w-5.5 h-5.5 text-indigo-500" /> Session Configuration
          </h2>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
            <div>
              <label className="block text-[10px] uppercase font-bold text-slate-500 tracking-wider mb-2">Target Role</label>
              <select
                value={role}
                onChange={(e) => setRole(e.target.value)}
                className="w-full bg-slate-950 border border-slate-800 rounded-xl py-2.5 px-3.5 text-xs text-slate-300 focus:outline-none"
              >
                <option value="Frontend Engineer">Frontend Engineer</option>
                <option value="Backend Engineer">Backend Engineer</option>
                <option value="Full Stack Engineer">Full Stack Engineer</option>
                <option value="Mobile Developer">Mobile Developer (iOS/Android)</option>
              </select>
            </div>

            <div>
              <label className="block text-[10px] uppercase font-bold text-slate-500 tracking-wider mb-2">Experience</label>
              <select
                value={experience}
                onChange={(e) => setExperience(e.target.value)}
                className="w-full bg-slate-950 border border-slate-800 rounded-xl py-2.5 px-3.5 text-xs text-slate-300 focus:outline-none"
              >
                <option value="Junior">Junior Tier (0-2 Yrs)</option>
                <option value="Mid">Mid-Level Tier (2-5 Yrs)</option>
                <option value="Senior">Senior Lead Tier (5+ Yrs)</option>
              </select>
            </div>

            <div>
              <label className="block text-[10px] uppercase font-bold text-slate-500 tracking-wider mb-2">Difficulty</label>
              <select
                value={difficulty}
                onChange={(e) => setDifficulty(e.target.value)}
                className="w-full bg-slate-950 border border-slate-800 rounded-xl py-2.5 px-3.5 text-xs text-slate-300 focus:outline-none"
              >
                <option value="EASY">Standard Base (EASY)</option>
                <option value="MEDIUM">Challenging (MEDIUM)</option>
                <option value="HARD">Stress Test (HARD)</option>
              </select>
            </div>

            <div>
              <label className="block text-[10px] uppercase font-bold text-slate-500 tracking-wider mb-2">Duration</label>
              <select
                value={duration}
                onChange={(e) => setDuration(parseInt(e.target.value))}
                className="w-full bg-slate-950 border border-slate-800 rounded-xl py-2.5 px-3.5 text-xs text-slate-300 focus:outline-none"
              >
                <option value="10">Quick Sprint (10 Mins)</option>
                <option value="15">Standard Check (15 Mins)</option>
                <option value="30">Deep Deep Loop (30 Mins)</option>
              </select>
            </div>
          </div>

          <button
            onClick={handleStartSession}
            disabled={loading}
            className="w-full bg-indigo-600 hover:bg-indigo-700 py-3.5 rounded-xl text-sm font-bold text-white transition-all shadow-lg flex items-center justify-center gap-2 hover:scale-[1.01]"
          >
            {loading ? (
              <div className="w-5 h-5 border-2 border-white/20 border-t-white rounded-full animate-spin" />
            ) : (
              <>
                Begin Simulation Mock <ArrowRight className="w-4 h-4" />
              </>
            )}
          </button>
        </div>
      )}

      {status === 'ACTIVE' && (
        /* ACTIVE CONVERSATION PANEL */
        <div className="grid grid-cols-1 lg:grid-cols-4 gap-6 items-start">
          
          {/* Avatar equalizers indicator */}
          <div className="lg:col-span-1 glass p-6 rounded-3xl text-center space-y-6">
            <h3 className="text-xs font-bold text-slate-400 uppercase tracking-wider">AI Avatar Simulator</h3>
            
            <div className="relative w-32 h-32 rounded-full mx-auto border-4 border-slate-800 bg-slate-950 flex items-center justify-center overflow-hidden">
              {/* Dynamic Wave Animations */}
              <div className="flex items-center gap-1">
                {[...Array(5)].map((_, i) => (
                  <span 
                    key={i} 
                    className={`wave-bar bg-indigo-500 ${
                      avatarState === 'speaking' ? `speaking-${i}` : 
                      avatarState === 'listening' && speech.isListening ? `listening-${i % 3}` : ''
                    }`} 
                  />
                ))}
              </div>
            </div>

            <div>
              <div className="text-xs font-extrabold text-slate-200 capitalize">Interviewer State: {avatarState}</div>
              <div className="text-[10px] text-slate-500 mt-1">Speaking is synthesised natively.</div>
            </div>

            {/* Audio configuration shortcuts */}
            <div className="flex items-center justify-center gap-3 pt-3 border-t border-slate-800">
              <button
                onClick={handleToggleMute}
                className={`p-2 rounded-xl border transition-colors ${
                  isMuted 
                    ? 'bg-rose-500/10 border-rose-500/20 text-rose-500' 
                    : 'bg-slate-800 border-slate-700 text-slate-450 hover:text-slate-200'
                }`}
                title={isMuted ? 'Unmute voice reading' : 'Mute voice reading'}
              >
                {isMuted ? <VolumeX className="w-4 h-4" /> : <Volume2 className="w-4 h-4" />}
              </button>
            </div>
          </div>

          {/* Active Question & Input area */}
          <div className="lg:col-span-3 space-y-6">
            
            {/* The Question */}
            <div className="glass p-6 rounded-3xl space-y-3 relative overflow-hidden bg-gradient-to-tr from-indigo-950/15 to-purple-950/15">
              <div className="flex justify-between items-center text-[10px] font-bold text-slate-500 uppercase tracking-wider">
                <span>Question {questionCount}</span>
                <span>Testing: {role}</span>
              </div>
              <p className="text-slate-200 font-medium leading-relaxed font-sans">{currentQuestion}</p>
            </div>

            {/* Response console */}
            <div className="glass p-6 rounded-3xl space-y-4">
              <div className="flex items-center justify-between">
                <h3 className="font-bold text-slate-200">Your Audio/Text Reply</h3>
                
                <button
                  type="button"
                  onClick={toggleSpeechRecording}
                  className={`px-3 py-1.5 rounded-xl border text-[11px] font-semibold transition-all flex items-center gap-1.5 ${
                    speech.isListening 
                      ? 'bg-rose-500/10 border-rose-500/20 text-rose-500 animate-pulse' 
                      : 'bg-slate-850 border-slate-800 text-slate-400 hover:text-slate-200'
                  }`}
                >
                  {speech.isListening ? <MicOff className="w-3.5 h-3.5" /> : <Mic className="w-3.5 h-3.5" />}
                  <span>{speech.isListening ? 'Stop Mic' : 'Record Voice'}</span>
                </button>
              </div>

              <textarea
                value={answerInput}
                onChange={(e) => setAnswerInput(e.target.value)}
                placeholder="Transcribing audio voice outputs or type your response here..."
                className="w-full min-h-[140px] bg-slate-950/60 border border-slate-800 rounded-xl p-4 text-sm text-slate-200 focus:outline-none"
                required
              />

              <div className="flex flex-col sm:flex-row gap-3 justify-between sm:items-center">
                <button
                  type="button"
                  onClick={handleCompleteInterview}
                  disabled={loading}
                  className="px-5 py-2.5 rounded-xl bg-slate-900 border border-slate-800 hover:bg-slate-800 text-xs font-bold text-slate-400 hover:text-slate-200 transition-colors flex items-center justify-center gap-1.5"
                >
                  <RefreshCw className="w-3.5 h-3.5" /> Finish & Run Rating
                </button>

                <button
                  type="button"
                  onClick={handleSubmitAnswer}
                  disabled={loading || !answerInput.trim()}
                  className="px-6 py-2.5 rounded-xl bg-indigo-600 hover:bg-indigo-700 disabled:opacity-50 text-xs font-bold text-white transition-all shadow-lg flex items-center justify-center gap-1.5"
                >
                  {loading ? (
                    <div className="w-4 h-4 border-2 border-white/20 border-t-white rounded-full animate-spin" />
                  ) : (
                    <>
                      Submit Response <Send className="w-3.5 h-3.5" />
                    </>
                  )}
                </button>
              </div>
            </div>

          </div>

        </div>
      )}

      {status === 'REPORT' && report && (
        /* INTERVIEW RESULTS REPORT VIEW */
        <div className="glass p-8 rounded-3xl max-w-4xl mx-auto space-y-8 relative overflow-hidden text-left">
          
          <div className="flex flex-col sm:flex-row justify-between sm:items-center gap-4 border-b border-slate-800/80 pb-6">
            <div>
              <h2 className="text-2xl font-extrabold text-slate-200 flex items-center gap-2">
                <Brain className="w-6 h-6 text-indigo-500" /> Mock Interview Feedback
              </h2>
              <p className="text-xs text-slate-500 mt-0.5">Role Tested: {role} ({experience} tier)</p>
            </div>
            
            <button
              onClick={() => setStatus('SETUP')}
              className="px-5 py-2.5 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-xs font-bold text-white transition-all"
            >
              Practice Another Mock
            </button>
          </div>

          {/* Core Scoring Gauges */}
          <div className="grid grid-cols-2 md:grid-cols-5 gap-4">
            
            {/* Overall */}
            <div className="p-4 rounded-2xl bg-indigo-500/5 border border-indigo-500/10 text-center col-span-2 md:col-span-1 flex flex-col justify-center items-center">
              <div className="w-16 h-16 rounded-full border-4 border-indigo-500/20 border-t-indigo-500 flex items-center justify-center font-extrabold text-lg text-indigo-400 font-sans">
                {report.score}%
              </div>
              <div className="text-[10px] font-bold text-indigo-400 mt-2 uppercase">Overall Score</div>
            </div>

            {/* Other parameters */}
            {[
              { label: 'Technical Core', val: report.technicalScore, color: 'text-indigo-400' },
              { label: 'Communication', val: report.communicationScore, color: 'text-emerald-400' },
              { label: 'Confidence', val: report.confidenceScore, color: 'text-amber-400' },
              { label: 'Behavioral', val: report.behaviorScore, color: 'text-purple-400' }
            ].map((item, i) => (
              <div key={i} className="p-4 rounded-2xl bg-slate-800/20 border border-slate-800 text-center">
                <div className="text-[10px] font-bold text-slate-500 uppercase tracking-wider">{item.label}</div>
                <div className={`text-2xl font-black mt-2 font-sans ${item.color}`}>{item.val || 75}%</div>
              </div>
            ))}
          </div>

          {/* Strengths & Weaknesses */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
            
            {/* Strengths */}
            <div className="space-y-3 bg-emerald-500/5 p-4 rounded-2xl border border-emerald-500/10">
              <h4 className="text-xs font-bold text-emerald-400 flex items-center gap-1">
                <CheckCircle className="w-4 h-4" /> Strong Marks
              </h4>
              <ul className="space-y-1.5 text-xs text-slate-350">
                {(report.report?.strengths || []).map((s: string, i: number) => (
                  <li key={i}>* {s}</li>
                ))}
              </ul>
            </div>

            {/* Weaknesses */}
            <div className="space-y-3 bg-red-500/5 p-4 rounded-2xl border border-red-500/10">
              <h4 className="text-xs font-bold text-red-400 flex items-center gap-1">
                <AlertCircle className="w-4 h-4" /> Areas of Improvement
              </h4>
              <ul className="space-y-1.5 text-xs text-slate-350">
                {(report.report?.weaknesses || []).map((w: string, i: number) => (
                  <li key={i}>* {w}</li>
                ))}
              </ul>
            </div>

          </div>

          {/* Suggestions list */}
          <div className="space-y-3 border-t border-slate-800 pt-6">
            <h3 className="font-bold text-slate-300 text-sm">Actionable suggestions</h3>
            <ul className="space-y-2 text-xs text-slate-400">
              {(report.report?.suggestions || []).map((s: string, i: number) => (
                <li key={i} className="flex items-start gap-2">
                  <span className="w-1.5 h-1.5 rounded-full bg-indigo-500 shrink-0 mt-1.5" />
                  <span>{s}</span>
                </li>
              ))}
            </ul>
          </div>

        </div>
      )}

    </div>
  );
};
export default MockInterview;
