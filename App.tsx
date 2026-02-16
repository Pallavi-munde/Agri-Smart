
import React, { useState, useEffect } from 'react';
import Login from './pages/Login';
import Register from './pages/Register';
import AdminDashboard from './pages/AdminDashboard';
import FarmerDashboard from './pages/FarmerDashboard';
import CropDoctor from './pages/CropDoctor';
import FarmerCampaigns from './pages/FarmerCampaigns';
import Sidebar from './components/Sidebar';
import VoiceAssistant from './components/VoiceAssistant';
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
      { id: 'farmer_1', name: 'Demo Farmer', email: 'farmer@agri.com', password: 'farmer', role: UserRole.FARMER, status: ApplicationStatus.APPROVED, farmLocation: 'Nashik, MH', phone: '+91 9999999999' }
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
      status: ApplicationStatus.PENDING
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
        case 'crop-doctor': return <CropDoctor language={language} />;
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
      
      <main className="flex-1 p-8 lg:p-12 overflow-y-auto max-h-screen">
        <header className="flex justify-between items-center mb-8">
          <div>
            <h2 className="text-sm font-bold text-emerald-600 uppercase tracking-wider">Welcome back, {user.name}</h2>
          </div>
          <div className="flex items-center gap-4 bg-white px-4 py-2 rounded-2xl shadow-sm border border-slate-100">
            <span className="text-xs font-bold text-slate-400">LANGUAGE</span>
            <select 
              value={language}
              onChange={(e) => setLanguage(e.target.value as Language)}
              className="bg-transparent border-none focus:outline-none font-bold text-emerald-700 cursor-pointer text-sm"
            >
              <option value="en">English</option>
              <option value="hi">हिंदी (Hindi)</option>
              <option value="mr">मराठी (Marathi)</option>
            </select>
          </div>
        </header>

        {renderContent()}

        {user.role === UserRole.FARMER && <VoiceAssistant language={language} />}
      </main>
    </div>
  );
};

export default App;
