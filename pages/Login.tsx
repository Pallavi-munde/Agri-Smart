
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
      <div className="w-full max-w-md bg-white rounded-[2.5rem] shadow-2xl shadow-slate-200/50 p-12 border border-slate-100 relative overflow-hidden animate-in fade-in zoom-in-95 duration-700">
        
        <div className="absolute top-0 right-0 w-32 h-32 bg-emerald-500/5 rounded-full blur-3xl -mr-16 -mt-16"></div>

        <div className="text-center mb-12 relative z-10">
          <div className="inline-flex items-center justify-center w-16 h-16 bg-emerald-600 rounded-2xl text-3xl shadow-xl shadow-emerald-200 mb-6 transition-transform hover:rotate-3">🌱</div>
          <h1 className="text-3xl font-extrabold text-slate-900 tracking-tight">AgriSmart</h1>
          <p className="text-slate-400 mt-2 font-medium text-sm">Empowering precision farming through AI.</p>
        </div>

        <form onSubmit={handleSubmit} className="space-y-6 relative z-10">
          <div className="space-y-2">
            <label className="text-[10px] font-bold text-slate-400 uppercase tracking-widest ml-1">Member Email</label>
            <input
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              className="w-full px-6 py-4 rounded-xl bg-slate-50 border border-slate-100 focus:outline-none focus:ring-4 focus:ring-emerald-500/10 focus:bg-white transition-all text-slate-700 font-semibold"
              placeholder="farmer@agri.com"
              required
            />
          </div>
          <div className="space-y-2">
            <label className="text-[10px] font-bold text-slate-400 uppercase tracking-widest ml-1">Secure Password</label>
            <input
              type="password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              className="w-full px-6 py-4 rounded-xl bg-slate-50 border border-slate-100 focus:outline-none focus:ring-4 focus:ring-emerald-500/10 focus:bg-white transition-all text-slate-700 font-semibold"
              placeholder="••••••••"
              required
            />
          </div>

          {error && (
            <div className="bg-rose-50 text-rose-600 p-4 rounded-xl text-xs font-bold border border-rose-100 flex items-center gap-2 animate-shake">
              <span>⚠️</span> {error}
            </div>
          )}

          <button
            type="submit"
            className="w-full py-4 bg-emerald-600 text-white rounded-xl font-bold text-sm uppercase tracking-widest shadow-xl shadow-emerald-100 hover:bg-emerald-700 transition-all hover:-translate-y-1 active:scale-95"
          >
            Access Portal
          </button>
        </form>

        <div className="mt-12 pt-8 border-t border-slate-50 text-center relative z-10">
          <p className="text-slate-400 text-sm font-medium mb-3">Not a member yet?</p>
          <button
            onClick={onNavigateToRegister}
            className="text-emerald-600 font-bold text-xs uppercase tracking-widest hover:text-emerald-700 transition-all flex items-center justify-center gap-2 mx-auto"
          >
            Apply for Membership <span className="text-lg">→</span>
          </button>
        </div>
      </div>
    </div>
  );
};

export default Login;
