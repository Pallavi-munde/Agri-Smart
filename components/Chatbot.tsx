
import React, { useState, useRef, useEffect } from 'react';
import { chatWithExpert } from '../services/gemini';
import { Language } from '../types';

interface ChatbotProps {
  language: Language;
}

const Chatbot: React.FC<ChatbotProps> = ({ language }) => {
  const [messages, setMessages] = useState<{ role: 'user' | 'ai', text: string }[]>([]);
  const [input, setInput] = useState('');
  const [loading, setLoading] = useState(false);
  const scrollRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    scrollRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages]);

  const handleSend = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!input.trim() || loading) return;

    const userMsg = input;
    setInput('');
    setMessages(prev => [...prev, { role: 'user', text: userMsg }]);
    setLoading(true);

    const history = messages.map(m => ({
      role: m.role === 'user' ? 'user' : 'model',
      parts: [{ text: m.text }]
    }));

    const aiResponse = await chatWithExpert(history as any, userMsg, language);
    setMessages(prev => [...prev, { role: 'ai', text: aiResponse || 'No response.' }]);
    setLoading(false);
  };

  return (
    <div className="flex flex-col h-[70vh] bg-white rounded-[3.5rem] shadow-sm border border-slate-100 overflow-hidden">
      <div className="bg-emerald-900 p-8 text-white flex items-center justify-between">
        <div className="flex items-center gap-4">
          <div className="w-12 h-12 bg-emerald-500 rounded-2xl flex items-center justify-center text-2xl">🤖</div>
          <div>
            <h3 className="font-black tracking-tight">Expert AI Consultant</h3>
            <p className="text-[10px] font-black uppercase tracking-widest text-emerald-300">Powered by Gemini 3 Pro</p>
          </div>
        </div>
        <div className="flex items-center gap-2">
           <span className="w-2 h-2 bg-emerald-400 rounded-full animate-pulse"></span>
           <span className="text-[10px] font-black uppercase tracking-widest">Active</span>
        </div>
      </div>

      <div className="flex-1 overflow-y-auto p-10 space-y-6 bg-slate-50/50">
        {messages.length === 0 && (
          <div className="h-full flex flex-col items-center justify-center text-center space-y-4 opacity-30">
            <span className="text-6xl">💬</span>
            <p className="font-black text-xs uppercase tracking-[0.2em]">Start a professional consultation</p>
          </div>
        )}
        {messages.map((m, i) => (
          <div key={i} className={`flex ${m.role === 'user' ? 'justify-end' : 'justify-start'}`}>
            <div className={`max-w-[80%] p-6 rounded-[2rem] text-sm font-medium leading-relaxed shadow-sm ${
              m.role === 'user' ? 'bg-emerald-600 text-white rounded-tr-none' : 'bg-white text-slate-800 border border-slate-100 rounded-tl-none'
            }`}>
              {m.text}
            </div>
          </div>
        ))}
        {loading && (
          <div className="flex justify-start">
            <div className="bg-white p-6 rounded-[2rem] border border-slate-100 rounded-tl-none flex gap-2">
              <span className="w-1.5 h-1.5 bg-slate-400 rounded-full animate-bounce"></span>
              <span className="w-1.5 h-1.5 bg-slate-400 rounded-full animate-bounce [animation-delay:0.2s]"></span>
              <span className="w-1.5 h-1.5 bg-slate-400 rounded-full animate-bounce [animation-delay:0.4s]"></span>
            </div>
          </div>
        )}
        <div ref={scrollRef} />
      </div>

      <form onSubmit={handleSend} className="p-8 bg-white border-t border-slate-50 flex gap-4">
        <input 
          type="text" 
          value={input}
          onChange={e => setInput(e.target.value)}
          placeholder="Ask about fertilizer mix, crop rotation, or market strategy..."
          className="flex-1 px-8 py-5 rounded-2xl bg-slate-50 border border-slate-100 focus:outline-none focus:ring-4 focus:ring-emerald-500/10 font-bold text-slate-700"
        />
        <button 
          type="submit"
          disabled={loading}
          className="bg-slate-900 text-white w-16 h-16 rounded-2xl flex items-center justify-center hover:bg-slate-800 transition-all active:scale-95 disabled:opacity-50 shadow-xl"
        >
          <span className="text-xl">🚀</span>
        </button>
      </form>
    </div>
  );
};

export default Chatbot;
