
import React from 'react';
import { UserRole, Language } from '../types';
import { UI_STRINGS } from '../constants';

interface SidebarProps {
  role: UserRole;
  language: Language;
  activeTab: string;
  setActiveTab: (tab: string) => void;
  onLogout: () => void;
}

const Sidebar: React.FC<SidebarProps> = ({ role, language, activeTab, setActiveTab, onLogout }) => {
  const strings = UI_STRINGS[language];

  const farmerLinks = [
    { id: 'dashboard', label: strings.dashboard, icon: '📊' },
    { id: 'farm-doctor', label: strings.farmDoctor, icon: '🩺' },
    { id: 'iot-hub', label: strings.iotHub, icon: '📡' },
    { id: 'expert-chat', label: 'AI Consultant', icon: '💬' },
    { id: 'market-rates', label: 'Market Hub', icon: '📈' },
    { id: 'campaigns', label: strings.campaigns, icon: '📢' },
  ];

  const adminLinks = [
    { id: 'admin-dashboard', label: 'Management', icon: '👥' },
    { id: 'admin-campaigns', label: 'Campaigns', icon: '📢' },
  ];

  const links = role === UserRole.ADMIN ? adminLinks : farmerLinks;

  return (
    <div className="w-64 bg-slate-900 text-white h-screen flex flex-col fixed left-0 top-0 z-50 border-r border-slate-800">
      <div className="p-8 pb-4">
        <div className="flex items-center gap-3 mb-8">
          <div className="w-10 h-10 bg-emerald-500 rounded-xl flex items-center justify-center text-xl shadow-lg shadow-emerald-500/20">🌱</div>
          <div>
             <h1 className="text-lg font-extrabold tracking-tight">AgriSmart</h1>
             <p className="text-[9px] font-bold text-emerald-500 uppercase tracking-widest">Precision AI</p>
          </div>
        </div>
        
        <div className="text-[10px] font-bold text-slate-500 uppercase tracking-[0.2em] mb-4 ml-1">Menu</div>
      </div>

      <nav className="flex-1 px-4 space-y-1 overflow-y-auto custom-scrollbar">
        {links.map((link) => (
          <button
            key={link.id}
            onClick={() => setActiveTab(link.id)}
            className={`w-full flex items-center gap-4 px-4 py-3.5 rounded-xl transition-all duration-200 group ${
              activeTab === link.id
                ? 'bg-emerald-600 text-white shadow-lg shadow-emerald-600/20'
                : 'text-slate-400 hover:text-white hover:bg-slate-800'
            }`}
          >
            <span className={`text-lg transition-transform duration-300 ${activeTab === link.id ? 'scale-110' : 'group-hover:scale-110'}`}>
              {link.icon}
            </span>
            <span className="text-sm font-semibold tracking-tight">{link.label}</span>
          </button>
        ))}
      </nav>

      <div className="p-4 mt-auto">
        <div className="bg-slate-800/50 rounded-2xl p-4 mb-4 border border-slate-700/50">
           <div className="flex items-center gap-3">
              <div className="w-8 h-8 rounded-full bg-emerald-500/20 flex items-center justify-center text-emerald-400 text-xs font-bold">PRO</div>
              <div className="text-[10px] font-bold text-slate-400 leading-tight">Advanced Field<br/>Analysis Active</div>
           </div>
        </div>
        <button
          onClick={onLogout}
          className="w-full flex items-center gap-4 px-4 py-3.5 text-slate-400 hover:text-rose-400 hover:bg-rose-500/5 rounded-xl transition-all"
        >
          <span className="text-lg">🚪</span>
          <span className="text-sm font-semibold tracking-tight">{strings.logout}</span>
        </button>
      </div>
    </div>
  );
};

export default Sidebar;
