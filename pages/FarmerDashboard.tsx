
import React, { useState, useEffect } from 'react';
import FarmHealthCard from '../components/FarmHealthCard';
import { SensorData, Language, User } from '../types';
import { UI_STRINGS } from '../constants';

interface FarmerDashboardProps {
  language: Language;
  user: User;
}

const FarmerDashboard: React.FC<FarmerDashboardProps> = ({ language, user }) => {
  const [history, setHistory] = useState<SensorData[]>([]);
  const strings = UI_STRINGS[language];

  useEffect(() => {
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
          moisture: 38 + Math.random() * 5, // Simulating a slight dip
          temperature: 30 + Math.random() * 2
        }];
        return next;
      });
    }, 10000);

    return () => clearInterval(interval);
  }, []);

  if (history.length === 0) return (
    <div className="min-h-[60vh] flex flex-col items-center justify-center gap-6">
      <div className="relative">
        <div className="w-20 h-20 border-8 border-emerald-100 border-t-emerald-600 rounded-full animate-spin"></div>
        <div className="absolute inset-0 flex items-center justify-center text-2xl">🌱</div>
      </div>
      <p className="text-slate-400 font-black uppercase tracking-[0.2em] text-[10px] animate-pulse">Syncing Field Intelligence...</p>
    </div>
  );

  const latest = history[history.length - 1];
  const isActionRequired = latest.moisture < 40;

  return (
    <div className="space-y-10 pb-32 animate-in fade-in slide-in-from-bottom-6 duration-1000">
      
      {/* 1. Command Center Hero */}
      <section className="relative overflow-hidden bg-slate-900 rounded-[3.5rem] p-10 text-white shadow-2xl shadow-slate-200">
        <div className="relative z-10 flex flex-col md:flex-row justify-between items-start md:items-center gap-8">
          <div className="space-y-2">
            <div className="inline-flex items-center gap-2 px-3 py-1 bg-emerald-500/20 text-emerald-400 rounded-full text-[10px] font-black uppercase tracking-widest border border-emerald-500/20">
              <span className="w-2 h-2 bg-emerald-400 rounded-full animate-pulse"></span>
              Field Status: Optimal
            </div>
            <h1 className="text-4xl md:text-5xl font-black tracking-tight leading-tight">
              {language === 'hi' ? 'नमस्ते,' : language === 'mr' ? 'नमस्कार,' : 'Hello,'} <br/>
              <span className="text-emerald-400">{user.name.split(' ')[0]}</span>
            </h1>
          </div>

          <div className="flex items-center gap-6 bg-white/5 backdrop-blur-xl p-6 rounded-[2.5rem] border border-white/10">
            <div className="text-center">
              <p className="text-[10px] font-black uppercase opacity-50 mb-1">Humidity</p>
              <div className="text-2xl font-black">12%</div>
            </div>
            <div className="w-px h-10 bg-white/10"></div>
            <div className="flex items-center gap-4">
              <div className="text-5xl">☀️</div>
              <div>
                <p className="text-[10px] font-black uppercase opacity-50">Weather</p>
                <p className="text-2xl font-black">32°C</p>
              </div>
            </div>
          </div>
        </div>
        
        {/* Abstract Background Elements */}
        <div className="absolute top-0 right-0 w-64 h-64 bg-emerald-500/10 rounded-full blur-3xl -mr-20 -mt-20"></div>
        <div className="absolute bottom-0 left-0 w-48 h-48 bg-blue-500/10 rounded-full blur-3xl -ml-20 -mb-20"></div>
      </section>

      {/* 2. Primary Field Vitals - Moved up for priority */}
      <section className="space-y-4">
        <div className="flex items-center justify-between px-2">
           <h3 className="text-xs font-black text-slate-400 uppercase tracking-[0.2em]">Real-Time Vitals</h3>
           <div className="flex items-center gap-2">
             <span className="w-2 h-2 bg-emerald-500 rounded-full animate-ping"></span>
             <span className="text-[10px] font-bold text-slate-400 uppercase">Live Sensor Mesh</span>
           </div>
        </div>
        <FarmHealthCard data={history} />
      </section>

      {/* 3. Action Deck */}
      <section className="grid grid-cols-2 lg:grid-cols-4 gap-6">
        {[
          { icon: '🔍', label: 'Crop Doctor', color: 'bg-indigo-50 text-indigo-600', tab: 'crop-doctor' },
          { icon: '📢', label: 'Campaigns', color: 'bg-amber-50 text-amber-600', tab: 'campaigns' },
          { icon: '📈', label: 'Insights', color: 'bg-emerald-50 text-emerald-600', tab: 'dashboard' },
          { icon: '⚙️', label: 'Settings', color: 'bg-slate-50 text-slate-600', tab: 'dashboard' },
        ].map((act, i) => (
          <button 
            key={i} 
            className={`${act.color} p-8 rounded-[3rem] flex flex-col items-center justify-center gap-4 transition-all hover:scale-[1.05] hover:shadow-xl active:scale-95 border-2 border-transparent hover:border-current group`}
          >
            <span className="text-4xl group-hover:rotate-12 transition-transform">{act.icon}</span>
            <span className="text-[10px] font-black uppercase tracking-widest">{act.label}</span>
          </button>
        ))}
      </section>

      {/* 4. Intelligence Hub & Alerts */}
      <section className="grid grid-cols-1 xl:grid-cols-3 gap-8">
        
        {/* Critical Alert Card */}
        <div className={`xl:col-span-2 p-10 rounded-[3.5rem] border-2 transition-all shadow-sm ${
          isActionRequired 
            ? 'bg-rose-50 border-rose-100 shadow-rose-100' 
            : 'bg-white border-slate-100'
        }`}>
          <div className="flex flex-col md:flex-row gap-10">
            <div className="flex-1 space-y-6">
              <div className="space-y-2">
                <span className={`px-4 py-1 rounded-full text-[10px] font-black uppercase tracking-widest ${
                  isActionRequired ? 'bg-rose-600 text-white' : 'bg-emerald-100 text-emerald-700'
                }`}>
                  {isActionRequired ? 'Action Required' : 'System Optimized'}
                </span>
                <h3 className="text-3xl font-black text-slate-900 tracking-tight">Irrigation Intelligence</h3>
              </div>
              
              <div className="space-y-4">
                <div className="flex justify-between items-end">
                  <p className="text-sm font-bold text-slate-500 uppercase">Soil Saturation</p>
                  <p className="text-2xl font-black text-slate-900">{latest.moisture.toFixed(0)}%</p>
                </div>
                <div className="w-full bg-slate-200/50 h-4 rounded-full overflow-hidden p-1">
                  <div 
                    className={`h-full rounded-full transition-all duration-1000 ${
                      isActionRequired ? 'bg-rose-500 shadow-[0_0_12px_rgba(244,63,94,0.4)]' : 'bg-blue-500'
                    }`} 
                    style={{ width: `${latest.moisture}%` }}
                  ></div>
                </div>
              </div>

              <p className="text-slate-500 text-sm font-medium leading-relaxed">
                {isActionRequired 
                  ? "Moisture levels have dropped below the safety threshold. Critical root stress detected in South Quadrant." 
                  : "Field moisture is consistent with seasonal targets. No irrigation needed for the next 12 hours."}
              </p>
            </div>

            <div className="md:w-64 flex flex-col justify-center gap-4">
              <button className={`w-full py-6 rounded-[2rem] font-black text-xs uppercase tracking-widest transition-all ${
                isActionRequired 
                  ? 'bg-slate-900 text-white shadow-xl shadow-slate-200 hover:bg-slate-800' 
                  : 'bg-slate-100 text-slate-400 cursor-not-allowed'
              }`}>
                Override Pumps
              </button>
              <button className="w-full py-4 rounded-[1.5rem] font-bold text-[10px] text-slate-400 uppercase hover:bg-slate-50 transition-colors">
                View Schedule
              </button>
            </div>
          </div>
        </div>

        {/* Task Checklist */}
        <div className="bg-white p-10 rounded-[3.5rem] border border-slate-100 shadow-sm flex flex-col">
          <div className="flex items-center justify-between mb-8">
            <h3 className="text-xl font-black text-slate-900 tracking-tight">Focus Tasks</h3>
            <span className="w-8 h-8 bg-slate-50 rounded-xl flex items-center justify-center text-xs">📅</span>
          </div>
          <div className="space-y-4 flex-1">
             {[
               { task: 'Apply Bio-N (Batch A)', tag: 'Urgent', color: 'bg-rose-50 text-rose-600' },
               { task: 'Clean Node Sensors', tag: 'Routine', color: 'bg-slate-50 text-slate-500' },
               { task: 'Fence Repair: Zone 4', tag: 'Maintenance', color: 'bg-slate-50 text-slate-500' },
             ].map((t, idx) => (
               <div key={idx} className="flex items-center justify-between p-5 bg-slate-50/50 border border-slate-100 rounded-3xl hover:border-emerald-200 transition-all group cursor-pointer">
                 <div className="flex flex-col gap-1">
                    <span className="text-[10px] font-black uppercase opacity-40">{t.tag}</span>
                    <span className="text-xs font-black text-slate-800">{t.task}</span>
                 </div>
                 <div className={`w-8 h-8 rounded-lg flex items-center justify-center text-sm ${t.color}`}>
                   {t.tag === 'Urgent' ? '🔥' : '📍'}
                 </div>
               </div>
             ))}
          </div>
          <button className="mt-8 text-[10px] font-black text-emerald-600 uppercase tracking-widest text-center hover:opacity-70 transition-opacity">
            Manage All Tasks →
          </button>
        </div>
      </section>

    </div>
  );
};

export default FarmerDashboard;
