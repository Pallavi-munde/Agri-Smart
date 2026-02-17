
import React, { useState, useEffect } from 'react';
import { IoTDevice, Language, SensorData } from '../types';
import { UI_STRINGS } from '../constants';
import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from 'recharts';

interface IoTHubProps {
  language: Language;
}

const IoTHub: React.FC<IoTHubProps> = ({ language }) => {
  const strings = UI_STRINGS[language];
  const [devices, setDevices] = useState<IoTDevice[]>([]);
  const [showAdd, setShowAdd] = useState(false);
  const [newId, setNewId] = useState('');
  const [selectedDevice, setSelectedDevice] = useState<string | null>(null);

  // Generate mock history data for charts
  const generateHistory = (): Partial<SensorData>[] => {
    return Array.from({ length: 12 }, (_, i) => ({
      timestamp: `${i * 2}:00`,
      moisture: 35 + Math.random() * 20,
      ph: 6.2 + Math.random() * 1.2,
      temperature: 22 + Math.random() * 8
    }));
  };

  useEffect(() => {
    const savedDevices = localStorage.getItem('agri_iot_devices');
    if (savedDevices) {
      setDevices(JSON.parse(savedDevices));
    } else {
      const mock: IoTDevice[] = [
        {
          id: 'DE-0192',
          name: 'South Field Probe',
          type: 'Soil Probe',
          status: 'Active',
          lastSeen: 'Just now',
          battery: 88,
          data: { moisture: 42.5, ph: 6.8, temperature: 24.1 },
          history: generateHistory()
        },
        {
          id: 'DE-0883',
          name: 'Rice Paddy Node',
          type: 'Soil Probe',
          status: 'Offline',
          lastSeen: '2 hours ago',
          battery: 12,
          data: { moisture: 80.2, ph: 7.1, temperature: 22.5 },
          history: generateHistory()
        }
      ];
      setDevices(mock);
      localStorage.setItem('agri_iot_devices', JSON.stringify(mock));
    }
  }, []);

  const handleAddDevice = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newId) return;
    
    const newDevice: IoTDevice = {
      id: newId,
      name: `Sensor Node ${newId.slice(-4)}`,
      type: 'Soil Probe',
      status: 'Syncing',
      lastSeen: 'Registering...',
      battery: 100,
      data: { moisture: 50, ph: 7.0, temperature: 25 },
      history: generateHistory()
    };
    
    const updated = [newDevice, ...devices];
    setDevices(updated);
    localStorage.setItem('agri_iot_devices', JSON.stringify(updated));
    setNewId('');
    setShowAdd(false);

    // Simulate syncing to Active state
    setTimeout(() => {
      setDevices(prev => {
        const next = prev.map(d => d.id === newId ? { ...d, status: 'Active' as const, lastSeen: 'Just now' } : d);
        localStorage.setItem('agri_iot_devices', JSON.stringify(next));
        return next;
      });
    }, 3000);
  };

  return (
    <div className="space-y-10 animate-in fade-in duration-700 max-w-7xl mx-auto pb-32">
      <header className="flex flex-col md:flex-row md:items-end justify-between gap-8 px-2">
        <div className="space-y-2">
          <div className="inline-flex items-center gap-2 px-4 py-1.5 bg-emerald-100 text-emerald-700 rounded-full text-[10px] font-black uppercase tracking-widest border border-emerald-200">
            <span className="w-2 h-2 bg-emerald-500 rounded-full animate-ping"></span>
            Cloud Gateway: Operational
          </div>
          <h1 className="text-5xl font-black text-slate-900 tracking-tight">{strings.iotHub}</h1>
          <p className="text-slate-400 font-bold uppercase tracking-[0.2em] text-[10px]">Mesh Network: {devices.length} Units Active</p>
        </div>
        <button 
          onClick={() => setShowAdd(true)}
          className="bg-slate-900 text-white px-10 py-5 rounded-[2.5rem] font-black text-sm uppercase tracking-widest shadow-2xl shadow-slate-200 hover:bg-slate-800 transition-all hover:-translate-y-1 active:scale-95 flex items-center gap-4 group"
        >
          <span className="text-2xl group-hover:rotate-180 transition-transform duration-500">📡</span> Connect New Device
        </button>
      </header>

      {showAdd && (
        <div className="fixed inset-0 bg-slate-900/60 backdrop-blur-md z-[110] flex items-center justify-center p-6 animate-in fade-in duration-300">
          <div className="bg-white w-full max-w-xl rounded-[3.5rem] shadow-2xl p-12 relative animate-in zoom-in-95 duration-500">
            <button 
              onClick={() => setShowAdd(false)}
              className="absolute top-10 right-10 text-slate-400 hover:text-slate-600 font-black text-xl w-10 h-10 flex items-center justify-center rounded-full hover:bg-slate-50"
            >
              ✕
            </button>
            <h2 className="text-3xl font-black text-slate-900 mb-2 tracking-tight">Provision Hardware</h2>
            <p className="text-slate-400 text-sm font-medium mb-8">Locate the QR code on your probe and enter the Unique Identity.</p>
            <form onSubmit={handleAddDevice} className="space-y-8">
              <div className="space-y-2">
                <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest ml-1">Device UUID</label>
                <div className="relative">
                   <input 
                    required
                    type="text" 
                    value={newId}
                    onChange={e => setNewId(e.target.value)}
                    placeholder="e.g. AG-HUB-XXXX"
                    className="w-full px-8 py-5 rounded-2xl bg-slate-50 border border-slate-100 focus:outline-none focus:ring-4 focus:ring-emerald-500/10 font-bold text-slate-700 text-lg uppercase"
                  />
                  <div className="absolute right-4 top-1/2 -translate-y-1/2 text-2xl cursor-pointer hover:scale-110 transition-transform">📸</div>
                </div>
              </div>
              <button 
                type="submit"
                className="w-full py-6 bg-emerald-600 text-white rounded-[2.5rem] font-black text-sm uppercase tracking-widest shadow-2xl shadow-emerald-100 hover:bg-emerald-700 transition-all"
              >
                Authenticate & Sync Node
              </button>
            </form>
          </div>
        </div>
      )}

      <div className="grid grid-cols-1 xl:grid-cols-2 gap-10">
        {devices.map((device) => (
          <div key={device.id} className={`bg-white rounded-[3.5rem] shadow-sm border border-slate-100 p-10 hover:shadow-2xl transition-all group relative overflow-hidden flex flex-col ${selectedDevice === device.id ? 'ring-4 ring-emerald-500/10' : ''}`}>
            
            <div className="flex flex-col md:flex-row gap-10 relative z-10 mb-8">
              <div className="flex-1 space-y-6">
                <div className="flex items-center justify-between">
                  <div className="space-y-1">
                    <h3 className="text-2xl font-black text-slate-900 tracking-tight">{device.name}</h3>
                    <p className="text-[10px] text-slate-400 font-black uppercase tracking-widest">Model: {device.type} | ID: {device.id}</p>
                  </div>
                  <span className={`px-4 py-1.5 rounded-full text-[10px] font-black uppercase tracking-widest ${
                    device.status === 'Active' ? 'bg-emerald-100 text-emerald-700' : 
                    device.status === 'Offline' ? 'bg-rose-100 text-rose-700' : 'bg-amber-100 text-amber-700'
                  }`}>
                    {device.status}
                  </span>
                </div>

                <div className="grid grid-cols-3 gap-4">
                  {[
                    { label: 'Moisture', val: device.data.moisture, unit: '%', icon: '💧' },
                    { label: 'Soil pH', val: device.data.ph, unit: 'pH', icon: '🧪' },
                    { label: 'Temp', val: device.data.temperature, unit: '°C', icon: '🌡️' }
                  ].map((stat, i) => (
                    <div key={i} className="bg-slate-50/80 border border-slate-100 p-5 rounded-3xl text-center shadow-sm">
                      <span className="text-xl mb-1 block">{stat.icon}</span>
                      <p className="text-lg font-black text-slate-900">{stat.val?.toFixed(1)}{stat.unit}</p>
                      <p className="text-[8px] font-bold text-slate-400 uppercase tracking-tighter">{stat.label}</p>
                    </div>
                  ))}
                </div>
              </div>

              <div className="md:w-32 flex flex-col justify-between items-center bg-slate-50 p-6 rounded-[2.5rem] border border-slate-100 shadow-inner">
                 <div className="text-3xl text-slate-300">📡</div>
                 <div className="text-center">
                    <p className="text-[8px] font-black text-slate-400 uppercase mb-1">Battery</p>
                    <div className={`text-xs font-black ${device.battery < 20 ? 'text-rose-500 animate-pulse' : 'text-slate-700'}`}>{device.battery}%</div>
                 </div>
                 <button 
                    onClick={() => setSelectedDevice(selectedDevice === device.id ? null : device.id)}
                    className="text-[10px] font-black text-emerald-600 uppercase tracking-widest hover:underline"
                  >
                    {selectedDevice === device.id ? 'Hide Trends' : 'View Trends'}
                  </button>
              </div>
            </div>

            {/* Expanded Chart View */}
            {selectedDevice === device.id && (
              <div className="mt-4 pt-10 border-t border-slate-50 h-64 animate-in slide-in-from-top-4 duration-500">
                <div className="flex justify-between items-center mb-6 px-4">
                   <h4 className="text-[10px] font-black text-slate-400 uppercase tracking-widest">Sensor History (24h)</h4>
                   <div className="flex gap-4">
                      <div className="flex items-center gap-2">
                        <span className="w-2 h-2 bg-emerald-500 rounded-full"></span>
                        <span className="text-[8px] font-black text-slate-400">Moisture</span>
                      </div>
                      <div className="flex items-center gap-2">
                        <span className="w-2 h-2 bg-indigo-500 rounded-full"></span>
                        <span className="text-[8px] font-black text-slate-400">pH Level</span>
                      </div>
                   </div>
                </div>
                <ResponsiveContainer width="100%" height="100%">
                  <LineChart data={device.history}>
                    <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#f1f5f9" />
                    <XAxis dataKey="timestamp" hide />
                    <YAxis hide />
                    <Tooltip contentStyle={{ borderRadius: '20px', border: 'none', boxShadow: '0 20px 25px -5px rgba(0,0,0,0.1)', fontSize: '10px', fontWeight: 'bold' }} />
                    <Line type="monotone" dataKey="moisture" stroke="#10b981" strokeWidth={3} dot={{ r: 4 }} activeDot={{ r: 6 }} />
                    <Line type="monotone" dataKey="ph" stroke="#6366f1" strokeWidth={3} dot={{ r: 4 }} activeDot={{ r: 6 }} />
                  </LineChart>
                </ResponsiveContainer>
              </div>
            )}
          </div>
        ))}

        <div className="bg-emerald-950 rounded-[3.5rem] p-12 text-white shadow-2xl xl:col-span-2 relative overflow-hidden group">
          <div className="absolute top-0 right-0 w-96 h-96 bg-emerald-500/10 rounded-full blur-[100px] -mr-32 -mt-32"></div>
          <div className="flex flex-col md:flex-row justify-between items-center gap-12 relative z-10">
            <div className="space-y-6">
              <div className="inline-flex items-center gap-3 px-4 py-2 bg-emerald-500/20 rounded-full border border-emerald-500/30">
                <span className="text-xl">🤖</span>
                <p className="text-[10px] font-black uppercase tracking-widest text-emerald-300">AgriSmart Prediction Engine</p>
              </div>
              <h3 className="text-4xl font-black tracking-tight leading-tight">Irrigation Forecast: <br/> Optimal for Next 48h</h3>
              <p className="text-emerald-100/60 font-medium leading-relaxed max-w-xl italic text-lg">
                "Based on moisture trends from your mesh network and local weather data, no active irrigation is required. Soil moisture will remain above the 40% threshold until Friday morning."
              </p>
            </div>
            <div className="w-full md:w-auto flex flex-col gap-4">
               <button className="bg-emerald-500 text-white px-10 py-6 rounded-[2rem] font-black uppercase text-xs tracking-widest hover:bg-emerald-400 transition-all shadow-xl shadow-emerald-500/20 active:scale-95">Recalibrate Sensors</button>
               <button className="bg-white/5 border border-white/10 px-10 py-5 rounded-[2rem] font-black uppercase text-xs tracking-widest hover:bg-white/10 transition-all">Audit Network Health</button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default IoTHub;
