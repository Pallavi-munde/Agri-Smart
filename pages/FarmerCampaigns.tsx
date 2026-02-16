
import React, { useState, useEffect } from 'react';
import { User, Campaign, Language } from '../types';
import { UI_STRINGS } from '../constants';

interface FarmerCampaignsProps {
  language: Language;
  user: User;
}

const FarmerCampaigns: React.FC<FarmerCampaignsProps> = ({ language, user }) => {
  const strings = UI_STRINGS[language];
  const [campaigns, setCampaigns] = useState<Campaign[]>([]);
  const [showCreate, setShowCreate] = useState(false);
  const [formData, setFormData] = useState({ title: '', description: '', imageUrl: '' });

  useEffect(() => {
    const saved = localStorage.getItem('agri_campaigns');
    if (saved) {
      setCampaigns(JSON.parse(saved));
    } else {
      const mock: Campaign[] = [
        {
          id: '1',
          farmerId: 'demo_1',
          farmerName: 'Rahul Kumar',
          title: 'Bulk Fertilizer Buying Initiative',
          description: 'Looking for 10 more farmers in the Nashik region to join a bulk order for organic fertilizers. We can save up to 20% on costs by ordering a full truckload together.',
          timestamp: '2 hours ago',
          likes: 12
        },
        {
          id: '2',
          farmerId: 'demo_2',
          farmerName: 'Priya Singh',
          title: 'Community Tractor Rental',
          description: 'Sharing my John Deere tractor for the next harvest season. Available for small-hold farmers at a minimal maintenance fee. Priority to those in the North Zone.',
          timestamp: '1 day ago',
          likes: 8
        }
      ];
      setCampaigns(mock);
      localStorage.setItem('agri_campaigns', JSON.stringify(mock));
    }
  }, []);

  const handleCreate = (e: React.FormEvent) => {
    e.preventDefault();
    const newCampaign: Campaign = {
      id: Date.now().toString(),
      farmerId: user.id,
      farmerName: user.name,
      title: formData.title,
      description: formData.description,
      imageUrl: formData.imageUrl,
      timestamp: 'Just now',
      likes: 0
    };

    const updated = [newCampaign, ...campaigns];
    setCampaigns(updated);
    localStorage.setItem('agri_campaigns', JSON.stringify(updated));
    setFormData({ title: '', description: '', imageUrl: '' });
    setShowCreate(false);
  };

  return (
    <div className="space-y-10 animate-in fade-in slide-in-from-bottom-6 duration-700 max-w-6xl mx-auto pb-24">
      <header className="flex flex-col md:flex-row md:items-end justify-between gap-8 px-2">
        <div>
          <h1 className="text-5xl font-black text-slate-900 tracking-tight">{strings.campaigns}</h1>
          <p className="text-slate-400 font-bold uppercase tracking-[0.2em] text-[10px] mt-2">Connecting {campaigns.length} Local Initiatives</p>
        </div>
        <button 
          onClick={() => setShowCreate(true)}
          className="bg-emerald-600 text-white px-10 py-5 rounded-[2.5rem] font-black text-sm uppercase tracking-widest shadow-2xl shadow-emerald-100 hover:bg-emerald-700 transition-all hover:-translate-y-1 active:scale-95 flex items-center gap-4 group"
        >
          <span className="text-2xl group-hover:rotate-90 transition-transform">➕</span> {strings.createCampaign}
        </button>
      </header>

      {showCreate && (
        <div className="fixed inset-0 bg-slate-900/60 backdrop-blur-md z-[110] flex items-center justify-center p-6 animate-in fade-in duration-300">
          <div className="bg-white w-full max-w-2xl rounded-[3.5rem] shadow-2xl p-12 relative animate-in zoom-in-95 duration-500">
            <button 
              onClick={() => setShowCreate(false)}
              className="absolute top-10 right-10 text-slate-400 hover:text-slate-600 font-black text-xl w-10 h-10 flex items-center justify-center rounded-full hover:bg-slate-50"
            >
              ✕
            </button>
            <h2 className="text-3xl font-black text-slate-900 mb-8 tracking-tight">Launch New Initiative</h2>
            <form onSubmit={handleCreate} className="space-y-8">
              <div className="space-y-2">
                <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest ml-1">Campaign Focus</label>
                <input 
                  required
                  type="text" 
                  value={formData.title}
                  onChange={e => setFormData({...formData, title: e.target.value})}
                  placeholder="e.g. Cooperative Seed Sourcing"
                  className="w-full px-8 py-5 rounded-2xl bg-slate-50 border border-slate-100 focus:outline-none focus:ring-4 focus:ring-emerald-500/10 font-bold text-slate-700 text-lg"
                />
              </div>
              <div className="space-y-2">
                <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest ml-1">Proposed Strategy & Goals</label>
                <textarea 
                  required
                  rows={5}
                  value={formData.description}
                  onChange={e => setFormData({...formData, description: e.target.value})}
                  placeholder="How can other farmers benefit? What are the logistics?"
                  className="w-full px-8 py-5 rounded-3xl bg-slate-50 border border-slate-100 focus:outline-none focus:ring-4 focus:ring-emerald-500/10 font-bold text-slate-700 leading-relaxed"
                />
              </div>
              <button 
                type="submit"
                className="w-full py-6 bg-emerald-600 text-white rounded-[2.5rem] font-black text-sm uppercase tracking-widest shadow-2xl shadow-emerald-100 hover:bg-emerald-700 transition-all"
              >
                Broadcast to Community
              </button>
            </form>
          </div>
        </div>
      )}

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-10">
        {campaigns.map((c) => (
          <div key={c.id} className="bg-white rounded-[3.5rem] shadow-sm border border-slate-100 flex flex-col hover:shadow-2xl hover:border-emerald-100 transition-all group overflow-hidden h-full">
            <div className="p-10 flex-1">
              <div className="flex items-center gap-4 mb-8">
                <div className="w-16 h-16 rounded-[1.5rem] bg-emerald-50 text-emerald-600 flex items-center justify-center font-black text-2xl shadow-inner group-hover:scale-110 transition-transform">
                  {c.farmerName[0]}
                </div>
                <div>
                  <h4 className="font-black text-slate-900 tracking-tight text-xl leading-none mb-2">{c.farmerName}</h4>
                  <div className="flex items-center gap-2">
                    <span className="w-1.5 h-1.5 bg-emerald-500 rounded-full"></span>
                    <p className="text-[10px] text-slate-400 font-black uppercase tracking-widest">{c.timestamp}</p>
                  </div>
                </div>
              </div>
              <h3 className="text-2xl font-black text-slate-900 mb-6 leading-tight group-hover:text-emerald-600 transition-colors h-14 overflow-hidden">{c.title}</h3>
              <p className="text-slate-500 text-sm leading-relaxed font-medium line-clamp-4 italic">
                "{c.description}"
              </p>
            </div>
            <div className="px-10 py-8 bg-slate-50/50 flex items-center justify-between border-t border-slate-50">
              <div className="flex items-center gap-3">
                <div className="flex -space-x-2">
                  {[1,2,3].map(i => <div key={i} className="w-6 h-6 rounded-full bg-slate-200 border-2 border-white"></div>)}
                </div>
                <span className="text-[10px] font-black text-slate-400 uppercase tracking-widest">{c.likes} Interested</span>
              </div>
              <button className="text-[10px] font-black text-emerald-600 bg-white px-6 py-3 rounded-2xl shadow-sm border border-slate-200 hover:bg-emerald-600 hover:text-white hover:border-emerald-600 transition-all uppercase tracking-widest">
                Enlist
              </button>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};

export default FarmerCampaigns;
