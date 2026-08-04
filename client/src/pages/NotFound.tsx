import React from 'react';
import { Link } from 'react-router-dom';
import { HelpCircle, ArrowLeft } from 'lucide-react';

export const NotFound: React.FC = () => {
  return (
    <div className="min-h-screen bg-slate-950 flex items-center justify-center p-6 relative overflow-hidden font-sans">
      <div className="absolute top-[-20%] left-[-10%] w-[50%] h-[50%] rounded-full bg-indigo-500/10 glow-spot" />
      <div className="absolute bottom-[-10%] right-[-10%] w-[60%] h-[60%] rounded-full bg-purple-500/10 glow-spot" />

      <div className="glass max-w-md w-full p-8 rounded-3xl border-slate-800 shadow-2xl relative z-10 text-center space-y-6">
        <div className="w-16 h-16 rounded-2xl bg-indigo-500/10 border border-indigo-500/20 text-indigo-400 flex items-center justify-center mx-auto">
          <HelpCircle className="w-8 h-8 animate-bounce" />
        </div>
        
        <div>
          <h1 className="text-4xl font-extrabold text-slate-100 font-sans">404</h1>
          <h2 className="text-lg font-bold text-slate-350 mt-1">Page Not Found</h2>
          <p className="text-slate-500 text-xs mt-3 leading-relaxed">
            The path you are looking for has been removed, renamed, or is temporarily offline.
          </p>
        </div>

        <Link
          to="/"
          className="inline-flex items-center gap-1.5 px-6 py-3 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-xs font-bold text-white transition-all shadow-lg shadow-indigo-600/35"
        >
          <ArrowLeft className="w-4 h-4" /> Return to Home
        </Link>
      </div>
    </div>
  );
};
export default NotFound;
