
import React, { useState, useEffect, useRef } from 'react';
import { analyzeSoilParameters, diagnoseCrop } from '../services/gemini';
import { Language } from '../types';

interface AnalysisRecord {
  id: string;
  timestamp: string;
  type: 'soil' | 'visual';
  params?: any;
  image?: string;
  summary: string;
  fullAnalysis: string;
  healthScore?: number;
}

interface FarmDoctorProps {
  language: Language;
}

const FarmDoctor: React.FC<FarmDoctorProps> = ({ language }) => {
  const [mode, setMode] = useState<'soil' | 'visual'>('visual');
  const [params, setParams] = useState({
    n: 40, p: 20, k: 30, ph: 6.5, moisture: 45, temp: 28, currentCrop: ''
  });
  
  const [loading, setLoading] = useState(false);
  const [analysis, setAnalysis] = useState<string | null>(null);
  const [history, setHistory] = useState<AnalysisRecord[]>([]);
  const [selectedImage, setSelectedImage] = useState<string | null>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    const saved = localStorage.getItem('agri_doctor_history');
    if (saved) setHistory(JSON.parse(saved));
  }, []);

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>) => {
    const { name, value } = e.target;
    setParams(prev => ({ ...prev, [name]: name === 'currentCrop' ? value : Number(value) }));
  };

  const parseHealthScore = (text: string): number | undefined => {
    const match = text.match(/HEALTH SCORE:\s*(\d+)/i);
    return match ? parseInt(match[1]) : undefined;
  };

  const saveToHistory = (type: 'soil' | 'visual', result: string, extra?: any) => {
    const score = parseHealthScore(result);
    const newRecord: AnalysisRecord = {
      id: Date.now().toString(),
      timestamp: new Date().toLocaleString(),
      type,
      ...extra,
      summary: result.split('\n')[0].slice(0, 80),
      fullAnalysis: result,
      healthScore: score
    };
    const updated = [newRecord, ...history].slice(0, 15);
    setHistory(updated);
    localStorage.setItem('agri_doctor_history', JSON.stringify(updated));
  };

  const handleSoilAnalyze = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    const result = await analyzeSoilParameters(params, language);
    setAnalysis(result);
    saveToHistory('soil', result, { params: { ...params } });
    setLoading(false);
  };

  const handleImageCapture = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      const reader = new FileReader();
      reader.onloadend = () => setSelectedImage(reader.result as string);
      reader.readAsDataURL(file);
    }
  };

  const handleVisualAnalyze = async () => {
    if (!selectedImage) return;
    setLoading(true);
    const base64 = selectedImage.split(',')[1];
    const result = await diagnoseCrop(base64, language);
    setAnalysis(result);
    saveToHistory('visual', result, { image: selectedImage });
    setLoading(false);
  };

  return (
    <div className="max-w-7xl mx-auto py-10 space-y-16 animate-in fade-in duration-1000 pb-40">
      <div className="text-center space-y-4">
        <h1 className="text-6xl font-black text-slate-900 tracking-tight">Farm Diagnostic Center</h1>
        <p className="text-slate-400 font-bold uppercase tracking-[0.3em] text-[10px]">Mesh-Enabled AI Agronomy Service v3.2</p>
      </div>

      <div className="flex justify-center">
        <div className="bg-white p-2.5 rounded-[3rem] flex gap-2 border-2 border-slate-100 shadow-xl shadow-slate-200/40">
          <button 
            onClick={() => { setMode('visual'); setAnalysis(null); }}
            className={`px-12 py-5 rounded-[2.5rem] font-black text-[11px] uppercase tracking-widest transition-all ${mode === 'visual' ? 'bg-slate-900 text-white shadow-2xl' : 'text-slate-400 hover:bg-slate-50'}`}
          >
            📸 Visual Product Scan
          </button>
          <button 
            onClick={() => { setMode('soil'); setAnalysis(null); }}
            className={`px-12 py-5 rounded-[2.5rem] font-black text-[11px] uppercase tracking-widest transition-all ${mode === 'soil' ? 'bg-slate-900 text-white shadow-2xl' : 'text-slate-400 hover:bg-slate-50'}`}
          >
            🧪 Soil Intelligence
          </button>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-12">
        {/* Input Interface (4 cols) */}
        <div className="lg:col-span-5 space-y-8">
          {mode === 'visual' ? (
            <div className="bg-white rounded-[4rem] p-12 shadow-sm border border-slate-100 space-y-10">
              <div className="text-center space-y-3">
                 <h3 className="text-3xl font-black text-slate-900 tracking-tight">AI Vision Engine</h3>
                 <p className="text-slate-400 text-sm font-medium">Capture high-resolution imagery for disease/pest indexing.</p>
              </div>

              <div 
                onClick={() => fileInputRef.current?.click()}
                className={`relative h-[450px] rounded-[3.5rem] border-4 border-dashed transition-all flex flex-col items-center justify-center cursor-pointer overflow-hidden group ${
                  selectedImage ? 'border-emerald-500 ring-8 ring-emerald-500/5' : 'border-slate-100 bg-slate-50 hover:bg-slate-100 hover:border-slate-200'
                }`}
              >
                {selectedImage ? (
                  <>
                    <img src={selectedImage} alt="Preview" className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-1000" />
                    <div className="absolute inset-0 bg-slate-900/40 backdrop-blur-[2px] opacity-0 group-hover:opacity-100 flex items-center justify-center transition-opacity">
                       <span className="bg-white text-slate-900 px-8 py-4 rounded-[1.5rem] font-black text-[10px] uppercase tracking-widest shadow-2xl">Replace Imagery</span>
                    </div>
                  </>
                ) : (
                  <div className="text-center">
                    <div className="w-24 h-24 bg-white rounded-[2rem] flex items-center justify-center text-5xl shadow-xl mx-auto mb-6 group-hover:rotate-12 transition-transform">📸</div>
                    <p className="font-black text-slate-400 text-xs uppercase tracking-[0.2em]">Activate Field Camera</p>
                  </div>
                )}
                <input 
                  type="file" ref={fileInputRef} hidden accept="image/*" capture="environment" onChange={handleImageCapture} 
                />
              </div>

              <button 
                onClick={handleVisualAnalyze}
                disabled={!selectedImage || loading}
                className="w-full py-8 bg-emerald-600 text-white rounded-[2.5rem] font-black text-sm uppercase tracking-widest shadow-2xl shadow-emerald-500/30 hover:bg-emerald-700 transition-all disabled:opacity-20 flex items-center justify-center gap-5 active:scale-95"
              >
                {loading ? (
                  <><span className="w-5 h-5 border-4 border-white border-t-transparent rounded-full animate-spin"></span> Processing Neurals...</>
                ) : 'Execute Diagnosis'}
              </button>
            </div>
          ) : (
            <div className="bg-white rounded-[4rem] p-12 shadow-sm border border-slate-100">
               <div className="text-center mb-10 space-y-3">
                 <h3 className="text-3xl font-black text-slate-900 tracking-tight">Lab Integration</h3>
                 <p className="text-slate-400 text-sm font-medium">Input manual parameters or sync from local probes.</p>
              </div>
              <form onSubmit={handleSoilAnalyze} className="grid grid-cols-2 gap-8">
                 {[
                  { label: 'Nitrogen (N)', name: 'n' },
                  { label: 'Phosphorus (P)', name: 'p' },
                  { label: 'Potassium (K)', name: 'k' },
                  { label: 'Soil pH', name: 'ph' },
                  { label: 'Moisture %', name: 'moisture' },
                  { label: 'Temp °C', name: 'temp' }
                 ].map(f => (
                   <div key={f.name} className="space-y-2">
                      <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest ml-1">{f.label}</label>
                      <input 
                        type="number" step="any" name={f.name} value={(params as any)[f.name]} onChange={handleInputChange}
                        className="w-full px-6 py-5 rounded-2xl bg-slate-50 border border-slate-100 focus:outline-none focus:ring-4 focus:ring-emerald-500/10 font-bold text-slate-700"
                      />
                   </div>
                 ))}
                 <div className="col-span-2 space-y-2">
                    <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest ml-1">Current/Intended Crop</label>
                    <input 
                        type="text" name="currentCrop" value={params.currentCrop} onChange={handleInputChange}
                        placeholder="e.g. Basmati Rice"
                        className="w-full px-8 py-5 rounded-2xl bg-slate-50 border border-slate-100 focus:outline-none focus:ring-4 focus:ring-emerald-500/10 font-bold text-slate-700"
                    />
                 </div>
                 <button 
                    type="submit"
                    disabled={loading}
                    className="col-span-2 py-8 bg-slate-900 text-white rounded-[2.5rem] font-black text-sm uppercase tracking-widest shadow-2xl shadow-slate-200 hover:bg-slate-800 transition-all disabled:opacity-20 active:scale-95 mt-4"
                  >
                    {loading ? 'Synthesizing Soil Data...' : 'Generate Lab Report'}
                  </button>
              </form>
            </div>
          )}
        </div>

        {/* Output Report (7 cols) */}
        <div className="lg:col-span-7 relative h-full min-h-[600px]">
          {!analysis && !loading ? (
            <div className="bg-slate-50 border-4 border-dashed border-slate-200 rounded-[4rem] p-24 text-center flex flex-col items-center justify-center h-full group transition-all">
              <div className="text-9xl mb-12 opacity-10 group-hover:scale-110 transition-transform group-hover:opacity-20">🩺</div>
              <h3 className="text-3xl font-black text-slate-300 tracking-tight">Awaiting Field Data</h3>
              <p className="text-slate-400 text-lg mt-6 max-w-sm font-medium leading-relaxed italic">"Precise agronomy begins with quality data. Scan a crop or input soil parameters to begin."</p>
            </div>
          ) : loading ? (
            <div className="bg-white rounded-[4rem] shadow-sm border border-slate-100 p-24 text-center h-full flex flex-col items-center justify-center">
              <div className="relative">
                <div className="w-32 h-32 border-8 border-emerald-100 border-t-emerald-600 rounded-full animate-spin mb-12 shadow-inner"></div>
                <span className="absolute inset-0 flex items-center justify-center text-4xl">🧬</span>
              </div>
              <p className="text-slate-900 font-black uppercase tracking-[0.3em] text-[11px] animate-pulse">Running Neural Diagnostics...</p>
              <p className="text-slate-400 text-xs mt-4 font-bold">Checking disease databases v2.4</p>
            </div>
          ) : (
            <div className="bg-white rounded-[4rem] shadow-2xl border-2 border-slate-50 p-16 h-full animate-in zoom-in-95 duration-700 overflow-y-auto">
               <div className="flex flex-col md:flex-row items-center gap-10 mb-12 pb-12 border-b-2 border-slate-50">
                 {/* Circular Progress for Health Score */}
                 <div className="relative w-32 h-32 flex items-center justify-center">
                    <svg className="w-full h-full transform -rotate-90">
                      <circle cx="64" cy="64" r="56" stroke="currentColor" strokeWidth="12" fill="transparent" className="text-slate-50" />
                      <circle cx="64" cy="64" r="56" stroke="currentColor" strokeWidth="12" fill="transparent" strokeDasharray={351.8} strokeDashoffset={351.8 - (351.8 * (parseHealthScore(analysis!) || 0)) / 100} className="text-emerald-500 transition-all duration-1000" />
                    </svg>
                    <span className="absolute text-3xl font-black text-slate-900 tracking-tighter">{parseHealthScore(analysis!) || '??'}%</span>
                 </div>
                 <div>
                   <h3 className="text-4xl font-black text-slate-900 tracking-tight">Health Certificate</h3>
                   <div className="flex items-center gap-2 mt-2">
                     <span className="w-2 h-2 bg-emerald-500 rounded-full animate-pulse"></span>
                     <p className="text-[10px] text-slate-400 font-black uppercase tracking-widest">Protocol Secured: {new Date().toLocaleTimeString()}</p>
                   </div>
                 </div>
               </div>
               <div className="prose prose-emerald max-w-none whitespace-pre-wrap leading-relaxed text-slate-700 font-medium text-xl">
                {analysis}
               </div>
               <div className="mt-12 pt-12 border-t border-slate-50 flex justify-between items-center">
                  <p className="text-[10px] font-black text-slate-300 uppercase tracking-widest">Signed: AgriSmart AI Auditor</p>
                  <button onClick={() => window.print()} className="text-[10px] font-black text-emerald-600 uppercase tracking-widest hover:underline">Download Certified Report PDF</button>
               </div>
            </div>
          )}
        </div>
      </div>

      {/* Persistent Archive Ledger */}
      <section className="space-y-12 bg-white rounded-[5rem] p-16 shadow-sm border border-slate-100">
        <div className="flex flex-col md:flex-row justify-between items-center gap-8 px-6">
          <div className="space-y-2">
            <h3 className="text-4xl font-black text-slate-900 tracking-tight">Diagnostic Archives</h3>
            <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest">Retaining last 15 assessments for trend analysis</p>
          </div>
          <button 
            onClick={() => { setHistory([]); localStorage.removeItem('agri_doctor_history'); }}
            className="px-8 py-4 bg-rose-50 text-rose-600 rounded-2xl text-[10px] font-black uppercase tracking-widest hover:bg-rose-100 transition-colors"
          >
            Purge Archives
          </button>
        </div>
        
        <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-10">
          {history.length === 0 ? (
            <div className="col-span-full py-20 text-center bg-slate-50 rounded-[3rem] border-2 border-dashed border-slate-200">
               <p className="text-slate-400 font-black uppercase tracking-widest text-xs italic">No historical records available</p>
            </div>
          ) : history.map(rec => (
            <div key={rec.id} className="bg-slate-50/50 p-10 rounded-[4rem] border border-slate-100 shadow-sm hover:shadow-2xl hover:bg-white hover:border-emerald-100 transition-all group overflow-hidden flex flex-col h-full">
               <div className="flex items-center justify-between mb-8">
                 <span className={`px-5 py-2 rounded-full text-[10px] font-black uppercase tracking-[0.1em] ${rec.type === 'soil' ? 'bg-indigo-100 text-indigo-700' : 'bg-emerald-100 text-emerald-700'}`}>
                   {rec.type === 'soil' ? 'Subsurface Analysis' : 'Visual Product Scan'}
                 </span>
                 <p className="text-[9px] font-black text-slate-300 uppercase">{rec.timestamp}</p>
               </div>
               
               {rec.image && (
                 <div className="h-48 rounded-[2.5rem] overflow-hidden mb-8 shadow-inner relative group-hover:scale-105 transition-transform duration-500">
                   <img src={rec.image} className="w-full h-full object-cover" alt="History" />
                   <div className="absolute top-4 right-4 bg-white/90 backdrop-blur px-3 py-1 rounded-full text-[10px] font-black text-slate-900 shadow-sm">
                      {rec.healthScore}% Health
                   </div>
                 </div>
               )}

               <div className="flex-1">
                 <p className="text-slate-900 font-black text-lg mb-4 leading-tight group-hover:text-emerald-600 transition-colors">
                   {rec.summary.length > 60 ? rec.summary.slice(0, 60) + '...' : rec.summary}
                 </p>
                 <div className="flex gap-4">
                    <div className="flex flex-col">
                      <span className="text-[8px] font-black text-slate-400 uppercase">Score</span>
                      <span className="text-sm font-black text-slate-700">{rec.healthScore || '??'}%</span>
                    </div>
                    <div className="w-px h-8 bg-slate-200"></div>
                    <div className="flex flex-col">
                      <span className="text-[8px] font-black text-slate-400 uppercase">Status</span>
                      <span className="text-sm font-black text-emerald-600">Archived</span>
                    </div>
                 </div>
               </div>
               
               <button 
                onClick={() => { setAnalysis(rec.fullAnalysis); window.scrollTo({ top: 0, behavior: 'smooth' }); }} 
                className="mt-8 py-4 w-full bg-white text-slate-900 border border-slate-200 rounded-3xl text-[10px] font-black uppercase tracking-widest hover:bg-slate-900 hover:text-white hover:border-slate-900 transition-all shadow-sm"
               >
                 Re-open Assessment
               </button>
            </div>
          ))}
        </div>
      </section>
    </div>
  );
};

export default FarmDoctor;
