
import React from 'react';
import { ResponsiveContainer, AreaChart, Area, CartesianGrid, XAxis, YAxis, Tooltip } from 'recharts';
import { SensorData } from '../types';

interface FarmHealthCardProps {
  data: SensorData[];
}

const FarmHealthCard: React.FC<FarmHealthCardProps> = ({ data }) => {
  if (data.length === 0) return null;
  
  const latest = data[data.length - 1];
  const previous = data.length > 1 ? data[data.length - 2] : null;

  const getStatusColor = (value: number, type: string) => {
    switch (type) {
      case 'moisture':
        return value < 30 ? 'text-rose-600 bg-rose-50/50 border-rose-100' : value < 50 ? 'text-amber-600 bg-amber-50/50 border-amber-100' : 'text-emerald-600 bg-emerald-50/50 border-emerald-100';
      case 'ph':
        return value < 6 || value > 7.5 ? 'text-rose-600 bg-rose-50/50 border-rose-100' : 'text-emerald-600 bg-emerald-50/50 border-emerald-100';
      default:
        return 'text-slate-600 bg-slate-50/50 border-slate-100';
    }
  };

  const getTrend = (key: keyof SensorData) => {
    if (!previous) return null;
    const curr = latest[key] as number;
    const prev = previous[key] as number;
    if (curr > prev) return <span className="text-emerald-500 font-extrabold ml-1">↑</span>;
    if (curr < prev) return <span className="text-rose-500 font-extrabold ml-1">↓</span>;
    return <span className="text-slate-300 font-extrabold ml-1">→</span>;
  };

  const metrics = [
    { label: 'Nitrogen (N)', value: latest.nitrogen.toFixed(0), unit: 'mg/kg', key: 'nitrogen' as const, icon: '🍂' },
    { label: 'Phosphorus (P)', value: latest.phosphorus.toFixed(0), unit: 'mg/kg', key: 'phosphorus' as const, icon: '🌾' },
    { label: 'Potassium (K)', value: latest.potassium.toFixed(0), unit: 'mg/kg', key: 'potassium' as const, icon: '🪴' },
    { label: 'Moisture', value: latest.moisture.toFixed(1), unit: '%', key: 'moisture' as const, icon: '💧' },
    { label: 'Soil pH', value: latest.ph.toFixed(1), unit: '', key: 'ph' as const, icon: '🧪' },
    { label: 'Temp', value: latest.temperature.toFixed(1), unit: '°C', key: 'temperature' as const, icon: '🌡️' },
  ];

  return (
    <div className="space-y-6">
      <div className="grid grid-cols-2 md:grid-cols-3 xl:grid-cols-6 gap-4">
        {metrics.map((m, i) => {
          const statusStyle = getStatusColor(Number(m.value), m.key);
          return (
            <div key={i} className={`p-6 rounded-2xl border transition-all duration-300 hover:shadow-md ${statusStyle}`}>
              <div className="flex justify-between items-start mb-4">
                <div className="w-8 h-8 rounded-xl bg-white/50 flex items-center justify-center text-lg shadow-sm">
                  {m.icon}
                </div>
                <div className="text-[10px] font-bold opacity-60">
                  {getTrend(m.key)}
                </div>
              </div>
              <p className="text-[10px] font-bold uppercase tracking-widest opacity-60 mb-2">{m.label}</p>
              <div className="flex items-baseline gap-1">
                <span className="text-xl font-extrabold tracking-tight">{m.value}</span>
                <span className="text-[9px] font-bold opacity-50">{m.unit}</span>
              </div>
            </div>
          );
        })}
      </div>

      <div className="bg-white p-8 rounded-3xl shadow-sm border border-slate-100">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-6 mb-8">
          <div>
            <h3 className="text-lg font-extrabold text-slate-800 flex items-center gap-2">
              <span className="text-xl">📈</span> Historical Field Analytics
            </h3>
            <p className="text-xs text-slate-400 font-medium mt-1 uppercase tracking-widest">Real-time Soil & Climate Trends</p>
          </div>
          <div className="flex gap-3">
            <div className="flex items-center gap-2 px-3 py-1.5 bg-cyan-50 rounded-lg border border-cyan-100">
              <span className="w-2 h-2 bg-cyan-500 rounded-full"></span>
              <span className="text-[10px] font-bold text-cyan-700 uppercase tracking-tighter">Moisture Index</span>
            </div>
            <div className="flex items-center gap-2 px-3 py-1.5 bg-rose-50 rounded-lg border border-rose-100">
              <span className="w-2 h-2 bg-rose-500 rounded-full"></span>
              <span className="text-[10px] font-bold text-rose-700 uppercase tracking-tighter">Temperature</span>
            </div>
          </div>
        </div>
        
        <div className="h-64">
          <ResponsiveContainer width="100%" height="100%">
            <AreaChart data={data}>
              <defs>
                <linearGradient id="colorMoisture" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="5%" stopColor="#06b6d4" stopOpacity={0.1}/>
                  <stop offset="95%" stopColor="#06b6d4" stopOpacity={0}/>
                </linearGradient>
                <linearGradient id="colorTemp" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="5%" stopColor="#f43f5e" stopOpacity={0.1}/>
                  <stop offset="95%" stopColor="#f43f5e" stopOpacity={0}/>
                </linearGradient>
              </defs>
              <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#f1f5f9" />
              <XAxis dataKey="timestamp" hide />
              <YAxis hide />
              <Tooltip
                contentStyle={{ borderRadius: '16px', border: 'none', boxShadow: '0 15px 25px -5px rgb(0 0 0 / 0.05)', fontSize: '12px', fontWeight: 'bold' }}
              />
              <Area type="monotone" dataKey="moisture" stroke="#06b6d4" strokeWidth={3} fillOpacity={1} fill="url(#colorMoisture)" />
              <Area type="monotone" dataKey="temperature" stroke="#f43f5e" strokeWidth={3} fillOpacity={1} fill="url(#colorTemp)" />
            </AreaChart>
          </ResponsiveContainer>
        </div>
      </div>
    </div>
  );
};

export default FarmHealthCard;
