import React, { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import { Mail, Lock, LogIn, Chrome, ArrowRight, ShieldCheck } from 'lucide-react';
import { toast } from '../../components/ui/Toast';

export const Login: React.FC = () => {
  const { login, googleAuth } = useAuth();
  const navigate = useNavigate();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!email || !password) {
      toast.error('Please enter both email and password.');
      return;
    }

    setLoading(true);
    try {
      await login(email, password);
      toast.success('Successfully logged in!');
      navigate('/dashboard');
    } catch (err: any) {
      const msg = err.response?.data?.message || 'Login failed. Invalid credentials.';
      toast.error(msg);
    } finally {
      setLoading(false);
    }
  };

  const handleGoogleMockLogin = async () => {
    setLoading(true);
    try {
      // Social sandbox mock credentials
      await googleAuth(
        'mock-google-token-12345',
        'student@interviewace.ai',
        'Alex Coder',
        'https://images.unsplash.com/photo-1535713875002-d1d0cf377fde?auto=format&fit=crop&w=120&h=120&q=80'
      );
      toast.success('Successfully authenticated via Google Sandbox!');
      navigate('/dashboard');
    } catch (err: any) {
      toast.error('Google Sandbox Login failed.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-slate-950 flex items-center justify-center p-6 relative overflow-hidden font-sans">
      {/* Background spotlights */}
      <div className="absolute top-[-20%] left-[-10%] w-[50%] h-[50%] rounded-full bg-indigo-500/10 glow-spot" />
      <div className="absolute bottom-[-10%] right-[-10%] w-[60%] h-[60%] rounded-full bg-purple-500/10 glow-spot" />

      {/* Main Card */}
      <div className="glass max-w-md w-full p-8 rounded-3xl border-slate-800 shadow-2xl relative z-10">
        
        {/* Header brand logo */}
        <div className="text-center mb-8">
          <Link to="/" className="inline-flex items-center justify-center w-12 h-12 rounded-2xl bg-gradient-to-tr from-indigo-500 to-purple-500 text-white font-extrabold text-xl shadow-lg shadow-indigo-600/20 mb-3">
            IA
          </Link>
          <h2 className="text-2xl font-extrabold tracking-tight text-slate-100">Welcome Back</h2>
          <p className="text-slate-500 text-xs mt-1.5">Enter credentials or connect social sandboxes</p>
        </div>

        {/* Form elements */}
        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label className="block text-xs font-semibold text-slate-400 uppercase tracking-wider mb-2">
              Email Address
            </label>
            <div className="relative">
              <Mail className="absolute left-3.5 top-3.5 w-4 h-4 text-slate-500" />
              <input
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="developer@example.com"
                className="w-full bg-slate-950/60 border border-slate-800 rounded-xl py-3 pl-11 pr-4 text-sm text-slate-200 placeholder-slate-600 focus:outline-none focus:border-indigo-500 focus:ring-1 focus:ring-indigo-500 transition-colors"
                required
              />
            </div>
          </div>

          <div>
            <div className="flex justify-between items-center mb-2">
              <label className="block text-xs font-semibold text-slate-400 uppercase tracking-wider">
                Password
              </label>
              <Link
                to="/forgot-password"
                className="text-xs text-indigo-400 hover:text-indigo-300 font-semibold"
              >
                Forgot Password?
              </Link>
            </div>
            <div className="relative">
              <Lock className="absolute left-3.5 top-3.5 w-4 h-4 text-slate-500" />
              <input
                type="password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="••••••••"
                className="w-full bg-slate-950/60 border border-slate-800 rounded-xl py-3 pl-11 pr-4 text-sm text-slate-200 placeholder-slate-600 focus:outline-none focus:border-indigo-500 focus:ring-1 focus:ring-indigo-500 transition-colors"
                required
              />
            </div>
          </div>

          <button
            type="submit"
            disabled={loading}
            className="w-full bg-indigo-600 hover:bg-indigo-700 text-sm font-semibold text-white py-3.5 rounded-xl transition-all shadow-lg shadow-indigo-600/30 flex items-center justify-center gap-2 disabled:opacity-50"
          >
            {loading ? (
              <div className="w-5 h-5 border-2 border-white/20 border-t-white rounded-full animate-spin" />
            ) : (
              <>
                Sign In <LogIn className="w-4 h-4" />
              </>
            )}
          </button>
        </form>

        {/* Separator lines */}
        <div className="relative my-6 text-center">
          <div className="absolute inset-0 flex items-center">
            <div className="w-full border-t border-slate-800"></div>
          </div>
          <span className="bg-slate-900/60 dark:bg-slate-900/80 px-3.5 text-[10px] font-bold text-slate-500 uppercase tracking-wider relative z-10">
            Social Credentials Sandbox
          </span>
        </div>

        {/* Social logins */}
        <button
          onClick={handleGoogleMockLogin}
          disabled={loading}
          className="w-full bg-slate-900 border border-slate-800 hover:bg-slate-800 text-sm font-semibold text-slate-300 py-3.5 rounded-xl transition-colors flex items-center justify-center gap-2 disabled:opacity-50"
        >
          <Chrome className="w-4 h-4 text-indigo-400" />
          <span>Login via Google Sandbox</span>
        </button>

        {/* Footer prompts */}
        <div className="text-center mt-8 text-xs text-slate-500">
          New to the prepare center?{' '}
          <Link to="/signup" className="text-indigo-400 hover:text-indigo-300 font-semibold inline-flex items-center gap-0.5">
            Create Account <ArrowRight className="w-3 h-3 ml-0.5" />
          </Link>
        </div>

        <div className="mt-6 flex items-center justify-center gap-1.5 text-[10px] text-slate-600 bg-slate-900/40 p-2 rounded-lg">
          <ShieldCheck className="w-3.5 h-3.5 text-indigo-500/60" />
          <span>Default Test Student: student@interviewace.ai / student123</span>
        </div>

      </div>
    </div>
  );
};
export default Login;
