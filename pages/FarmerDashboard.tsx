
import React, { useState, useEffect } from 'react';
import FarmHealthCard from '../components/FarmHealthCard';
import { SensorData, Language, User } from '../types';
import { UI_STRINGS } from '../constants';
import { getQuickTip } from '../services/gemini';

interface FarmerDashboardProps {
  language: Language;
  user: User;
}

const FarmerDashboard: React.FC<FarmerDashboardProps> = ({ language, user }) => {
  const [history, setHistory] = useState<SensorData[]>([]);
  const [quickTip, setQuickTip] = useState<string>('Analyzing field vitals...');
  const strings = UI_STRINGS[language];

  useEffect(() => {
    const fetchTip = async () => {
      const tip = await getQuickTip(language);
      setQuickTip(tip);
    };
    fetchTip();

    const initialData: SensorData[] = Array.from({ length: 15 }, (_, i) => ({
      timestamp: `${i}:00`,
      nitrogen: 40 + Math.random() * 10,
      phosphorus: 20 + Math.random() * 5,
      potassium: 30 + Math.random() * 8,
      ph: 6.5 + (Math.random() - 0.5),
      moisture: 45 + Math.random() * 15,
      temperature: 28 + Math.random() * 5
    }));
    setHistory(initialData);

    const interval = setInterval(() => {
      setHistory(prev => {
        const next = [...prev.slice(1), {
          timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
          nitrogen: 42 + Math.random() * 5,
          phosphorus: 22 + Math.random() * 3,
          potassium: 31 + Math.random() * 4,
          ph: 6.6,
          moisture: 38 + Math.random() * 5,
          temperature: 30 + Math.random() * 2
        }];
        return next;
      });
    }, 10000);

    return () => clearInterval(interval);
  }, [language]);

  if (history.length === 0) return (
    <div className="h-full flex flex-col items-center justify-center p-12">
      <div className="w-12 h-12 border-4 border-emerald-100 border-t-emerald-600 rounded-full animate-spin mb-4"></div>
      <p className="text-slate-400 font-semibold text-sm">Synchronizing field data...</p>
    </div>
  );

  const latest = history[history.length - 1];
  const isActionRequired = latest.moisture < 40;

  return (
    <div className="space-y-8 animate-in fade-in slide-in-from-bottom-4 duration-700 pb-24">
      
      {/* Hero Welcome Area */}
      <section className="relative overflow-hidden bg-gradient-to-br from-slate-900 to-slate-800 rounded-3xl p-10 text-white shadow-xl shadow-slate-200">
        <div className="relative z-10 grid grid-cols-1 lg:grid-cols-2 gap-10 items-center">
          <div className="space-y-6">
            <div className="inline-flex items-center gap-2 px-3 py-1.5 bg-emerald-500/10 text-emerald-400 rounded-lg text-[10px] font-bold uppercase tracking-widest border border-emerald-500/20">
              <span className="w-1.5 h-1.5 bg-emerald-400 rounded-full animate-pulse"></span>
              Real-time Monitoring Active
            </div>
            <h1 className="text-4xl font-extrabold tracking-tight">
              {language === 'hi' ? 'नमस्ते,' : language === 'mr' ? 'नमस्कार,' : 'Welcome back,'} <br/>
              <span className="text-emerald-400">{user.name.split(' ')[0]}</span>
            </h1>
            
            <div className="p-5 bg-white/5 border border-white/10 rounded-2xl flex gap-4 items-start">
               <span className="text-xl">⚡</span>
               <div>
                  <p className="text-[10px] font-bold uppercase tracking-[0.15em] text-emerald-400 mb-1">AI Daily Strategy</p>
                  <p className="text-sm font-medium text-emerald-50/80 italic leading-relaxed">"{quickTip}"</p>
               </div>
            </div>
          </div>

          <div className="grid grid-cols-2 gap-4">
             <div className="bg-white/5 p-6 rounded-2xl border border-white/10 text-center">
                <span className="text-2xl mb-2 block">🌤️</span>
                <p className="text-[10px] font-bold text-slate-400 uppercase tracking-widest mb-1">Humidity</p>
                <p className="text-2xl font-extrabold">12%</p>
             </div>
             <div className="bg-white/5 p-6 rounded-2xl border border-white/10 text-center">
                <span className="text-2xl mb-2 block">🌡️</span>
                <p className="text-[10px] font-bold text-slate-400 uppercase tracking-widest mb-1">Air Temp</p>
                <p className="text-2xl font-extrabold">32°C</p>
             </div>
          </div>
        </div>
        
        <div className="absolute top-0 right-0 w-80 h-80 bg-emerald-500/10 rounded-full blur-[80px] -mr-40 -mt-40"></div>
        <div className="absolute bottom-0 left-0 w-48 h-48 bg-blue-500/10 rounded-full blur-[60px] -ml-20 -mb-20"></div>
      </section>

      {/* Field Health Mesh */}
      <section className="space-y-4">
        <div className="flex items-center justify-between px-2">
           <h3 className="text-xs font-bold text-slate-400 uppercase tracking-widest">Soil Vitals Matrix</h3>
           <div className="flex items-center gap-2">
             <span className="w-1.5 h-1.5 bg-emerald-500 rounded-full animate-ping"></span>
             <span className="text-[10px] font-bold text-slate-400 uppercase">Live Node Uplink</span>
           </div>
        </div>
        <FarmHealthCard data={history} />
      </section>

      {/* Primary Intelligence Grid */}
      <div className="grid grid-cols-1 xl:grid-cols-3 gap-8">
        <div className={`xl:col-span-2 p-8 rounded-3xl border transition-all duration-500 ${
          isActionRequired ? 'bg-rose-50/50 border-rose-100 shadow-md shadow-rose-100/20' : 'bg-white border-slate-100 shadow-sm'
        }`}>
          <div className="flex flex-col md:flex-row gap-10">
            <div className="flex-1 space-y-6">
              <div className="space-y-2">
                <div className={`inline-block px-3 py-1 rounded-lg text-[10px] font-bold uppercase tracking-widest ${
                  isActionRequired ? 'bg-rose-600 text-white' : 'bg-emerald-100 text-emerald-700'
                }`}>
                  {isActionRequired ? 'Critical Irrigation Alert' : 'Hydration Stable'}
                </div>
                <h3 className="text-2xl font-extrabold text-slate-800">Precision Water Management</h3>
              </div>
              <p className="text-slate-500 text-sm leading-relaxed font-medium">
                Analysis of the mesh network indicates specific dry patches in Sectors A-4 and B-2. Immediate irrigation cycle recommended for 12 minutes.
              </p>
              <div className="space-y-3">
                <div className="flex justify-between items-end">
                  <p className="text-[10px] font-bold text-slate-400 uppercase tracking-widest">Global Moisture Avg</p>
                  <p className="text-xl font-extrabold text-slate-800">{latest.moisture.toFixed(0)}%</p>
                </div>
                <div className="w-full bg-slate-100 h-2.5 rounded-full overflow-hidden">
                  <div className={`h-full rounded-full transition-all duration-1000 ${isActionRequired ? 'bg-rose-500 shadow-lg shadow-rose-500/20' : 'bg-emerald-500'}`} style={{ width: `${latest.moisture}%` }}></div>
                </div>
              </div>
            </div>
            <div className="md:w-64 flex flex-col justify-center gap-3">
              <button className={`w-full py-4 rounded-xl font-bold text-xs uppercase tracking-widest transition-all ${isActionRequired ? 'bg-slate-900 text-white shadow-xl hover:bg-slate-800 active:scale-95' : 'bg-slate-100 text-slate-400 cursor-not-allowed'}`}>
                Engage Pumps
              </button>
              <button className="w-full py-4 rounded-xl font-bold text-xs uppercase tracking-widest text-slate-500 border border-slate-100 hover:bg-slate-50 transition-all">
                Manual Override
              </button>
            </div>
          </div>
        </div>

        <div className="bg-slate-900 p-8 rounded-3xl shadow-xl flex flex-col justify-between text-white relative overflow-hidden group">
          <div className="absolute top-0 right-0 w-32 h-32 bg-emerald-500/10 rounded-full blur-3xl -mr-16 -mt-16 group-hover:scale-150 transition-transform duration-1000"></div>
          <div className="relative z-10">
            <h3 className="text-xl font-extrabold mb-4 flex items-center gap-2">
               <span className="text-2xl">✨</span> Yield Projection
            </h3>
            <p className="text-slate-400 font-medium leading-relaxed italic text-sm mb-6">
              "Growing degree days (GDD) tracking for your wheat crops suggests a harvest window opening in 14 days. Potential 12% yield increase vs local averages."
            </p>
          </div>
          <button className="relative z-10 w-full py-4 bg-emerald-600 rounded-xl font-bold text-[10px] uppercase tracking-widest hover:bg-emerald-500 transition-all shadow-lg shadow-emerald-500/20">
            View Analytics Detail
          </button>
        </div>
      </div>

      {/* Utility Grid */}
      <section className="grid grid-cols-2 lg:grid-cols-4 gap-6">
        {[
          { icon: '🩺', label: 'Crop Doctor', desc: 'Scan Leaves', color: 'bg-indigo-50 text-indigo-600 border-indigo-100', tab: 'farm-doctor' },
          { icon: '📡', label: 'IoT Network', desc: 'Manage Probes', color: 'bg-emerald-50 text-emerald-600 border-emerald-100', tab: 'iot-hub' },
          { icon: '💬', label: 'AI Expert', desc: 'Consultation', color: 'bg-blue-50 text-blue-600 border-blue-100', tab: 'expert-chat' },
          { icon: '📈', label: 'Market Hub', desc: 'Live Rates', color: 'bg-amber-50 text-amber-600 border-amber-100', tab: 'market-rates' },
        ].map((act, i) => (
          <button 
            key={i} 
            className={`${act.color} p-8 rounded-3xl flex flex-col items-center justify-center gap-3 transition-all hover:scale-[1.02] hover:shadow-lg shadow-sm border group`}
          >
            <span className="text-2xl group-hover:scale-110 transition-transform duration-300">{act.icon}</span>
            <div className="text-center">
              <span className="block text-[11px] font-bold uppercase tracking-widest">{act.label}</span>
              <span className="block text-[9px] font-medium opacity-60 mt-1 uppercase tracking-tighter">{act.desc}</span>
            </div>
          </button>
        ))}
      </section>
    </div>
  );
};

export default FarmerDashboard;
