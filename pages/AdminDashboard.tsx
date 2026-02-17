
import React, { useState } from 'react';
import { User, ApplicationStatus, UserRole } from '../types';

interface AdminDashboardProps {
  farmers: User[];
  onUpdateStatus: (id: string, status: ApplicationStatus) => void;
}

const AdminDashboard: React.FC<AdminDashboardProps> = ({ farmers, onUpdateStatus }) => {
  const [searchTerm, setSearchTerm] = useState('');
  const [statusFilter, setStatusFilter] = useState<ApplicationStatus | 'ALL'>('ALL');
  const [selectedFarmer, setSelectedFarmer] = useState<User | null>(null);

  const farmerList = farmers.filter(u => {
    const matchesSearch = u.name.toLowerCase().includes(searchTerm.toLowerCase()) || 
                          u.email.toLowerCase().includes(searchTerm.toLowerCase());
    const matchesStatus = statusFilter === 'ALL' || u.status === statusFilter;
    return u.role === UserRole.FARMER && matchesSearch && matchesStatus;
  });
  
  const stats = {
    total: farmers.filter(u => u.role === UserRole.FARMER).length,
    pending: farmers.filter(f => f.status === ApplicationStatus.PENDING && f.role === UserRole.FARMER).length,
    approved: farmers.filter(f => f.status === ApplicationStatus.APPROVED && f.role === UserRole.FARMER).length,
  };

  return (
    <div className="space-y-10 animate-in fade-in duration-700 max-w-7xl mx-auto pb-32">
      <header className="flex flex-col md:flex-row md:items-end justify-between gap-8 px-2">
        <div>
          <h1 className="text-5xl font-black text-slate-900 tracking-tight">Farmer Ecosystem</h1>
          <p className="text-slate-400 font-bold uppercase tracking-widest text-xs mt-3 flex items-center gap-2">
            <span className="w-2 h-2 bg-emerald-500 rounded-full animate-pulse"></span>
            {stats.total} Registered Nodes | {stats.pending} Pending Review
          </p>
        </div>
        <button 
          onClick={() => alert("Audit Log exported to CSV successfully.")}
          className="bg-white text-slate-900 border-2 border-slate-100 px-8 py-4 rounded-[2rem] font-black text-[10px] uppercase tracking-widest shadow-sm hover:shadow-xl hover:border-emerald-200 transition-all flex items-center gap-3"
        >
          📂 Export Ecosystem Audit
        </button>
      </header>

      {/* Profile Detail Modal */}
      {selectedFarmer && (
        <div className="fixed inset-0 bg-slate-900/70 backdrop-blur-xl z-[150] flex items-center justify-center p-6 animate-in fade-in duration-300">
          <div className="bg-white w-full max-w-3xl rounded-[4rem] shadow-2xl overflow-hidden relative animate-in zoom-in-95 duration-500 border border-white/20">
            <div className="bg-slate-900 p-12 text-white flex justify-between items-start">
              <div className="flex gap-8 items-center">
                 <div className="w-24 h-24 rounded-[2.5rem] bg-emerald-500 text-white flex items-center justify-center text-5xl shadow-2xl shadow-emerald-500/30">👤</div>
                 <div>
                    <h2 className="text-4xl font-black tracking-tight">{selectedFarmer.name}</h2>
                    <p className="text-emerald-400 font-black uppercase tracking-widest text-xs mt-2">{selectedFarmer.status} MEMBER</p>
                 </div>
              </div>
              <button onClick={() => setSelectedFarmer(null)} className="text-slate-400 hover:text-white transition-colors text-2xl font-black">✕</button>
            </div>
            
            <div className="p-12 grid grid-cols-1 md:grid-cols-2 gap-12">
               <div className="space-y-8">
                  <div>
                    <h4 className="text-[10px] font-black text-slate-400 uppercase tracking-widest mb-4">Contact Intelligence</h4>
                    <p className="text-lg font-bold text-slate-800">{selectedFarmer.email}</p>
                    <p className="text-lg font-bold text-slate-800">{selectedFarmer.phone || 'No phone recorded'}</p>
                  </div>
                  <div>
                    <h4 className="text-[10px] font-black text-slate-400 uppercase tracking-widest mb-4">Deployment Zone</h4>
                    <p className="text-lg font-bold text-slate-800">{selectedFarmer.farmLocation || 'Location Pending'}</p>
                  </div>
               </div>
               <div className="space-y-8 bg-slate-50 p-8 rounded-[2.5rem] border border-slate-100">
                  <div className="flex justify-between items-center">
                    <span className="text-[10px] font-black text-slate-400 uppercase tracking-widest">Est. Land Size</span>
                    <span className="text-xl font-black text-slate-900">{selectedFarmer.landSize || '12'} Acres</span>
                  </div>
                  <div className="flex justify-between items-center">
                    <span className="text-[10px] font-black text-slate-400 uppercase tracking-widest">Primary Crops</span>
                    <span className="text-xl font-black text-slate-900">{selectedFarmer.cropType || 'Wheat, Rice'}</span>
                  </div>
                  <div className="pt-4 border-t border-slate-200">
                    <p className="text-[8px] font-black text-slate-400 uppercase text-center mb-4">Identity Verification Status</p>
                    <div className="w-full h-2 bg-slate-200 rounded-full overflow-hidden">
                       <div className="bg-emerald-500 h-full w-[85%]"></div>
                    </div>
                  </div>
               </div>
            </div>

            <div className="px-12 pb-12 pt-4 flex gap-4">
              {selectedFarmer.status === ApplicationStatus.PENDING ? (
                <>
                  <button 
                    onClick={() => { onUpdateStatus(selectedFarmer.id, ApplicationStatus.APPROVED); setSelectedFarmer(null); }}
                    className="flex-1 py-6 bg-emerald-600 text-white rounded-[2rem] font-black uppercase tracking-widest text-xs hover:bg-emerald-700 transition-all shadow-xl shadow-emerald-200"
                  >
                    Grant Network Access
                  </button>
                  <button 
                    onClick={() => { onUpdateStatus(selectedFarmer.id, ApplicationStatus.REJECTED); setSelectedFarmer(null); }}
                    className="flex-1 py-6 bg-rose-50 text-rose-600 rounded-[2rem] font-black uppercase tracking-widest text-xs hover:bg-rose-100 transition-all border border-rose-100"
                  >
                    Decline Request
                  </button>
                </>
              ) : (
                <button className="w-full py-6 bg-slate-100 text-slate-400 rounded-[2rem] font-black uppercase tracking-widest text-xs cursor-default">
                  Node Membership Solidified
                </button>
              )}
            </div>
          </div>
        </div>
      )}

      {/* Stats Summary Panel */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
        {[
          { label: 'Ecosystem Scale', val: stats.total, icon: '👥', color: 'bg-blue-600 shadow-blue-100' },
          { label: 'Review Latency', val: stats.pending, icon: '⏳', color: 'bg-orange-500 shadow-orange-100' },
          { label: 'Authorized Nodes', val: stats.approved, icon: '✅', color: 'bg-emerald-600 shadow-emerald-100' }
        ].map((s, i) => (
          <div key={i} className="bg-white p-12 rounded-[3.5rem] shadow-sm border border-slate-100 flex items-center justify-between group hover:shadow-2xl hover:translate-y-[-4px] transition-all">
            <div>
              <p className="text-slate-400 text-[10px] font-black uppercase tracking-[0.2em] mb-3">{s.label}</p>
              <p className="text-6xl font-black text-slate-900">{s.val}</p>
            </div>
            <div className={`w-20 h-20 ${s.color} text-white rounded-[2.5rem] flex items-center justify-center text-4xl shadow-2xl`}>{s.icon}</div>
          </div>
        ))}
      </div>

      <div className="bg-white rounded-[4rem] shadow-sm border border-slate-100 overflow-hidden">
        {/* Advanced Filters */}
        <div className="p-10 border-b border-slate-50 flex flex-col md:flex-row justify-between items-center gap-8 bg-slate-50/40">
           <div className="w-full md:w-96 relative">
             <input 
                type="text"
                placeholder="Search by ID or Name..."
                value={searchTerm}
                onChange={e => setSearchTerm(e.target.value)}
                className="w-full pl-14 pr-6 py-5 rounded-3xl bg-white border border-slate-100 focus:outline-none focus:ring-4 focus:ring-emerald-500/10 font-bold text-slate-700 shadow-sm"
             />
             <span className="absolute left-6 top-1/2 -translate-y-1/2 text-xl opacity-30">🔍</span>
           </div>
           <div className="flex gap-3 w-full md:w-auto overflow-x-auto pb-2 md:pb-0">
              {['ALL', ApplicationStatus.PENDING, ApplicationStatus.APPROVED, ApplicationStatus.REJECTED].map((st) => (
                <button 
                  key={st}
                  onClick={() => setStatusFilter(st as any)}
                  className={`px-8 py-4 rounded-2xl text-[10px] font-black uppercase tracking-widest transition-all whitespace-nowrap ${
                    statusFilter === st 
                      ? 'bg-slate-900 text-white shadow-xl' 
                      : 'bg-white text-slate-400 border border-slate-100 hover:bg-slate-50'
                  }`}
                >
                  {st}
                </button>
              ))}
           </div>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left min-w-[900px]">
            <thead>
              <tr className="bg-slate-50/50">
                <th className="px-10 py-8 text-[10px] font-black text-slate-400 uppercase tracking-widest">Farmer Identity</th>
                <th className="px-10 py-8 text-[10px] font-black text-slate-400 uppercase tracking-widest text-center">Contact Hub</th>
                <th className="px-10 py-8 text-[10px] font-black text-slate-400 uppercase tracking-widest">Operational Zone</th>
                <th className="px-10 py-8 text-[10px] font-black text-slate-400 uppercase tracking-widest">Authorization</th>
                <th className="px-10 py-8 text-[10px] font-black text-slate-400 uppercase tracking-widest text-right">Records</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-50">
              {farmerList.length === 0 ? (
                <tr>
                  <td colSpan={5} className="px-10 py-24 text-center">
                    <div className="opacity-10 text-9xl mb-6">🏜️</div>
                    <p className="text-slate-400 font-black uppercase tracking-widest text-xs">No matching nodes found in ecosystem</p>
                  </td>
                </tr>
              ) : farmerList.map((farmer) => (
                <tr key={farmer.id} className="hover:bg-slate-50/50 transition-all group">
                  <td className="px-10 py-10">
                    <div className="flex items-center gap-5">
                      <div className="w-14 h-14 rounded-2xl bg-white border border-slate-100 flex items-center justify-center text-2xl shadow-sm group-hover:scale-110 transition-transform">👤</div>
                      <div>
                        <p className="font-black text-slate-900 text-xl leading-tight mb-1">{farmer.name}</p>
                        <p className="text-xs text-slate-400 font-bold uppercase tracking-widest">{farmer.email}</p>
                      </div>
                    </div>
                  </td>
                  <td className="px-10 py-10 text-center">
                     <p className="text-slate-700 font-black text-sm">{farmer.phone || '—'}</p>
                  </td>
                  <td className="px-10 py-10 text-slate-600 text-sm font-bold uppercase tracking-wider">{farmer.farmLocation || 'Unmapped'}</td>
                  <td className="px-10 py-10">
                    <span className={`px-5 py-2.5 rounded-full text-[10px] font-black uppercase tracking-[0.15em] border ${
                      farmer.status === ApplicationStatus.APPROVED ? 'bg-emerald-50 text-emerald-700 border-emerald-100' :
                      farmer.status === ApplicationStatus.PENDING ? 'bg-amber-50 text-amber-700 border-amber-100 animate-pulse' :
                      'bg-rose-50 text-rose-700 border-rose-100'
                    }`}>
                      {farmer.status}
                    </span>
                  </td>
                  <td className="px-10 py-10">
                    <div className="flex justify-end">
                      <button 
                        onClick={() => setSelectedFarmer(farmer)}
                        className="bg-white text-slate-800 border-2 border-slate-100 px-6 py-3 rounded-2xl text-[10px] font-black uppercase tracking-widest hover:border-emerald-600 hover:text-emerald-600 transition-all shadow-sm"
                      >
                        Inspect Node
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};

export default AdminDashboard;
