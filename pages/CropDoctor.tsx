
import React, { useState, useEffect } from 'react';
import { analyzeSoilParameters } from '../services/gemini';
import { Language } from '../types';

interface AnalysisRecord {
  id: string;
  timestamp: string;
  params: {
    n: number;
    p: number;
    k: number;
    ph: number;
    moisture: number;
    temp: number;
    currentCrop: string;
  };
  summary: string;
  fullAnalysis: string;
}

interface CropDoctorProps {
  language: Language;
}

const CropDoctor: React.FC<CropDoctorProps> = ({ language }) => {
  const [params, setParams] = useState({
    n: 40,
    p: 20,
    k: 30,
    ph: 6.5,
    moisture: 45,
    temp: 28,
    currentCrop: ''
  });
  
  const [loading, setLoading] = useState(false);
  const [analysis, setAnalysis] = useState<string | null>(null);
  const [history, setHistory] = useState<AnalysisRecord[]>([]);

  // Load history from localStorage
  useEffect(() => {
    const savedHistory = localStorage.getItem('soil_analysis_history');
    if (savedHistory) {
      setHistory(JSON.parse(savedHistory));
    }
  }, []);

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>) => {
    const { name, value } = e.target;
    setParams(prev => ({ ...prev, [name]: name === 'currentCrop' ? value : Number(value) }));
  };

  const handleAnalyze = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setAnalysis(null);
    const result = await analyzeSoilParameters(params, language);
    setAnalysis(result);
    setLoading(false);

    // Save to history
    const newRecord: AnalysisRecord = {
      id: Date.now().toString(),
      timestamp: new Date().toLocaleString(),
      params: { ...params },
      summary: result.split('\n').filter(line => line.trim().length > 0).slice(0, 2).join(' '),
      fullAnalysis: result
    };

    const updatedHistory = [newRecord, ...history].slice(0, 10); // Keep last 10
    setHistory(updatedHistory);
    localStorage.setItem('soil_analysis_history', JSON.stringify(updatedHistory));
  };

  const syncFromSensors = () => {
    setParams(prev => ({
      ...prev,
      n: 45 + Math.floor(Math.random() * 5),
      p: 22 + Math.floor(Math.random() * 5),
      k: 32 + Math.floor(Math.random() * 5),
      ph: 6.8,
      moisture: 48,
      temp: 29
    }));
  };

  const loadFromHistory = (record: AnalysisRecord) => {
    setParams(record.params);
    setAnalysis(record.fullAnalysis);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const clearHistory = () => {
    if (confirm("Clear all past analysis records?")) {
      setHistory([]);
      localStorage.removeItem('soil_analysis_history');
    }
  };

  return (
    <div className="max-w-5xl mx-auto py-8 space-y-12 animate-in fade-in duration-500 pb-24">
      <div className="text-center mb-10">
        <h1 className="text-4xl font-black text-slate-900 tracking-tight">AI Soil & Crop Advisor</h1>
        <p className="text-lg text-slate-500 mt-2 font-medium">Input your soil data for precision farming recommendations.</p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        {/* Input Form Column */}
        <div className="lg:col-span-1 space-y-6">
          <div className="bg-white rounded-[2.5rem] shadow-sm border border-slate-100 p-8 space-y-6">
            <div className="flex justify-between items-center mb-2">
               <h3 className="font-black text-slate-800 uppercase tracking-widest text-xs">Soil Parameters</h3>
               <button 
                onClick={syncFromSensors}
                className="text-[10px] font-black text-emerald-600 bg-emerald-50 px-3 py-1.5 rounded-xl hover:bg-emerald-100 transition-colors"
               >
                 🔄 SYNC SENSORS
               </button>
            </div>

            <form onSubmit={handleAnalyze} className="space-y-4">
              <div className="space-y-1">
                <label className="text-[10px] font-black text-slate-400 uppercase ml-1">Nitrogen (N) - mg/kg</label>
                <input 
                  type="number" name="n" value={params.n} onChange={handleInputChange}
                  className="w-full px-5 py-3 rounded-2xl bg-slate-50 border border-slate-100 focus:outline-none focus:ring-4 focus:ring-emerald-500/10 font-bold text-slate-700"
                />
              </div>
              <div className="space-y-1">
                <label className="text-[10px] font-black text-slate-400 uppercase ml-1">Phosphorus (P) - mg/kg</label>
                <input 
                  type="number" name="p" value={params.p} onChange={handleInputChange}
                  className="w-full px-5 py-3 rounded-2xl bg-slate-50 border border-slate-100 focus:outline-none focus:ring-4 focus:ring-emerald-500/10 font-bold text-slate-700"
                />
              </div>
              <div className="space-y-1">
                <label className="text-[10px] font-black text-slate-400 uppercase ml-1">Potassium (K) - mg/kg</label>
                <input 
                  type="number" name="k" value={params.k} onChange={handleInputChange}
                  className="w-full px-5 py-3 rounded-2xl bg-slate-50 border border-slate-100 focus:outline-none focus:ring-4 focus:ring-emerald-500/10 font-bold text-slate-700"
                />
              </div>
              <div className="space-y-1">
                <label className="text-[10px] font-black text-slate-400 uppercase ml-1">Soil pH</label>
                <input 
                  type="number" step="0.1" name="ph" value={params.ph} onChange={handleInputChange}
                  className="w-full px-5 py-3 rounded-2xl bg-slate-50 border border-slate-100 focus:outline-none focus:ring-4 focus:ring-emerald-500/10 font-bold text-slate-700"
                />
              </div>
              <div className="space-y-1">
                <label className="text-[10px] font-black text-slate-400 uppercase ml-1">Target/Current Crop</label>
                <input 
                  type="text" name="currentCrop" value={params.currentCrop} onChange={handleInputChange}
                  placeholder="e.g. Wheat, Maize"
                  className="w-full px-5 py-3 rounded-2xl bg-slate-50 border border-slate-100 focus:outline-none focus:ring-4 focus:ring-emerald-500/10 font-bold text-slate-700"
                />
              </div>

              <button 
                type="submit"
                disabled={loading}
                className="w-full py-5 bg-emerald-600 text-white rounded-[2rem] font-black text-sm uppercase tracking-widest shadow-xl shadow-emerald-200 hover:bg-emerald-700 transition-all active:scale-95 disabled:opacity-50 mt-4"
              >
                {loading ? 'Analyzing...' : 'Get AI Advice'}
              </button>
            </form>
          </div>
        </div>

        {/* Results Column */}
        <div className="lg:col-span-2">
          {!analysis && !loading ? (
            <div className="bg-slate-50 border-2 border-dashed border-slate-200 rounded-[3rem] p-20 text-center flex flex-col items-center justify-center h-full">
               <div className="text-6xl mb-6 opacity-30">🧪</div>
               <h3 className="text-xl font-black text-slate-400 tracking-tight">Ready for Analysis</h3>
               <p className="text-slate-400 text-sm mt-2 max-w-xs">Enter your soil test results on the left to generate your personalized farm report.</p>
            </div>
          ) : loading ? (
            <div className="bg-white rounded-[3rem] shadow-sm border border-slate-100 p-20 text-center h-full flex flex-col items-center justify-center">
              <div className="w-16 h-16 border-4 border-emerald-600 border-t-transparent rounded-full animate-spin mb-6"></div>
              <p className="text-emerald-700 font-black animate-pulse uppercase tracking-widest text-xs">Simulating agricultural outcomes...</p>
            </div>
          ) : (
            <div className="bg-white rounded-[3rem] shadow-sm border border-slate-100 p-10 h-full animate-in zoom-in-95 duration-500">
               <div className="flex items-center gap-4 mb-8">
                 <div className="w-14 h-14 bg-emerald-600 text-white rounded-2xl flex items-center justify-center text-2xl shadow-lg shadow-emerald-100">🔬</div>
                 <div>
                   <h3 className="text-2xl font-black text-slate-900 tracking-tight">Analysis Report</h3>
                   <p className="text-slate-400 text-sm font-bold uppercase tracking-widest">Soil Protocol 4.0</p>
                 </div>
               </div>
               <div className="prose prose-emerald max-w-none whitespace-pre-wrap leading-relaxed text-slate-700 font-medium">
                {analysis}
               </div>
               <div className="mt-10 pt-10 border-t border-slate-50 flex gap-4">
                 <button className="px-6 py-3 bg-slate-900 text-white rounded-xl font-bold text-xs uppercase tracking-widest hover:bg-slate-800 transition-all">Download PDF</button>
                 <button className="px-6 py-3 bg-emerald-50 text-emerald-700 rounded-xl font-bold text-xs uppercase tracking-widest hover:bg-emerald-100 transition-all">Share Advisor</button>
               </div>
            </div>
          )}
        </div>
      </div>

      {/* History Section */}
      <section className="mt-16">
        <div className="flex justify-between items-center mb-6 px-4">
          <div>
            <h3 className="text-2xl font-black text-slate-900 tracking-tight">Analysis History</h3>
            <p className="text-sm text-slate-400 font-bold uppercase tracking-widest mt-1">Previous Soil Assessments</p>
          </div>
          {history.length > 0 && (
            <button 
              onClick={clearHistory}
              className="text-[10px] font-black text-rose-500 hover:text-rose-700 uppercase tracking-widest"
            >
              Clear History
            </button>
          )}
        </div>

        {history.length === 0 ? (
          <div className="bg-white p-12 rounded-[3rem] border border-slate-100 text-center shadow-sm">
            <p className="text-slate-400 font-bold">No past analysis found. Start your first soil test above.</p>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {history.map((record) => (
              <div 
                key={record.id} 
                onClick={() => loadFromHistory(record)}
                className="bg-white p-6 rounded-[2.5rem] border border-slate-100 shadow-sm hover:shadow-xl hover:border-emerald-200 transition-all cursor-pointer group"
              >
                <div className="flex justify-between items-start mb-4">
                  <div>
                    <span className="text-[10px] font-black text-emerald-600 bg-emerald-50 px-3 py-1 rounded-full uppercase">
                      {record.params.currentCrop || 'General Soil'}
                    </span>
                    <p className="text-[10px] text-slate-400 font-bold mt-2">{record.timestamp}</p>
                  </div>
                  <div className="w-10 h-10 bg-slate-50 group-hover:bg-emerald-600 group-hover:text-white transition-colors rounded-xl flex items-center justify-center text-sm">
                    👁️
                  </div>
                </div>
                <div className="grid grid-cols-4 gap-2 mb-4">
                  <div className="text-center p-2 bg-slate-50 rounded-xl">
                    <p className="text-[8px] font-bold text-slate-400 uppercase">N</p>
                    <p className="text-xs font-black text-slate-700">{record.params.n}</p>
                  </div>
                  <div className="text-center p-2 bg-slate-50 rounded-xl">
                    <p className="text-[8px] font-bold text-slate-400 uppercase">P</p>
                    <p className="text-xs font-black text-slate-700">{record.params.p}</p>
                  </div>
                  <div className="text-center p-2 bg-slate-50 rounded-xl">
                    <p className="text-[8px] font-bold text-slate-400 uppercase">K</p>
                    <p className="text-xs font-black text-slate-700">{record.params.k}</p>
                  </div>
                  <div className="text-center p-2 bg-slate-50 rounded-xl">
                    <p className="text-[8px] font-bold text-slate-400 uppercase">pH</p>
                    <p className="text-xs font-black text-slate-700">{record.params.ph}</p>
                  </div>
                </div>
                <p className="text-xs text-slate-500 line-clamp-2 font-medium leading-relaxed italic">
                  "{record.summary}..."
                </p>
              </div>
            ))}
          </div>
        )}
      </section>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-6 pt-10 border-t border-slate-100">
        {[
          { icon: '🌱', title: 'Suitability', desc: 'Find crops that thrive in your specific pH levels.' },
          { icon: '⚖️', title: 'Balance', desc: 'Identify critical NPK deficiencies before planting.' },
          { icon: '📉', title: 'Cost Reduction', desc: 'Avoid over-fertilization with precise AI recommendations.' },
        ].map((feat, i) => (
          <div key={i} className="bg-white p-8 rounded-[2rem] shadow-sm border border-slate-100 flex items-center gap-5 group hover:border-emerald-200 transition-all">
            <span className="text-4xl group-hover:scale-110 transition-transform">{feat.icon}</span>
            <div>
              <h4 className="font-black text-slate-800 tracking-tight">{feat.title}</h4>
              <p className="text-xs text-slate-400 font-medium leading-relaxed">{feat.desc}</p>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};

export default CropDoctor;
