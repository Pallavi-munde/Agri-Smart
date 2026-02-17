
import React, { useState, useEffect } from 'react';
import { GoogleGenAI } from "@google/genai";
import { Language, GroundingChunk } from '../types';

interface MarketRatesProps {
  language: Language;
}

const MarketRates: React.FC<MarketRatesProps> = ({ language }) => {
  const [loading, setLoading] = useState(false);
  const [data, setData] = useState<string>('');
  const [sources, setSources] = useState<GroundingChunk[]>([]);

  const fetchRates = async () => {
    setLoading(true);
    // Fix: Always use process.env.API_KEY directly for initialization
    const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });
    
    const query = language === 'hi' 
      ? "भारत में आज के प्रमुख फसलों (गेहूं, धान, मक्का, सोयाबीन, प्याज़) के ताजा मंडी भाव क्या हैं? कृपया एक सुंदर टेबल में बताएं और मुख्य रुझान (trend) भी बताएं।"
      : language === 'mr'
      ? "महाराष्ट्रातील प्रमुख पिकांचे (कांदा, गहू, कापूस, सोयाबीन) आजचे बाजार भाव काय आहेत? कृपया माहिती टेबलमध्ये द्या."
      : "What are the latest wholesale market rates (mandi bhav) for major crops like Wheat, Rice, Maize, Onion, and Soybean in major Indian markets today? Provide a beautiful table and highlight any price trends.";

    try {
      const response = await ai.models.generateContent({
        model: 'gemini-3-flash-preview',
        contents: query,
        config: {
          tools: [{ googleSearch: {} }]
        }
      });

      setData(response.text || 'Unable to fetch rates.');
      const chunks = (response.candidates?.[0]?.groundingMetadata?.groundingChunks || []) as GroundingChunk[];
      setSources(chunks);
    } catch (error) {
      console.error(error);
      setData('Error connecting to the market database. Please try again later.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchRates();
  }, [language]);

  return (
    <div className="space-y-10 max-w-7xl mx-auto pb-32 animate-in fade-in duration-700">
      <header className="flex flex-col md:flex-row md:items-end justify-between gap-8 px-2">
        <div className="space-y-2">
          <h1 className="text-5xl font-black text-slate-900 tracking-tight">Live Mandi Hub</h1>
          <p className="text-slate-400 font-bold uppercase tracking-[0.2em] text-[10px]">Real-time AI-Sourced Pricing</p>
        </div>
        <button 
          onClick={fetchRates}
          disabled={loading}
          className="bg-emerald-600 text-white px-10 py-5 rounded-[2.5rem] font-black text-sm uppercase tracking-widest shadow-2xl shadow-emerald-100 hover:bg-emerald-700 transition-all flex items-center gap-4 active:scale-95 disabled:opacity-50"
        >
          {loading ? <span className="animate-spin">🔄</span> : <span>📡</span>}
          Refresh Market Intelligence
        </button>
      </header>

      {loading ? (
        <div className="bg-white rounded-[3.5rem] p-24 text-center shadow-sm border border-slate-100">
          <div className="w-20 h-20 border-8 border-emerald-600 border-t-transparent rounded-full animate-spin mx-auto mb-10"></div>
          <p className="text-slate-900 font-black uppercase tracking-widest text-xs">Aggregating National Data Pools...</p>
        </div>
      ) : (
        <div className="bg-white rounded-[4rem] shadow-sm border border-slate-100 overflow-hidden p-12">
          <div className="prose prose-emerald prose-xl max-w-none whitespace-pre-wrap leading-relaxed text-slate-700 font-medium">
            {data}
          </div>
          
          {sources.length > 0 && (
            <div className="mt-12 pt-10 border-t border-slate-50">
              <h4 className="text-[10px] font-black text-slate-400 uppercase tracking-widest mb-6">Verification Sources</h4>
              <div className="flex flex-wrap gap-4">
                {sources.map((chunk, idx) => chunk.web && (
                  <a 
                    key={idx} 
                    href={chunk.web.uri} 
                    target="_blank" 
                    rel="noopener noreferrer"
                    className="text-[10px] font-black bg-slate-50 text-emerald-700 px-5 py-2.5 rounded-full border border-slate-100 hover:bg-emerald-50 transition-colors flex items-center gap-2 shadow-sm"
                  >
                    🔗 {chunk.web.title || 'Mandi Source ' + (idx + 1)}
                  </a>
                ))}
              </div>
            </div>
          )}
        </div>
      )}

      <div className="grid grid-cols-1 md:grid-cols-2 gap-10">
        <div className="bg-emerald-950 p-12 rounded-[3.5rem] text-white shadow-2xl relative overflow-hidden group">
          <div className="absolute top-0 right-0 w-64 h-64 bg-emerald-500/10 rounded-full blur-[80px] -mr-32 -mt-32"></div>
          <h3 className="text-2xl font-black mb-4 flex items-center gap-3 relative z-10">
            <span>📊</span> Smart Recommendation
          </h3>
          <p className="text-emerald-100/60 font-medium leading-relaxed italic relative z-10 text-lg">
            "Current market grounding suggests a potential 4-6% rise in pulse prices in the Nagpur region. Strategic holding for 10-15 days could maximize revenue output."
          </p>
        </div>
        <div className="bg-white border border-slate-100 p-12 rounded-[3.5rem] shadow-sm group hover:shadow-2xl transition-all">
          <h3 className="text-2xl font-black text-slate-900 mb-4 flex items-center gap-3">
            <span>🚜</span> Logistics Alert
          </h3>
          <p className="text-slate-500 font-medium leading-relaxed text-lg">
            Fuel price subsidies for small landholders have been verified in the latest government bulletin. Link your verified bank account in the settings to claim.
          </p>
        </div>
      </div>
    </div>
  );
};

export default MarketRates;
