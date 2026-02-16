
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
    { id: 'crop-doctor', label: strings.cropDoctor, icon: '🌿' },
    { id: 'campaigns', label: strings.campaigns, icon: '📢' },
  ];

  const adminLinks = [
    { id: 'admin-dashboard', label: 'Farmer Management', icon: '👥' },
    { id: 'admin-campaigns', label: 'Manage Campaigns', icon: '📢' },
  ];

  const links = role === UserRole.ADMIN ? adminLinks : farmerLinks;

  return (
    <div className="w-64 bg-emerald-900 text-white min-h-screen p-6 flex flex-col">
      <div className="flex items-center gap-3 mb-10">
        <span className="text-3xl">🌱</span>
        <h1 className="text-xl font-bold tracking-tight">Agri Smart</h1>
      </div>

      <nav className="flex-1 space-y-2">
        {links.map((link) => (
          <button
            key={link.id}
            onClick={() => setActiveTab(link.id)}
            className={`w-full flex items-center gap-4 px-4 py-3 rounded-xl transition-all ${
              activeTab === link.id
                ? 'bg-emerald-700 text-white shadow-lg'
                : 'text-emerald-100 hover:bg-emerald-800'
            }`}
          >
            <span className="text-xl">{link.icon}</span>
            <span className="font-medium">{link.label}</span>
          </button>
        ))}
      </nav>

      <button
        onClick={onLogout}
        className="mt-auto flex items-center gap-4 px-4 py-3 text-emerald-200 hover:text-white hover:bg-emerald-800 rounded-xl transition-all"
      >
        <span className="text-xl">🚪</span>
        <span className="font-medium">{strings.logout}</span>
      </button>
    </div>
  );
};

export default Sidebar;
