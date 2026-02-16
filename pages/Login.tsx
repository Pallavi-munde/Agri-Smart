
import React, { useState } from 'react';

interface LoginProps {
  onLogin: (email: string, pass: string) => { success: boolean, message?: string };
  onNavigateToRegister: () => void;
}

const Login: React.FC<LoginProps> = ({ onLogin, onNavigateToRegister }) => {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const result = onLogin(email, password);
    if (!result.success) {
      setError(result.message || 'Login failed.');
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-slate-50 p-6 selection:bg-emerald-100">
      <div className="w-full max-w-md bg-white rounded-[3rem] shadow-2xl shadow-slate-200/60 p-12 border border-slate-100 relative overflow-hidden animate-in fade-in zoom-in-95 duration-700">
        
        {/* Background Accent */}
        <div className="absolute top-0 right-0 w-32 h-32 bg-emerald-500/5 rounded-full blur-3xl -mr-16 -mt-16"></div>

        <div className="text-center mb-12 relative z-10">
          <div className="inline-flex items-center justify-center w-20 h-20 bg-emerald-600 rounded-3xl text-4xl shadow-xl shadow-emerald-200 mb-6 transform hover:rotate-6 transition-transform cursor-default">🌱</div>
          <h1 className="text-4xl font-black text-slate-900 tracking-tight">Agri Smart</h1>
          <p className="text-slate-400 mt-3 font-medium text-sm">Empowering precision agriculture through AI.</p>
        </div>

        <form onSubmit={handleSubmit} className="space-y-6 relative z-10">
          <div className="space-y-2">
            <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest ml-1">Member Email</label>
            <input
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              className="w-full px-6 py-4 rounded-2xl bg-slate-50 border border-slate-100 focus:outline-none focus:ring-4 focus:ring-emerald-500/10 focus:bg-white transition-all text-slate-700 font-bold"
              placeholder="farmer@agri.com"
              required
            />
          </div>
          <div className="space-y-2">
            <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest ml-1">Secure Password</label>
            <input
              type="password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              className="w-full px-6 py-4 rounded-2xl bg-slate-50 border border-slate-100 focus:outline-none focus:ring-4 focus:ring-emerald-500/10 focus:bg-white transition-all text-slate-700 font-bold"
              placeholder="••••••••"
              required
            />
          </div>

          {error && (
            <div className="bg-rose-50 text-rose-600 p-4 rounded-2xl text-[10px] font-black uppercase tracking-widest border border-rose-100 animate-bounce">
              ⚠️ {error}
            </div>
          )}

          <button
            type="submit"
            className="w-full py-5 bg-emerald-600 text-white rounded-[2rem] font-black text-sm uppercase tracking-widest shadow-xl shadow-emerald-100 hover:bg-emerald-700 transition-all hover:-translate-y-1 active:scale-95"
          >
            Access Portal
          </button>
        </form>

        <div className="mt-12 pt-10 border-t border-slate-50 text-center relative z-10">
          <p className="text-slate-400 text-sm font-medium mb-4">Not a member yet?</p>
          <button
            onClick={onNavigateToRegister}
            className="text-emerald-600 font-black text-xs uppercase tracking-widest hover:text-emerald-700 hover:underline transition-all"
          >
            Apply for Membership →
          </button>
        </div>
      </div>
    </div>
  );
};

export default Login;
