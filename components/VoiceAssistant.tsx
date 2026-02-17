
import React, { useState, useRef, useCallback } from 'react';
import { GoogleGenAI, LiveServerMessage, Modality } from '@google/genai';
import { encodeAudio, decodeAudio, decodeAudioData } from '../services/gemini';
import { Language } from '../types';

interface VoiceAssistantProps {
  language: Language;
}

const VoiceAssistant: React.FC<VoiceAssistantProps> = ({ language }) => {
  const [isActive, setIsActive] = useState(false);
  const [isConnecting, setIsConnecting] = useState(false);
  const [transcript, setTranscript] = useState<string>('');
  
  const audioContextRef = useRef<AudioContext | null>(null);
  const nextStartTimeRef = useRef(0);
  const sourcesRef = useRef<Set<AudioBufferSourceNode>>(new Set());
  const sessionPromiseRef = useRef<Promise<any> | null>(null);

  const stopAssistant = useCallback(() => {
    sourcesRef.current.forEach(s => {
      try { s.stop(); } catch(e) {}
    });
    sourcesRef.current.clear();
    nextStartTimeRef.current = 0;
    setIsActive(false);
    setTranscript('');
  }, []);

  const startAssistant = async () => {
    setIsConnecting(true);
    // Fix: Always use process.env.API_KEY directly for initialization
    const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });

    try {
      const inputCtx = new (window.AudioContext || (window as any).webkitAudioContext)({ sampleRate: 16000 });
      const outputCtx = new (window.AudioContext || (window as any).webkitAudioContext)({ sampleRate: 24000 });
      audioContextRef.current = outputCtx;

      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });

      const sessionPromise = ai.live.connect({
        model: 'gemini-2.5-flash-native-audio-preview-12-2025',
        callbacks: {
          onopen: () => {
            setIsConnecting(false);
            setIsActive(true);
            const source = inputCtx.createMediaStreamSource(stream);
            const scriptProcessor = inputCtx.createScriptProcessor(4096, 1, 1);
            
            scriptProcessor.onaudioprocess = (e) => {
              const inputData = e.inputBuffer.getChannelData(0);
              const l = inputData.length;
              const int16 = new Int16Array(l);
              for (let i = 0; i < l; i++) {
                int16[i] = inputData[i] * 32768;
              }
              const pcmBlob = {
                data: encodeAudio(new Uint8Array(int16.buffer)),
                mimeType: 'audio/pcm;rate=16000',
              };
              sessionPromise.then((session) => {
                session.sendRealtimeInput({ media: pcmBlob });
              });
            };

            source.connect(scriptProcessor);
            scriptProcessor.connect(inputCtx.destination);
          },
          onmessage: async (message: LiveServerMessage) => {
            const base64Audio = message.serverContent?.modelTurn?.parts[0]?.inlineData?.data;
            if (base64Audio && audioContextRef.current) {
              const ctx = audioContextRef.current;
              nextStartTimeRef.current = Math.max(nextStartTimeRef.current, ctx.currentTime);
              const buffer = await decodeAudioData(decodeAudio(base64Audio), ctx, 24000, 1);
              const source = ctx.createBufferSource();
              source.buffer = buffer;
              source.connect(ctx.destination);
              source.start(nextStartTimeRef.current);
              nextStartTimeRef.current += buffer.duration;
              sourcesRef.current.add(source);
              source.onended = () => sourcesRef.current.delete(source);
            }

            if (message.serverContent?.outputTranscription) {
              setTranscript(prev => prev + ' ' + message.serverContent?.outputTranscription?.text);
            }

            if (message.serverContent?.interrupted) {
              sourcesRef.current.forEach(s => { try { s.stop(); } catch(e) {} });
              sourcesRef.current.clear();
              nextStartTimeRef.current = 0;
            }
          },
          onerror: (e) => {
            console.error("Live API Error:", e);
            stopAssistant();
          },
          onclose: () => stopAssistant(),
        },
        config: {
          responseModalities: [Modality.AUDIO],
          outputAudioTranscription: {},
          systemInstruction: `You are AgriSmart AI, a helpful agricultural expert. 
          Respond in the user's preferred language (${language}). 
          Give specific advice on Indian crops (Wheat, Rice, Sugarcane).
          Be encouraging, concise, and technically accurate.`,
          speechConfig: {
            voiceConfig: { prebuiltVoiceConfig: { voiceName: 'Kore' } },
          },
        },
      });

      sessionPromiseRef.current = sessionPromise;
    } catch (err) {
      console.error("Failed to start voice assistant:", err);
      setIsConnecting(false);
    }
  };

  return (
    <div className="fixed bottom-12 right-12 z-[100]">
      {isActive && (
        <div className="absolute bottom-28 right-0 w-96 bg-white rounded-[3rem] shadow-2xl border border-emerald-100 overflow-hidden animate-in slide-in-from-bottom-12 duration-700">
          <div className="bg-emerald-600 p-8 text-white">
            <div className="flex justify-between items-start mb-6">
              <div className="flex flex-col">
                <span className="font-black text-xs uppercase tracking-[0.2em] opacity-80 mb-1">Live Intelligence</span>
                <span className="text-2xl font-black">AgriSmart AI</span>
              </div>
              <div className="flex gap-2 h-8 items-center bg-white/10 px-4 rounded-full">
                <div className="w-1.5 h-1.5 bg-white rounded-full animate-bounce"></div>
                <div className="w-1.5 h-3 bg-white/40 rounded-full animate-pulse"></div>
                <div className="w-1.5 h-1.5 bg-white rounded-full animate-bounce [animation-delay:0.4s]"></div>
              </div>
            </div>
            <p className="text-[10px] font-bold text-emerald-100/60 uppercase tracking-widest">Secure Voice Link Active</p>
          </div>
          <div className="p-10 h-72 overflow-y-auto text-sm text-slate-700 bg-slate-50/30">
            <div className="bg-white p-6 rounded-[2rem] shadow-sm border border-slate-100 italic font-medium leading-relaxed">
              {transcript || "I'm listening. Ask me about crop diseases, fertilizers, or harvest schedules..."}
            </div>
          </div>
          <button 
            onClick={stopAssistant}
            className="w-full py-6 bg-rose-50 text-rose-600 font-black uppercase tracking-widest text-[10px] hover:bg-rose-100 transition-colors border-t border-rose-100"
          >
            Terminate Session
          </button>
        </div>
      )}

      <button
        onClick={isActive ? stopAssistant : startAssistant}
        disabled={isConnecting}
        className={`w-24 h-24 rounded-[2.5rem] shadow-2xl flex items-center justify-center transition-all transform hover:scale-105 active:scale-95 ${
          isActive ? 'bg-rose-500 animate-pulse ring-[12px] ring-rose-500/10' : 'bg-emerald-600 ring-[12px] ring-emerald-600/5'
        } ${isConnecting ? 'opacity-50 cursor-not-allowed' : ''}`}
      >
        {isConnecting ? (
          <div className="w-8 h-8 border-4 border-white border-t-transparent rounded-full animate-spin"></div>
        ) : (
          <div className="flex flex-col items-center">
             <span className="text-4xl text-white">{isActive ? '⏹' : '🎙️'}</span>
          </div>
        )}
      </button>
    </div>
  );
};

export default VoiceAssistant;
