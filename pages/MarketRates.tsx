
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
    const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });
    
    const query = language === 'hi' 
      ? "भारत में आज के प्रमुख फसलों (गेहूं, धान, मक्का, सोयाबीन, प्याज़) के ताजा मंडी भाव क्या हैं? कृपया एक सुंदर टेबल में बताएं और मुख्य रुझान (trend) भी बताएं।"
      : language === 'mr'
      ? "महाराष्ट्रातील प्रमुख पिकांचे (कांदा, गहू, कापूस, सोयाबीन) आजचे बाजार भाव काय आहेत? कृपया माहिती टेबलमध्ये द्या."
      : "What are the latest wholesale market rates (mandi bhav) for major crops like Wheat, Rice, Maize, Onion, and Soybean in major Indian markets today? Provide a professional table and highlight any price trends.";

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
    <div className="space-y-8 max-w-6xl mx-auto pb-24 animate-in fade-in duration-700">
      <header className="flex flex-col md:flex-row md:items-center justify-between gap-6 px-2">
        <div>
          <h1 className="text-3xl font-extrabold text-slate-900 tracking-tight">Market Intelligence</h1>
          <p className="text-slate-400 font-bold uppercase tracking-widest text-[10px] mt-1">Real-time Sourced Pricing</p>
        </div>
        <button 
          onClick={fetchRates}
          disabled={loading}
          className="bg-emerald-600 text-white px-8 py-3.5 rounded-xl font-bold text-xs uppercase tracking-widest shadow-lg shadow-emerald-100 hover:bg-emerald-700 transition-all flex items-center gap-3 active:scale-95 disabled:opacity-50"
        >
          {loading ? <div className="w-3 h-3 border-2 border-white border-t-transparent rounded-full animate-spin"></div> : <span>📡</span>}
          Refresh Rates
        </button>
      </header>

      {loading ? (
        <div className="bg-white rounded-3xl p-20 text-center shadow-sm border border-slate-100">
          <div className="w-12 h-12 border-4 border-emerald-600 border-t-transparent rounded-full animate-spin mx-auto mb-6"></div>
          <p className="text-slate-500 font-bold uppercase tracking-widest text-[10px]">Aggregating National Data Pools...</p>
        </div>
      ) : (
        <div className="bg-white rounded-3xl shadow-sm border border-slate-100 overflow-hidden">
          <div className="p-8 md:p-12 prose prose-slate max-w-none prose-sm md:prose-base font-medium text-slate-600">
            {data}
          </div>
          
          {sources.length > 0 && (
            <div className="px-8 pb-8 flex flex-wrap gap-2">
              {sources.map((chunk, idx) => chunk.web && (
                <a 
                  key={idx} 
                  href={chunk.web.uri} 
                  target="_blank" 
                  rel="noopener noreferrer"
                  className="text-[9px] font-bold bg-slate-50 text-slate-500 px-4 py-2 rounded-lg border border-slate-100 hover:bg-emerald-50 hover:text-emerald-700 transition-all flex items-center gap-2"
                >
                  🔗 {chunk.web.title || 'Source'}
                </a>
              ))}
            </div>
          )}
        </div>
      )}

      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        <div className="bg-slate-900 p-8 rounded-3xl text-white shadow-xl relative overflow-hidden">
          <div className="absolute top-0 right-0 w-32 h-32 bg-emerald-500/10 rounded-full blur-3xl -mr-16 -mt-16"></div>
          <h3 className="text-lg font-bold mb-3 flex items-center gap-2 relative z-10">
            <span>📈</span> Market Outlook
          </h3>
          <p className="text-slate-400 font-medium leading-relaxed italic relative z-10 text-sm">
            "Pulse prices in Central India show a tightening supply-demand curve. Holding premium wheat stocks for another 10 days might yield a 4% higher return."
          </p>
        </div>
        <div className="bg-white border border-slate-100 p-8 rounded-3xl shadow-sm">
          <h3 className="text-lg font-bold text-slate-800 mb-3 flex items-center gap-2">
            <span>🚜</span> Logistics Note
          </h3>
          <p className="text-slate-500 font-medium leading-relaxed text-sm">
            Diesel subsidies for harvest equipment are now being processed. Ensure your land registration documents are updated in the local portal.
          </p>
        </div>
      </div>
    </div>
  );
};

// Fix: Add missing default export for MarketRates component
export default MarketRates;
