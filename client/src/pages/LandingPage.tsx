import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { 
  ArrowRight, Check, Play, Shield, Zap, Sparkles, Star, Users, Brain, BookOpen, Clock, XCircle
} from 'lucide-react';

export const LandingPage: React.FC = () => {
  const { user } = useAuth();
  const [faqOpen, setFaqOpen] = useState<number | null>(null);

  const stats = [
    { label: 'Mock Interviews Conducted', value: '45K+' },
    { label: 'Average ATS Score Jump', value: '38%' },
    { label: 'Students Placed', value: '92%' },
    { label: 'DSA Questions Solved', value: '1.2M+' }
  ];

  const features = [
    {
      title: 'AI Mock Interviews',
      desc: 'Participate in realistic mock sessions where the AI interviewer asks follow-ups, listens to your voice, and gives an execution report.',
      icon: <Brain className="w-6 h-6 text-indigo-500" />
    },
    {
      title: 'ATS Resume Feedback',
      desc: 'Upload your PDF resume to receive a detailed breakdown of formatting errors, grammar gaps, and key missing skills for the job description.',
      icon: <Sparkles className="w-6 h-6 text-purple-500" />
    },
    {
      title: 'Structured roadmaps',
      desc: 'Generate custom weekly study plans mapped to your weak areas and track your estimation readiness scores as you solve challenges.',
      icon: <Zap className="w-6 h-6 text-pink-500" />
    },
    {
      title: 'DSA Practice Hub',
      desc: 'Practice algorithms and data structures topic-by-topic (Arrays, Trees, Graphs, DP) in our browser editor and view optimal reference solutions.',
      icon: <BookOpen className="w-6 h-6 text-emerald-500" />
    }
  ];

  const faqs = [
    {
      q: 'How does the AI Mock Interview system evaluate my speaking answers?',
      a: 'The platform integrates with the browser Web Speech API to transcribe your spoken answers in real-time. It analyzes your grammar, communication structure, technical terms, and confidence levels, returning an overall score and improved response templates.'
    },
    {
      q: 'Can I practice questions specific to particular top companies?',
      a: 'Yes! Our Company Prep section offers customized blueprinted roadmaps, preparation guidelines, and recent patterns for companies like Google, Amazon, Microsoft, and Meta.'
    },
    {
      q: 'What is the ATS score analyzer?',
      a: 'ATS stands for Applicant Tracking System. Our analyzer uses LLMs to compare your resume text against standard recruiter filters to evaluate formatting readability, keyword concentrations, and syntax accuracy, grading it out of 100.'
    }
  ];

  return (
    <div className="min-h-screen bg-slate-950 text-slate-50 font-sans relative overflow-hidden">
      {/* Background spotlights */}
      <div className="absolute top-0 left-[20%] w-[60%] h-[40%] rounded-full bg-indigo-500/10 glow-spot" />
      <div className="absolute bottom-[20%] right-[-10%] w-[50%] h-[50%] rounded-full bg-purple-500/10 glow-spot" />

      {/* Landing Navbar */}
      <nav className="max-w-7xl mx-auto px-6 py-5 flex items-center justify-between border-b border-slate-900 relative z-20">
        <Link to="/" className="flex items-center gap-2">
          <span className="font-extrabold text-2xl tracking-tight bg-gradient-to-r from-indigo-500 via-purple-500 to-pink-500 bg-clip-text text-transparent">
            InterviewAce AI
          </span>
        </Link>
        <div className="flex items-center gap-4">
          {user ? (
            <Link
              to="/dashboard"
              className="px-5 py-2.5 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-sm font-semibold text-white transition-all shadow-lg shadow-indigo-600/30 flex items-center gap-2 hover:scale-[1.02]"
            >
              Go to Dashboard <ArrowRight className="w-4 h-4" />
            </Link>
          ) : (
            <>
              <Link to="/login" className="text-sm font-semibold text-slate-400 hover:text-white transition-colors">
                Sign In
              </Link>
              <Link
                to="/signup"
                className="px-5 py-2.5 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-sm font-semibold text-white transition-all shadow-lg shadow-indigo-600/30 hover:scale-[1.02]"
              >
                Get Started
              </Link>
            </>
          )}
        </div>
      </nav>

      {/* Hero Section */}
      <section className="max-w-7xl mx-auto px-6 pt-20 pb-16 text-center relative z-10 flex flex-col items-center">
        <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-indigo-500/10 border border-indigo-500/20 text-indigo-400 text-xs font-bold mb-6">
          <Sparkles className="w-3.5 h-3.5" /> Launching version 2.0 with Voice Mocks
        </div>
        
        <h1 className="text-5xl md:text-7xl font-extrabold tracking-tight max-w-4xl leading-tight font-sans">
          Crush Your Next Technical Interview with{' '}
          <span className="bg-gradient-to-r from-indigo-400 via-purple-400 to-pink-400 bg-clip-text text-transparent">
            InterviewAce AI
          </span>
        </h1>
        
        <p className="mt-6 text-slate-400 text-lg md:text-xl max-w-2xl leading-relaxed">
          Your personal AI interview preparation platform. Practice coding challenges, optimize your resume keywords, and run voice mock interview simulations with live LLM feedback.
        </p>

        <div className="mt-10 flex flex-col sm:flex-row gap-4">
          <Link
            to={user ? "/dashboard" : "/signup"}
            className="px-8 py-4 rounded-xl bg-indigo-600 hover:bg-indigo-700 font-semibold text-white text-base shadow-xl shadow-indigo-600/35 hover:scale-[1.02] active:scale-[0.98] transition-all flex items-center justify-center gap-2"
          >
            Start Preparing Free <ArrowRight className="w-5 h-5" />
          </Link>
          <a
            href="#features"
            className="px-8 py-4 rounded-xl bg-slate-900 border border-slate-800 hover:bg-slate-800 font-semibold text-slate-300 text-base hover:text-white transition-all flex items-center justify-center gap-2"
          >
            Explore Features
          </a>
        </div>
      </section>

      {/* Statistics Section */}
      <section className="border-y border-slate-900 bg-slate-900/20 py-16 relative z-10">
        <div className="max-w-7xl mx-auto px-6 grid grid-cols-2 lg:grid-cols-4 gap-8">
          {stats.map((s, idx) => (
            <div key={idx} className="text-center">
              <div className="text-4xl md:text-5xl font-extrabold text-indigo-400 font-sans">{s.value}</div>
              <div className="mt-2 text-xs md:text-sm font-semibold uppercase tracking-wider text-slate-500">
                {s.label}
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* Core Features Grid */}
      <section id="features" className="max-w-7xl mx-auto px-6 py-24 relative z-10">
        <div className="text-center max-w-2xl mx-auto mb-16">
          <h2 className="text-3xl md:text-4xl font-extrabold tracking-tight font-sans">
            Complete Preparation Ecosystem
          </h2>
          <p className="mt-4 text-slate-500 text-sm md:text-base">
            Everything you need to level up your resume, algorithms, systems design, and confidence before you speak to recruiters.
          </p>
        </div>

        <div className="grid md:grid-cols-2 gap-8">
          {features.map((f, idx) => (
            <div key={idx} className="glass p-8 rounded-3xl text-left hover:border-slate-700/60 transition-all flex gap-5 items-start group">
              <div className="p-3.5 rounded-2xl bg-slate-800/80 border border-slate-700/50">
                {f.icon}
              </div>
              <div>
                <h3 className="text-xl font-bold text-slate-100 mb-2 group-hover:text-indigo-400 transition-colors">
                  {f.title}
                </h3>
                <p className="text-slate-400 text-sm leading-relaxed">{f.desc}</p>
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* Structured Pricing */}
      <section className="bg-slate-900/30 border-y border-slate-900 py-24 relative z-10">
        <div className="max-w-7xl mx-auto px-6">
          <div className="text-center max-w-2xl mx-auto mb-16">
            <h2 className="text-3xl md:text-4xl font-extrabold tracking-tight font-sans">
              Simple, transparent pricing
            </h2>
            <p className="mt-4 text-slate-500 text-sm">
              Start practicing with our free plan. Upgrade to access unlimited voice simulations and full roadmap compiles.
            </p>
          </div>

          <div className="grid md:grid-cols-2 max-w-4xl mx-auto gap-8">
            {/* Free Plan */}
            <div className="glass p-8 rounded-3xl border-slate-800 flex flex-col text-left justify-between">
              <div>
                <h3 className="text-xl font-bold text-slate-100">Free Tier</h3>
                <p className="text-slate-500 text-xs mt-1">Perfect to test your skills</p>
                <div className="mt-6 flex items-baseline gap-1">
                  <span className="text-4xl font-extrabold text-slate-100 font-sans">$0</span>
                  <span className="text-slate-500 text-sm">/forever</span>
                </div>
                
                <ul className="mt-8 space-y-4 text-sm text-slate-300">
                  <li className="flex items-center gap-3">
                    <Check className="w-4 h-4 text-indigo-500" /> 3 AI Mock Sessions / Month
                  </li>
                  <li className="flex items-center gap-3">
                    <Check className="w-4 h-4 text-indigo-500" /> 5 Resume Keyword Analysis
                  </li>
                  <li className="flex items-center gap-3">
                    <Check className="w-4 h-4 text-indigo-500" /> Core DSA Practice Center
                  </li>
                  <li className="flex items-center gap-3 text-slate-500">
                    <XCircle className="w-4 h-4 text-slate-600" /> No Voice Mock Interviews
                  </li>
                </ul>
              </div>
              
              <Link
                to="/signup"
                className="mt-8 w-full py-3.5 rounded-xl border border-slate-700 hover:border-slate-500 hover:bg-slate-800/40 text-center font-bold text-sm text-slate-200 transition-colors"
              >
                Join Free
              </Link>
            </div>

            {/* Pro Plan */}
            <div className="glass p-8 rounded-3xl border-indigo-500/40 shadow-2xl relative flex flex-col text-left justify-between bg-gradient-to-br from-indigo-950/20 via-slate-900/60 to-purple-950/20">
              <div className="absolute top-4 right-4 px-3 py-1.5 rounded-full bg-indigo-500/20 border border-indigo-500/30 text-[10px] font-bold text-indigo-400 uppercase tracking-wider">
                Recommended
              </div>
              
              <div>
                <h3 className="text-xl font-bold text-slate-100">Premium Pro</h3>
                <p className="text-slate-500 text-xs mt-1">Pass complex FAANG loops</p>
                <div className="mt-6 flex items-baseline gap-1">
                  <span className="text-4xl font-extrabold text-indigo-400 font-sans">$19</span>
                  <span className="text-slate-500 text-sm">/month</span>
                </div>
                
                <ul className="mt-8 space-y-4 text-sm text-slate-300">
                  <li className="flex items-center gap-3">
                    <Check className="w-4 h-4 text-indigo-500" /> Unlimited AI Mock Interviews
                  </li>
                  <li className="flex items-center gap-3">
                    <Check className="w-4 h-4 text-indigo-500" /> Unlimited Resume Uploads
                  </li>
                  <li className="flex items-center gap-3">
                    <Check className="w-4 h-4 text-indigo-500" /> Google/Amazon Blueprints Prep
                  </li>
                  <li className="flex items-center gap-3">
                    <Check className="w-4 h-4 text-indigo-500" /> Real-time Speech-to-Text Mocks
                  </li>
                  <li className="flex items-center gap-3">
                    <Check className="w-4 h-4 text-indigo-500" /> Download PDF reports offline
                  </li>
                </ul>
              </div>

              <Link
                to="/signup"
                className="mt-8 w-full py-3.5 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-center font-bold text-sm text-white transition-all shadow-lg shadow-indigo-600/30 hover:scale-[1.02]"
              >
                Go Premium
              </Link>
            </div>
          </div>
        </div>
      </section>

      {/* FAQ Section */}
      <section className="max-w-4xl mx-auto px-6 py-24 relative z-10 text-left">
        <h2 className="text-3xl font-extrabold text-center mb-12 font-sans">Frequently Asked Questions</h2>
        <div className="flex flex-col gap-4">
          {faqs.map((faq, idx) => (
            <div key={idx} className="glass p-5 rounded-2xl border-slate-800">
              <button
                onClick={() => setFaqOpen(faqOpen === idx ? null : idx)}
                className="w-full flex items-center justify-between text-left font-bold text-slate-200 hover:text-white transition-colors"
              >
                <span>{faq.q}</span>
                <span className="text-xl ml-4">{faqOpen === idx ? '-' : '+'}</span>
              </button>
              {faqOpen === idx && (
                <p className="mt-3 text-slate-400 text-sm leading-relaxed border-t border-slate-800/60 pt-3">
                  {faq.a}
                </p>
              )}
            </div>
          ))}
        </div>
      </section>

      {/* Footer */}
      <footer className="border-t border-slate-900 py-12 relative z-10 bg-slate-950">
        <div className="max-w-7xl mx-auto px-6 flex flex-col md:flex-row items-center justify-between gap-6">
          <div className="flex flex-col items-center md:items-start gap-1">
            <span className="font-bold text-xl tracking-tight text-slate-200">InterviewAce AI</span>
            <span className="text-slate-600 text-xs">Your Personal AI Interview Preparation Platform</span>
          </div>
          
          <div className="flex items-center gap-6 text-sm text-slate-500">
            <a href="#features" className="hover:text-slate-300 transition-colors">Features</a>
            <Link to="/login" className="hover:text-slate-300 transition-colors">Sign In</Link>
            <span className="text-[10px] text-slate-700">© 2026 InterviewAce. All rights reserved.</span>
          </div>
        </div>
      </footer>
    </div>
  );
};
export default LandingPage;
