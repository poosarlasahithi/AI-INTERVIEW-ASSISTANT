import React, { useEffect, useState } from 'react';
import api from '../../services/api';
import { toast } from '../../components/ui/Toast';
import { 
  FileText, Upload, Download, AlertCircle, CheckCircle2, 
  HelpCircle, ChevronRight, History, Sparkles, BookOpen
} from 'lucide-react';
import { useAuth } from '../../context/AuthContext';

export const ResumeAnalyzer: React.FC = () => {
  const { user, updateUserState } = useAuth() as any; // Cast for user updates if exists
  const [file, setFile] = useState<File | null>(null);
  const [loading, setLoading] = useState(false);
  const [analysis, setAnalysis] = useState<any>(null);
  const [history, setHistory] = useState<any[]>([]);
  const [showHistory, setShowHistory] = useState(false);

  useEffect(() => {
    fetchHistory();
  }, []);

  const fetchHistory = async () => {
    try {
      const res = await api.get('/resume/history');
      if (res.data && res.data.success) {
        setHistory(res.data.history);
        if (res.data.history.length > 0 && !analysis) {
          // Load the latest analysis by default
          setAnalysis(res.data.history[0]);
        }
      }
    } catch (err) {
      // Fail silently
    }
  };

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files.length > 0) {
      const selected = e.target.files[0];
      if (selected.type !== 'application/pdf') {
        toast.error('Only PDF documents are supported.');
        return;
      }
      setFile(selected);
    }
  };

  const handleUpload = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!file) {
      toast.error('Please select a PDF file first.');
      return;
    }

    const formData = new FormData();
    formData.append('resume', file);

    setLoading(true);
    toast.info('Uploading & evaluating your resume. This can take up to 20 seconds...');
    
    try {
      const res = await api.post('/resume/analyze', formData, {
        headers: {
          'Content-Type': 'multipart/form-data',
        },
      });

      if (res.data && res.data.success) {
        setAnalysis(res.data.analysis);
        toast.success('Resume analyzed successfully! +100 XP gained.');
        setFile(null);
        fetchHistory(); // Reload history
      }
    } catch (err: any) {
      const msg = err.response?.data?.message || 'Failed to analyze resume.';
      toast.error(msg);
    } finally {
      setLoading(false);
    }
  };

  const handleDownloadPDF = async (analysisId: string, filename: string) => {
    try {
      toast.info('Generating PDF report...');
      const response = await api.get(`/resume/download/${analysisId}`, {
        responseType: 'blob',
      });
      
      const blobUrl = window.URL.createObjectURL(new Blob([response.data]));
      const link = document.createElement('a');
      link.href = blobUrl;
      link.setAttribute('download', `Resume_Feedback_${filename.replace(/\s+/g, '_')}`);
      document.body.appendChild(link);
      link.click();
      link.remove();
      toast.success('PDF report downloaded.');
    } catch (err) {
      toast.error('Failed to download PDF report.');
    }
  };

  return (
    <div className="space-y-6 text-left relative z-10">
      
      {/* Title */}
      <div className="flex items-center justify-between border-b border-slate-800 pb-4">
        <div>
          <h1 className="text-2xl md:text-3xl font-extrabold text-slate-100 font-sans">AI Resume Analyzer</h1>
          <p className="text-slate-400 text-xs mt-1">Audit resume formats, grading grammar issues, and detecting missing technical skills.</p>
        </div>
        <button
          onClick={() => setShowHistory(!showHistory)}
          className="px-4 py-2 rounded-xl bg-slate-900 border border-slate-800 text-xs font-semibold hover:bg-slate-800 transition-colors flex items-center gap-1.5"
        >
          <History className="w-4 h-4 text-slate-400" />
          <span>{showHistory ? 'Hide History' : 'View History'}</span>
        </button>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        
        {/* Left Side: Upload Resume & History */}
        <div className="lg:col-span-1 space-y-6">
          
          {/* Upload Form */}
          <div className="glass p-6 rounded-3xl space-y-4">
            <h3 className="font-bold text-slate-200">Upload PDF Resume</h3>
            
            <form onSubmit={handleUpload} className="space-y-4">
              <div className="border-2 border-dashed border-slate-700/50 hover:border-indigo-500/50 rounded-2xl p-6 transition-colors text-center bg-slate-950/20 relative group">
                <input
                  type="file"
                  onChange={handleFileChange}
                  accept=".pdf"
                  className="absolute inset-0 opacity-0 cursor-pointer"
                  disabled={loading}
                />
                
                <div className="flex flex-col items-center gap-2">
                  <div className="p-3 rounded-xl bg-slate-800 group-hover:bg-indigo-500/10 group-hover:text-indigo-400 transition-all">
                    <Upload className="w-6 h-6 text-slate-400" />
                  </div>
                  <span className="text-xs font-bold text-slate-200">
                    {file ? file.name : 'Choose a file or drag it here'}
                  </span>
                  <span className="text-[10px] text-slate-500">PDF standard templates, up to 5MB</span>
                </div>
              </div>

              <button
                type="submit"
                disabled={loading || !file}
                className="w-full bg-indigo-600 hover:bg-indigo-700 disabled:opacity-50 disabled:pointer-events-none py-3 rounded-xl text-xs font-bold text-white transition-all shadow-lg shadow-indigo-600/20 flex items-center justify-center gap-1.5"
              >
                {loading ? (
                  <div className="w-4 h-4 border-2 border-white/20 border-t-white rounded-full animate-spin" />
                ) : (
                  <>
                    Run Audit Analysis <Sparkles className="w-4 h-4" />
                  </>
                )}
              </button>
            </form>
          </div>

          {/* History drawer list */}
          {showHistory && (
            <div className="glass p-6 rounded-3xl space-y-4">
              <h3 className="font-bold text-slate-200">Past Analysis History</h3>
              <div className="flex flex-col gap-2.5 max-h-[300px] overflow-y-auto">
                {history.length === 0 ? (
                  <div className="py-8 text-center text-xs text-slate-500">No uploads found.</div>
                ) : (
                  history.map((h) => (
                    <button
                      key={h.id}
                      onClick={() => setAnalysis(h)}
                      className={`w-full text-left p-3 rounded-2xl transition-all border flex items-center justify-between ${
                        analysis?.id === h.id 
                          ? 'bg-indigo-500/10 border-indigo-500/30' 
                          : 'bg-slate-800/10 border-slate-800 hover:bg-slate-800/30'
                      }`}
                    >
                      <div className="truncate max-w-[150px]">
                        <div className="text-xs font-bold text-slate-200 truncate">{h.resumeName}</div>
                        <div className="text-[9px] text-slate-500 mt-0.5">Score: {h.atsScore}% | {new Date(h.createdAt).toLocaleDateString()}</div>
                      </div>
                      <ChevronRight className="w-4 h-4 text-slate-500" />
                    </button>
                  ))
                )}
              </div>
            </div>
          )}

        </div>

        {/* Right Side: Analysis Report Output */}
        <div className="lg:col-span-2 space-y-6">
          
          {loading ? (
            /* Loading Skeleton States */
            <div className="glass p-8 rounded-3xl space-y-6 animate-pulse">
              <div className="flex justify-between items-center">
                <div className="w-1/3 h-6 bg-slate-800 rounded-lg" />
                <div className="w-16 h-8 bg-slate-800 rounded-lg" />
              </div>
              <div className="grid grid-cols-2 gap-6">
                <div className="h-24 bg-slate-800 rounded-2xl" />
                <div className="h-24 bg-slate-800 rounded-2xl" />
              </div>
              <div className="h-32 bg-slate-800 rounded-2xl" />
              <div className="h-24 bg-slate-800 rounded-2xl" />
            </div>
          ) : analysis ? (
            <div className="glass p-8 rounded-3xl space-y-6 relative overflow-hidden">
              
              {/* Header metrics */}
              <div className="flex flex-col sm:flex-row justify-between sm:items-center gap-4 border-b border-slate-800/80 pb-6">
                <div>
                  <h2 className="text-xl font-extrabold text-slate-200 flex items-center gap-2">
                    <FileText className="w-5.5 h-5.5 text-indigo-500" /> Analysis Report
                  </h2>
                  <p className="text-[11px] text-slate-500 mt-0.5">Resume File: {analysis.resumeName}</p>
                </div>
                
                <button
                  onClick={() => handleDownloadPDF(analysis.id, analysis.resumeName)}
                  className="px-4 py-2.5 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-xs font-bold text-white transition-all shadow-lg flex items-center gap-1.5 self-start"
                >
                  <Download className="w-4 h-4" /> Download PDF Review
                </button>
              </div>

              {/* Gauge Score Cards */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
                {/* ATS Score */}
                <div className="p-4 rounded-2xl bg-slate-800/20 border border-slate-800 flex items-center gap-4">
                  <div className="w-16 h-16 rounded-full border-4 border-indigo-500/20 border-t-indigo-500 flex items-center justify-center font-extrabold text-lg text-indigo-400 font-sans">
                    {analysis.atsScore}%
                  </div>
                  <div>
                    <h4 className="text-xs font-bold text-slate-300">ATS Optimization Index</h4>
                    <p className="text-[10px] text-slate-500 mt-0.5">Score reflecting keyword distribution and readability.</p>
                  </div>
                </div>

                {/* Grammar Score */}
                <div className="p-4 rounded-2xl bg-slate-800/20 border border-slate-800 flex items-center gap-4">
                  <div className="w-16 h-16 rounded-full border-4 border-emerald-500/20 border-t-emerald-500 flex items-center justify-center font-extrabold text-lg text-emerald-400 font-sans">
                    {analysis.grammarScore}%
                  </div>
                  <div>
                    <h4 className="text-xs font-bold text-slate-300">Grammar & Format Score</h4>
                    <p className="text-[10px] text-slate-500 mt-0.5">Reflects syntax correctness and consistent block structures.</p>
                  </div>
                </div>
              </div>

              {/* Summary */}
              <div className="space-y-2">
                <h3 className="font-bold text-slate-300 text-sm">Profile Summary</h3>
                <p className="text-slate-400 text-xs leading-relaxed justify-center">{analysis.summary}</p>
              </div>

              {/* Key Strengths & Weaknesses */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
                {/* Strengths */}
                <div className="space-y-3 bg-emerald-500/5 p-4 rounded-2xl border border-emerald-500/10">
                  <h4 className="text-xs font-bold text-emerald-400 flex items-center gap-1">
                    <CheckCircle2 className="w-4 h-4" /> Strong Aspects
                  </h4>
                  <ul className="space-y-1.5 text-[11px] text-slate-300">
                    {(Array.isArray(analysis.strengths) ? analysis.strengths : JSON.parse(analysis.strengths)).map((item: string, i: number) => (
                      <li key={i}>* {item}</li>
                    ))}
                  </ul>
                </div>

                {/* Weaknesses */}
                <div className="space-y-3 bg-red-500/5 p-4 rounded-2xl border border-red-500/10">
                  <h4 className="text-xs font-bold text-red-400 flex items-center gap-1">
                    <AlertCircle className="w-4 h-4" /> Weaknesses / Gaps
                  </h4>
                  <ul className="space-y-1.5 text-[11px] text-slate-300">
                    {(Array.isArray(analysis.weaknesses) ? analysis.weaknesses : JSON.parse(analysis.weaknesses)).map((item: string, i: number) => (
                      <li key={i}>* {item}</li>
                    ))}
                  </ul>
                </div>
              </div>

              {/* Skills Tags */}
              <div className="space-y-4 border-t border-slate-800/80 pt-6">
                {/* Extracted */}
                <div className="space-y-2">
                  <h4 className="text-xs font-bold text-slate-300">Extracted Technical Skills</h4>
                  <div className="flex flex-wrap gap-1.5">
                    {(Array.isArray(analysis.technicalSkills) ? analysis.technicalSkills : JSON.parse(analysis.technicalSkills)).map((tag: string, i: number) => (
                      <span key={i} className="px-2 py-1 rounded-md bg-indigo-500/10 border border-indigo-500/20 text-indigo-400 text-[10px] font-semibold">
                        {tag}
                      </span>
                    ))}
                  </div>
                </div>

                {/* Missing */}
                <div className="space-y-2">
                  <h4 className="text-xs font-bold text-slate-300">Recommended Missing Skills</h4>
                  <div className="flex flex-wrap gap-1.5">
                    {(Array.isArray(analysis.missingSkills) ? analysis.missingSkills : JSON.parse(analysis.missingSkills)).map((tag: string, i: number) => (
                      <span key={i} className="px-2 py-1 rounded-md bg-amber-500/10 border border-amber-500/20 text-amber-500 text-[10px] font-semibold">
                        {tag}
                      </span>
                    ))}
                  </div>
                </div>
              </div>

              {/* Action items */}
              <div className="space-y-4 border-t border-slate-800/80 pt-6">
                {/* Formatting */}
                <div className="space-y-2">
                  <h4 className="text-xs font-bold text-slate-300">ATS Formatting Suggestions</h4>
                  <ul className="space-y-1.5 text-[11px] text-slate-400">
                    {(Array.isArray(analysis.formattingFeedback) ? analysis.formattingFeedback : JSON.parse(analysis.formattingFeedback)).map((item: string, i: number) => (
                      <li key={i} className="flex items-start gap-2">
                        <span className="w-1.5 h-1.5 rounded-full bg-indigo-500 shrink-0 mt-1.5" />
                        <span>{item}</span>
                      </li>
                    ))}
                  </ul>
                </div>

                {/* Improvements */}
                <div className="space-y-2">
                  <h4 className="text-xs font-bold text-slate-300">Actionable Suggestions</h4>
                  <ul className="space-y-1.5 text-[11px] text-slate-400">
                    {(Array.isArray(analysis.suggestions) ? analysis.suggestions : JSON.parse(analysis.suggestions)).map((item: string, i: number) => (
                      <li key={i} className="flex items-start gap-2">
                        <span className="w-1.5 h-1.5 rounded-full bg-purple-500 shrink-0 mt-1.5" />
                        <span>{item}</span>
                      </li>
                    ))}
                  </ul>
                </div>
              </div>

            </div>
          ) : (
            /* Empty State */
            <div className="glass p-12 rounded-3xl text-center flex flex-col items-center gap-4">
              <div className="p-4 rounded-full bg-slate-800/50">
                <FileText className="w-8 h-8 text-slate-500" />
              </div>
              <h3 className="font-extrabold text-slate-200">No Active Audit Report</h3>
              <p className="text-slate-400 text-xs max-w-sm">
                Upload your PDF resume to have our AI analyze keyword distribution, formatting readability, and suggest missing FAANG-ready technical markers.
              </p>
            </div>
          )}

        </div>

      </div>

    </div>
  );
};
export default ResumeAnalyzer;
