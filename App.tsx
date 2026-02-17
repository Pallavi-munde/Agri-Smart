
import React, { useState, useEffect } from 'react';
import Login from './pages/Login';
import Register from './pages/Register';
import AdminDashboard from './pages/AdminDashboard';
import FarmerDashboard from './pages/FarmerDashboard';
import FarmDoctor from './pages/FarmDoctor';
import IoTHub from './pages/IoTHub';
import FarmerCampaigns from './pages/FarmerCampaigns';
import MarketRates from './pages/MarketRates';
import Sidebar from './components/Sidebar';
import VoiceAssistant from './components/VoiceAssistant';
import Chatbot from './components/Chatbot';
import { UserRole, Language, User, ApplicationStatus } from './types';

const App: React.FC = () => {
  const [user, setUser] = useState<User | null>(null);
  const [isRegistering, setIsRegistering] = useState(false);
  const [activeTab, setActiveTab] = useState('dashboard');
  const [language, setLanguage] = useState<Language>(() => {
    return (localStorage.getItem('agri_lang') as Language) || 'en';
  });
  
  const [farmers, setFarmers] = useState<User[]>(() => {
    const saved = localStorage.getItem('agri_farmers');
    if (saved) return JSON.parse(saved);
    return [
      { id: 'admin_1', name: 'System Admin', email: 'admin@agri.com', password: 'admin', role: UserRole.ADMIN, status: ApplicationStatus.APPROVED },
      { id: 'farmer_1', name: 'Demo Farmer', email: 'farmer@agri.com', password: 'farmer', role: UserRole.FARMER, status: ApplicationStatus.APPROVED, farmLocation: 'Nashik, MH', phone: '+91 9999999999', landSize: 15, joinedDate: new Date().toLocaleDateString() }
    ];
  });

  useEffect(() => {
    localStorage.setItem('agri_farmers', JSON.stringify(farmers));
  }, [farmers]);

  useEffect(() => {
    localStorage.setItem('agri_lang', language);
  }, [language]);

  const handleLogin = (email: string, pass: string) => {
    const foundUser = farmers.find(u => u.email === email && u.password === pass);
    if (foundUser) {
      if (foundUser.status !== ApplicationStatus.APPROVED && foundUser.role !== UserRole.ADMIN) {
        return { success: false, message: 'Your application is still pending approval.' };
      }
      setUser(foundUser);
      setActiveTab(foundUser.role === UserRole.ADMIN ? 'admin-dashboard' : 'dashboard');
      return { success: true };
    }
    return { success: false, message: 'Invalid credentials.' };
  };

  const handleRegister = (newUser: Partial<User>) => {
    const fullUser: User = {
      ...newUser as any,
      id: Date.now().toString(),
      role: UserRole.FARMER,
      status: ApplicationStatus.PENDING,
      joinedDate: new Date().toLocaleDateString()
    };
    setFarmers(prev => [...prev, fullUser]);
    setIsRegistering(false);
  };

  const handleUpdateFarmerStatus = (id: string, status: ApplicationStatus) => {
    setFarmers(prev => prev.map(f => f.id === id ? { ...f, status } : f));
  };

  const handleLogout = () => {
    setUser(null);
    setIsRegistering(false);
  };

  const renderContent = () => {
    if (user?.role === UserRole.ADMIN) {
      switch (activeTab) {
        case 'admin-dashboard': return <AdminDashboard farmers={farmers} onUpdateStatus={handleUpdateFarmerStatus} />;
        case 'admin-campaigns': return <FarmerCampaigns language={language} user={user!} />;
        default: return <AdminDashboard farmers={farmers} onUpdateStatus={handleUpdateFarmerStatus} />;
      }
    } else {
      switch (activeTab) {
        case 'dashboard': return <FarmerDashboard language={language} user={user!} />;
        case 'farm-doctor': return <FarmDoctor language={language} />;
        case 'iot-hub': return <IoTHub language={language} />;
        case 'expert-chat': return <Chatbot language={language} />;
        case 'market-rates': return <MarketRates language={language} />;
        case 'campaigns': return <FarmerCampaigns language={language} user={user!} />;
        default: return <FarmerDashboard language={language} user={user!} />;
      }
    }
  };

  if (!user) {
    return isRegistering 
      ? <Register onRegister={handleRegister} onBackToLogin={() => setIsRegistering(false)} />
      : <Login onLogin={handleLogin} onNavigateToRegister={() => setIsRegistering(true)} />;
  }

  return (
    <div className="flex bg-slate-50 min-h-screen">
      <Sidebar 
        role={user.role} 
        language={language} 
        activeTab={activeTab} 
        setActiveTab={setActiveTab} 
        onLogout={handleLogout}
      />
      
      <main className="flex-1 ml-64 p-8 lg:p-12 overflow-y-auto max-h-screen relative">
        <header className="flex justify-between items-center mb-12">
          <div className="space-y-1">
             <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest">Active Session</p>
             <h2 className="text-sm font-black text-emerald-600 uppercase tracking-wider">{user.name}</h2>
          </div>
          <div className="flex items-center gap-6">
            <div className="flex items-center gap-4 bg-white px-6 py-3 rounded-[1.5rem] shadow-sm border border-slate-100">
              <span className="text-[10px] font-black text-slate-400 uppercase tracking-widest">LOCALE</span>
              <select 
                value={language}
                onChange={(e) => setLanguage(e.target.value as Language)}
                className="bg-transparent border-none focus:outline-none font-black text-emerald-700 cursor-pointer text-xs uppercase"
              >
                <option value="en">English</option>
                <option value="hi">हिंदी</option>
                <option value="mr">मराठी</option>
              </select>
            </div>
            <div className="w-12 h-12 bg-white rounded-2xl flex items-center justify-center text-xl shadow-sm border border-slate-100">👤</div>
          </div>
        </header>

        {renderContent()}

        {user.role === UserRole.FARMER && <VoiceAssistant language={language} />}
      </main>
    </div>
  );
};

export default App;
