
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
    const ai = new GoogleGenAI({ apiKey: process.env.API_KEY || '' });
    
    const query = language === 'hi' 
      ? "भारत में आज के प्रमुख फसलों (गेहूं, धान, मक्का, सोयाबीन) के ताजा मंडी भाव क्या हैं? कृपया एक टेबल में बताएं।"
      : "What are the latest wholesale market rates (mandi bhav) for major crops like Wheat, Rice (Paddy), Maize, and Soybean in major Indian markets today? Provide a detailed list or table.";

    try {
      const response = await ai.models.generateContent({
        model: 'gemini-3-flash-preview',
        contents: query,
        config: {
          tools: [{ googleSearch: {} }]
        }
      });

      setData(response.text || 'Unable to fetch rates.');
      const chunks = response.candidates?.[0]?.groundingMetadata?.groundingChunks || [];
      setSources(chunks as GroundingChunk[]);
    } catch (error) {
      console.error(error);
      setData('Error connecting to the market database.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchRates();
  }, [language]);

  return (
    <div className="space-y-8 max-w-5xl mx-auto">
      <header className="flex flex-col md:flex-row md:items-end justify-between gap-4">
        <div>
          <h1 className="text-4xl font-extrabold text-slate-900">Live Market Rates</h1>
          <p className="text-slate-500 mt-2">Real-time AI-powered insights from national agricultural portals</p>
        </div>
        <button 
          onClick={fetchRates}
          disabled={loading}
          className="bg-emerald-600 text-white px-6 py-3 rounded-2xl font-bold shadow-lg shadow-emerald-200 hover:bg-emerald-700 transition-all flex items-center gap-2"
        >
          {loading ? <span className="animate-spin text-xl">🔄</span> : <span>🔄</span>}
          Refresh Rates
        </button>
      </header>

      {loading ? (
        <div className="bg-white rounded-3xl p-20 text-center shadow-sm border border-slate-100">
          <div className="w-16 h-16 border-4 border-emerald-600 border-t-transparent rounded-full animate-spin mx-auto mb-6"></div>
          <p className="text-slate-600 font-bold">Scanning multiple Mandis for latest prices...</p>
        </div>
      ) : (
        <div className="bg-white rounded-3xl shadow-sm border border-slate-100 overflow-hidden p-8">
          <div className="prose prose-emerald max-w-none whitespace-pre-wrap leading-relaxed text-slate-700">
            {data}
          </div>
          
          {sources.length > 0 && (
            <div className="mt-8 pt-8 border-t border-slate-100">
              <h4 className="text-sm font-bold text-slate-400 uppercase mb-4">Verification Sources</h4>
              <div className="flex flex-wrap gap-3">
                {sources.map((chunk, idx) => chunk.web && (
                  <a 
                    key={idx} 
                    href={chunk.web.uri} 
                    target="_blank" 
                    rel="noopener noreferrer"
                    className="text-xs bg-slate-50 text-emerald-700 px-3 py-1.5 rounded-full border border-slate-200 hover:bg-emerald-50 transition-colors flex items-center gap-2"
                  >
                    🔗 {chunk.web.title || 'Source ' + (idx + 1)}
                  </a>
                ))}
              </div>
            </div>
          )}
        </div>
      )}

      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        <div className="bg-gradient-to-br from-emerald-600 to-teal-700 p-8 rounded-3xl text-white shadow-xl transform hover:scale-[1.02] transition-transform">
          <h3 className="text-xl font-bold mb-2 flex items-center gap-2">
            <span>📊</span> Historical Trend
          </h3>
          <p className="opacity-90 text-sm leading-relaxed">
            Market analytics suggest a 5% increase in oilseed prices over the next quarter. Farmers are advised to hold soybean stocks for better returns in late season.
          </p>
        </div>
        <div className="bg-slate-900 p-8 rounded-3xl text-white shadow-xl transform hover:scale-[1.02] transition-transform">
          <h3 className="text-xl font-bold mb-2 flex items-center gap-2">
            <span>🚜</span> Resource Alert
          </h3>
          <p className="opacity-90 text-sm leading-relaxed">
            New government subsidies on solar pumps have been announced for small land-holders. Check your eligibility in the Admin Portal.
          </p>
        </div>
      </div>
    </div>
  );
};

export default MarketRates;
