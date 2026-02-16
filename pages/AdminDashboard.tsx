
import React from 'react';
import { User, ApplicationStatus, UserRole } from '../types';

interface AdminDashboardProps {
  farmers: User[];
  onUpdateStatus: (id: string, status: ApplicationStatus) => void;
}

const AdminDashboard: React.FC<AdminDashboardProps> = ({ farmers, onUpdateStatus }) => {
  const farmerList = farmers.filter(u => u.role === UserRole.FARMER);
  
  const stats = {
    total: farmerList.length,
    pending: farmerList.filter(f => f.status === ApplicationStatus.PENDING).length,
    approved: farmerList.filter(f => f.status === ApplicationStatus.APPROVED).length,
  };

  return (
    <div className="space-y-10 animate-in fade-in duration-700 max-w-7xl mx-auto pb-20">
      <header className="px-2">
        <h1 className="text-4xl font-black text-slate-900 tracking-tight">System Node Manager</h1>
        <p className="text-slate-400 font-bold uppercase tracking-widest text-xs mt-2">Active Network: {farmerList.length} Units</p>
      </header>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
        {[
          { label: 'Network Capacity', val: stats.total, icon: '👥', color: 'bg-blue-600 shadow-blue-100' },
          { label: 'Review Queue', val: stats.pending, icon: '⏳', color: 'bg-orange-500 shadow-orange-100' },
          { label: 'Active Nodes', val: stats.approved, icon: '✅', color: 'bg-emerald-600 shadow-emerald-100' }
        ].map((s, i) => (
          <div key={i} className="bg-white p-10 rounded-[3rem] shadow-sm border border-slate-100 flex items-center justify-between group hover:shadow-xl transition-all">
            <div>
              <p className="text-slate-400 text-[10px] font-black uppercase tracking-widest mb-2">{s.label}</p>
              <p className="text-5xl font-black text-slate-900">{s.val}</p>
            </div>
            <div className={`w-16 h-16 ${s.color} text-white rounded-[2rem] flex items-center justify-center text-3xl shadow-2xl`}>{s.icon}</div>
          </div>
        ))}
      </div>

      <div className="bg-white rounded-[3.5rem] shadow-sm border border-slate-100 overflow-hidden">
        <div className="p-10 border-b border-slate-50 flex justify-between items-center bg-slate-50/30">
          <div>
            <h3 className="font-black text-slate-900 text-xl tracking-tight">Application Ledger</h3>
            <p className="text-[10px] text-slate-400 font-black uppercase tracking-widest mt-1">Pending verification requests</p>
          </div>
          <button className="px-6 py-3 bg-white text-slate-600 rounded-2xl text-[10px] font-black uppercase tracking-widest border border-slate-200 shadow-sm hover:bg-slate-50 transition-all">
            Export Audit Log
          </button>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left min-w-[800px]">
            <thead>
              <tr className="bg-slate-50/50">
                <th className="px-10 py-6 text-[10px] font-black text-slate-400 uppercase tracking-widest">Identity & Node</th>
                <th className="px-10 py-6 text-[10px] font-black text-slate-400 uppercase tracking-widest">Connectivity</th>
                <th className="px-10 py-6 text-[10px] font-black text-slate-400 uppercase tracking-widest">Deployment Zone</th>
                <th className="px-10 py-6 text-[10px] font-black text-slate-400 uppercase tracking-widest">Integrity Status</th>
                <th className="px-10 py-6 text-[10px] font-black text-slate-400 uppercase tracking-widest text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-50">
              {farmerList.length === 0 ? (
                <tr>
                  <td colSpan={5} className="px-10 py-20 text-center">
                    <div className="opacity-20 text-6xl mb-4">📂</div>
                    <p className="text-slate-400 font-black uppercase tracking-widest text-xs">No active applications in queue</p>
                  </td>
                </tr>
              ) : farmerList.map((farmer) => (
                <tr key={farmer.id} className="hover:bg-slate-50/30 transition-all group">
                  <td className="px-10 py-8">
                    <div className="flex items-center gap-4">
                      <div className="w-12 h-12 rounded-2xl bg-slate-100 flex items-center justify-center text-xl">👤</div>
                      <div>
                        <p className="font-black text-slate-800 text-lg leading-tight">{farmer.name}</p>
                        <p className="text-xs text-slate-400 font-medium">{farmer.email}</p>
                      </div>
                    </div>
                  </td>
                  <td className="px-10 py-8 text-slate-600 text-sm font-bold">{farmer.phone || 'N/A'}</td>
                  <td className="px-10 py-8 text-slate-600 text-sm font-bold uppercase tracking-wide">{farmer.farmLocation}</td>
                  <td className="px-10 py-8">
                    <span className={`px-5 py-2 rounded-full text-[10px] font-black uppercase tracking-[0.1em] ${
                      farmer.status === ApplicationStatus.APPROVED ? 'bg-emerald-100 text-emerald-700' :
                      farmer.status === ApplicationStatus.PENDING ? 'bg-amber-100 text-amber-700' :
                      'bg-rose-100 text-rose-700'
                    }`}>
                      {farmer.status}
                    </span>
                  </td>
                  <td className="px-10 py-8">
                    <div className="flex justify-end gap-3 opacity-0 group-hover:opacity-100 transition-opacity">
                      {farmer.status === ApplicationStatus.PENDING && (
                        <>
                          <button 
                            onClick={() => onUpdateStatus(farmer.id, ApplicationStatus.APPROVED)}
                            className="bg-emerald-600 text-white px-5 py-3 rounded-xl text-[10px] font-black uppercase tracking-widest shadow-lg shadow-emerald-100 hover:bg-emerald-700 transition-all"
                          >
                            Authorize
                          </button>
                          <button 
                            onClick={() => onUpdateStatus(farmer.id, ApplicationStatus.REJECTED)}
                            className="bg-white text-rose-600 border border-rose-100 px-5 py-3 rounded-xl text-[10px] font-black uppercase tracking-widest hover:bg-rose-50 transition-all"
                          >
                            Decline
                          </button>
                        </>
                      )}
                      {farmer.status !== ApplicationStatus.PENDING && (
                        <button className="text-[10px] font-black text-slate-300 uppercase tracking-widest cursor-default">Archive Node</button>
                      )}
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
