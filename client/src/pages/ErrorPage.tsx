import React from 'react';
import { Link } from 'react-router-dom';
import { AlertCircle, RotateCcw } from 'lucide-react';

export const ErrorPage: React.FC = () => {
  return (
    <div className="min-h-screen bg-slate-950 flex items-center justify-center p-6 relative overflow-hidden font-sans">
      <div className="absolute top-[-20%] left-[-10%] w-[50%] h-[50%] rounded-full bg-indigo-500/10 glow-spot" />
      <div className="absolute bottom-[-10%] right-[-10%] w-[60%] h-[60%] rounded-full bg-purple-500/10 glow-spot" />

      <div className="glass max-w-md w-full p-8 rounded-3xl border-slate-800 shadow-2xl relative z-10 text-center space-y-6">
        <div className="w-16 h-16 rounded-2xl bg-rose-500/10 border border-rose-500/20 text-rose-500 flex items-center justify-center mx-auto">
          <AlertCircle className="w-8 h-8 animate-pulse" />
        </div>
        
        <div>
          <h1 className="text-4xl font-extrabold text-slate-100 font-sans">500</h1>
          <h2 className="text-lg font-bold text-slate-350 mt-1">Application Error</h2>
          <p className="text-slate-500 text-xs mt-3 leading-relaxed">
            The platform encountered an unexpected runtime crash. Please try reloading or check server status logs.
          </p>
        </div>

        <button
          onClick={() => window.location.reload()}
          className="inline-flex items-center gap-1.5 px-6 py-3 rounded-xl bg-slate-900 border border-slate-800 hover:bg-slate-800 text-xs font-bold text-slate-200 transition-all shadow-lg"
        >
          <RotateCcw className="w-4 h-4" /> Reload Page
        </button>
      </div>
    </div>
  );
};
export default ErrorPage;
