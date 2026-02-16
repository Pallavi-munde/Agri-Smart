
import React, { useState } from 'react';
import { User } from '../types';

interface RegisterProps {
  onRegister: (user: Partial<User>) => void;
  onBackToLogin: () => void;
}

const Register: React.FC<RegisterProps> = ({ onRegister, onBackToLogin }) => {
  const [formData, setFormData] = useState({
    name: '',
    email: '',
    phone: '',
    farmLocation: '',
    password: ''
  });
  const [submitted, setSubmitted] = useState(false);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    onRegister(formData);
    setSubmitted(true);
  };

  if (submitted) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-slate-50 p-6 text-center">
        <div className="w-full max-w-md bg-white rounded-[3rem] shadow-2xl p-12 border border-slate-100 animate-in zoom-in-95 duration-500">
          <div className="w-24 h-24 bg-emerald-100 text-emerald-600 rounded-full flex items-center justify-center text-5xl mx-auto mb-8 shadow-inner">🌱</div>
          <h2 className="text-3xl font-black text-slate-900 mb-4 tracking-tight">Application Received</h2>
          <p className="text-slate-500 mb-10 font-medium leading-relaxed text-sm">
            Thank you for choosing Agri Smart. Your membership request is now in our verification queue. Expect an update via email within 24 hours.
          </p>
          <button
            onClick={onBackToLogin}
            className="w-full py-5 bg-emerald-600 text-white rounded-[2rem] font-black uppercase tracking-widest text-xs shadow-xl shadow-emerald-100 hover:bg-emerald-700 transition-all"
          >
            Back to Login
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen flex items-center justify-center bg-slate-50 p-6 selection:bg-emerald-100">
      <div className="w-full max-w-2xl bg-white rounded-[3rem] shadow-2xl p-12 border border-slate-100 animate-in fade-in slide-in-from-bottom-10 duration-700">
        <button 
          onClick={onBackToLogin} 
          className="mb-10 text-[10px] font-black text-slate-400 hover:text-emerald-600 flex items-center gap-2 uppercase tracking-widest transition-colors"
        >
          ← Return to Login
        </button>
        
        <div className="mb-12">
          <h1 className="text-4xl font-black text-slate-900 tracking-tight">Join the Network</h1>
          <p className="text-slate-400 font-medium mt-2 text-sm">Secure your farm's future with data-driven intelligence.</p>
        </div>

        <form onSubmit={handleSubmit} className="grid grid-cols-1 md:grid-cols-2 gap-8">
          <div className="space-y-2">
            <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest ml-1">Full Name</label>
            <input
              type="text"
              required
              className="w-full px-6 py-4 rounded-2xl bg-slate-50 border border-slate-100 focus:outline-none focus:ring-4 focus:ring-emerald-500/10 focus:bg-white font-bold text-slate-700"
              placeholder="Ramesh Singh"
              value={formData.name}
              onChange={e => setFormData({...formData, name: e.target.value})}
            />
          </div>
          <div className="space-y-2">
            <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest ml-1">Email Address</label>
            <input
              type="email"
              required
              className="w-full px-6 py-4 rounded-2xl bg-slate-50 border border-slate-100 focus:outline-none focus:ring-4 focus:ring-emerald-500/10 focus:bg-white font-bold text-slate-700"
              placeholder="name@example.com"
              value={formData.email}
              onChange={e => setFormData({...formData, email: e.target.value})}
            />
          </div>
          <div className="space-y-2">
            <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest ml-1">Phone Number</label>
            <input
              type="tel"
              required
              className="w-full px-6 py-4 rounded-2xl bg-slate-50 border border-slate-100 focus:outline-none focus:ring-4 focus:ring-emerald-500/10 focus:bg-white font-bold text-slate-700"
              placeholder="+91 00000 00000"
              value={formData.phone}
              onChange={e => setFormData({...formData, phone: e.target.value})}
            />
          </div>
          <div className="space-y-2">
            <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest ml-1">Farm Location</label>
            <input
              type="text"
              required
              className="w-full px-6 py-4 rounded-2xl bg-slate-50 border border-slate-100 focus:outline-none focus:ring-4 focus:ring-emerald-500/10 focus:bg-white font-bold text-slate-700"
              placeholder="Nashik, Maharashtra"
              value={formData.farmLocation}
              onChange={e => setFormData({...formData, farmLocation: e.target.value})}
            />
          </div>
          <div className="col-span-1 md:col-span-2 space-y-2">
            <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest ml-1">Password</label>
            <input
              type="password"
              required
              className="w-full px-6 py-4 rounded-2xl bg-slate-50 border border-slate-100 focus:outline-none focus:ring-4 focus:ring-emerald-500/10 focus:bg-white font-bold text-slate-700"
              placeholder="Min. 8 characters"
              value={formData.password}
              onChange={e => setFormData({...formData, password: e.target.value})}
            />
          </div>
          <button
            type="submit"
            className="col-span-1 md:col-span-2 py-6 bg-emerald-600 text-white rounded-[2rem] font-black text-sm uppercase tracking-widest hover:bg-emerald-700 shadow-2xl shadow-emerald-100 transition-all hover:-translate-y-1 active:scale-95 mt-4"
          >
            Submit Application
          </button>
        </form>
      </div>
    </div>
  );
};

export default Register;
