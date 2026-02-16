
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
        return value < 30 ? 'text-rose-600 bg-rose-50 border-rose-100' : value < 50 ? 'text-amber-600 bg-amber-50 border-amber-100' : 'text-emerald-600 bg-emerald-50 border-emerald-100';
      case 'ph':
        return value < 6 || value > 7.5 ? 'text-rose-600 bg-rose-50 border-rose-100' : 'text-emerald-600 bg-emerald-50 border-emerald-100';
      default:
        return 'text-slate-600 bg-slate-50 border-slate-100';
    }
  };

  const getTrend = (key: keyof SensorData) => {
    if (!previous) return null;
    const curr = latest[key] as number;
    const prev = previous[key] as number;
    if (curr > prev) return <span className="text-emerald-500 font-bold ml-1">↑</span>;
    if (curr < prev) return <span className="text-rose-500 font-bold ml-1">↓</span>;
    return <span className="text-slate-300 font-bold ml-1">→</span>;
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
      <div className="grid grid-cols-2 lg:grid-cols-3 xl:grid-cols-6 gap-4">
        {metrics.map((m, i) => {
          const statusStyle = getStatusColor(Number(m.value), m.key);
          return (
            <div key={i} className={`p-5 rounded-[2rem] border-2 transition-all hover:scale-[1.02] ${statusStyle} shadow-sm`}>
              <div className="flex justify-between items-start mb-2">
                <span className="text-2xl">{m.icon}</span>
                <span className="text-[10px] font-black uppercase tracking-tighter opacity-60">
                  {getTrend(m.key)}
                </span>
              </div>
              <p className="text-[10px] font-bold uppercase tracking-widest opacity-70 mb-1">{m.label}</p>
              <div className="flex items-baseline gap-1">
                <span className="text-2xl font-black">{m.value}</span>
                <span className="text-[10px] font-bold opacity-60">{m.unit}</span>
              </div>
            </div>
          );
        })}
      </div>

      <div className="bg-white p-8 rounded-[3rem] shadow-sm border border-slate-100">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 mb-8">
          <div>
            <h3 className="text-xl font-black text-slate-800 flex items-center gap-2">
              <span>📈</span> 24h Field Trends
            </h3>
            <p className="text-sm text-slate-400 font-medium">Monitoring Moisture & Temperature stability</p>
          </div>
          <div className="flex gap-2">
            <div className="flex items-center gap-2 px-3 py-1 bg-cyan-50 rounded-full border border-cyan-100">
              <span className="w-2 h-2 bg-cyan-500 rounded-full"></span>
              <span className="text-[10px] font-black text-cyan-700 uppercase">Moisture</span>
            </div>
            <div className="flex items-center gap-2 px-3 py-1 bg-rose-50 rounded-full border border-rose-100">
              <span className="w-2 h-2 bg-rose-500 rounded-full"></span>
              <span className="text-[10px] font-black text-rose-700 uppercase">Temp</span>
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
                contentStyle={{ borderRadius: '16px', border: 'none', boxShadow: '0 20px 25px -5px rgb(0 0 0 / 0.1)' }}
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
