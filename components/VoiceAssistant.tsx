
import React, { useState, useRef, useCallback, useEffect } from 'react';
import { GoogleGenAI, LiveServerMessage, Modality } from '@google/genai';
import { encodeAudio, decodeAudio, decodeAudioData } from '../services/gemini';
import { Language } from '../types';

interface VoiceAssistantProps {
  language: Language;
}

const VoiceAssistant: React.FC<VoiceAssistantProps> = ({ language }) => {
  const [status, setStatus] = useState<'idle' | 'connecting' | 'listening' | 'speaking'>('idle');
  const [transcript, setTranscript] = useState<string>('');
  const [userSpeech, setUserSpeech] = useState<string>('');
  
  const audioContextRef = useRef<AudioContext | null>(null);
  const nextStartTimeRef = useRef(0);
  const sourcesRef = useRef<Set<AudioBufferSourceNode>>(new Set());
  const sessionRef = useRef<any>(null);
  const streamRef = useRef<MediaStream | null>(null);
  const activeStatusRef = useRef(status);

  useEffect(() => {
    activeStatusRef.current = status;
  }, [status]);

  const cleanup = useCallback(() => {
    sourcesRef.current.forEach(s => {
      try { s.stop(); } catch(e) {}
    });
    sourcesRef.current.clear();
    nextStartTimeRef.current = 0;

    if (sessionRef.current) {
      sessionRef.current.close?.();
      sessionRef.current = null;
    }

    if (streamRef.current) {
      streamRef.current.getTracks().forEach(track => track.stop());
      streamRef.current = null;
    }

    if (audioContextRef.current) {
      audioContextRef.current.close();
      audioContextRef.current = null;
    }

    setStatus('idle');
    setTranscript('');
    setUserSpeech('');
  }, []);

  const startAssistant = async () => {
    if (status !== 'idle') return;
    setStatus('connecting');
    
    const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });
    const outputAudioContext = new (window.AudioContext || (window as any).webkitAudioContext)({ sampleRate: 24000 });
    const inputAudioContext = new (window.AudioContext || (window as any).webkitAudioContext)({ sampleRate: 16000 });
    audioContextRef.current = outputAudioContext;

    try {
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      streamRef.current = stream;

      const sessionPromise = ai.live.connect({
        model: 'gemini-2.5-flash-native-audio-preview-12-2025',
        callbacks: {
          onopen: () => {
            setStatus('listening');
            
            // Setup Microphone Stream
            const source = inputAudioContext.createMediaStreamSource(stream);
            const scriptProcessor = inputAudioContext.createScriptProcessor(4096, 1, 1);
            
            scriptProcessor.onaudioprocess = (e) => {
              if (activeStatusRef.current === 'idle') return;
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
              sessionPromise.then(session => session.sendRealtimeInput({ media: pcmBlob }));
            };

            source.connect(scriptProcessor);
            scriptProcessor.connect(inputAudioContext.destination);
            (window as any)._agri_mic_node = scriptProcessor;
          },
          onmessage: async (message: LiveServerMessage) => {
            // 1. Handle Transcriptions (Fast Preview)
            if (message.serverContent?.outputTranscription) {
              setTranscript(prev => (prev + ' ' + message.serverContent.outputTranscription.text).trim());
            }
            if (message.serverContent?.inputTranscription) {
              setUserSpeech(message.serverContent.inputTranscription.text);
            }

            // 2. Handle Audio Output
            const base64Audio = message.serverContent?.modelTurn?.parts?.[0]?.inlineData?.data;
            if (base64Audio && audioContextRef.current) {
              setStatus('speaking');
              const ctx = audioContextRef.current;
              nextStartTimeRef.current = Math.max(nextStartTimeRef.current, ctx.currentTime);
              
              const buffer = await decodeAudioData(decodeAudio(base64Audio), ctx, 24000, 1);
              const source = ctx.createBufferSource();
              source.buffer = buffer;
              source.connect(ctx.destination);
              source.start(nextStartTimeRef.current);
              nextStartTimeRef.current += buffer.duration;
              sourcesRef.current.add(source);
              
              source.onended = () => {
                sourcesRef.current.delete(source);
                if (sourcesRef.current.size === 0) {
                  setStatus('listening');
                }
              };
            }

            // 3. Handle Interruptions
            if (message.serverContent?.interrupted) {
              sourcesRef.current.forEach(s => { try { s.stop(); } catch(e) {} });
              sourcesRef.current.clear();
              nextStartTimeRef.current = 0;
              setStatus('listening');
            }
          },
          onerror: (e) => {
            console.error("Live API Session Error:", e);
            cleanup();
          },
          onclose: () => cleanup(),
        },
        config: {
          responseModalities: [Modality.AUDIO],
          outputAudioTranscription: {},
          inputAudioTranscription: {},
          systemInstruction: `You are AgriSmart AI Assistant. You are an expert agronomist. 
          Respond naturally in the user's selected language (${language}). 
          Keep your verbal responses very concise and practical. 
          Use common local Indian crop names and terms. 
          The farmer is often busy in the field, so be helpful and direct.`,
          speechConfig: {
            voiceConfig: { prebuiltVoiceConfig: { voiceName: 'Puck' } },
          },
        },
      });

      sessionRef.current = await sessionPromise;
    } catch (err) {
      console.error("Failed to start voice session:", err);
      cleanup();
    }
  };

  return (
    <div className="fixed bottom-10 right-10 z-[200] flex flex-col items-end gap-6 pointer-events-none">
      {status !== 'idle' && (
        <div className="w-80 bg-white/95 backdrop-blur-2xl rounded-[2.5rem] shadow-2xl border border-slate-200/50 overflow-hidden animate-in slide-in-from-bottom-10 fade-in duration-500 pointer-events-auto">
          {/* Header */}
          <div className="p-6 bg-slate-900 text-white flex items-center justify-between">
            <div className="flex items-center gap-4">
              <div className="relative flex items-center justify-center">
                <div className={`absolute w-8 h-8 rounded-full bg-emerald-500/20 ${status === 'listening' ? 'animate-ping' : ''}`}></div>
                <div className="relative w-4 h-4 rounded-full bg-emerald-500 shadow-lg shadow-emerald-500/50"></div>
              </div>
              <div>
                <p className="text-[10px] font-bold uppercase tracking-[0.2em] text-emerald-400">AgriSmart Live</p>
                <p className="text-xs font-bold capitalize">{status}...</p>
              </div>
            </div>
            <button 
              onClick={cleanup}
              className="w-8 h-8 rounded-full bg-white/5 hover:bg-white/10 flex items-center justify-center text-slate-400 hover:text-white transition-all"
            >
              ✕
            </button>
          </div>

          {/* Transcript Area */}
          <div className="p-8 space-y-4 max-h-[240px] overflow-y-auto custom-scrollbar bg-slate-50/30">
            {userSpeech && (
              <div className="bg-emerald-50/50 p-4 rounded-2xl border border-emerald-100/50">
                <p className="text-[9px] font-bold text-emerald-600 uppercase tracking-widest mb-1">Your Query</p>
                <p className="text-sm font-semibold text-slate-700 leading-relaxed italic">"{userSpeech}"</p>
              </div>
            )}
            
            <div className={`transition-opacity duration-300 ${status === 'speaking' ? 'opacity-100' : 'opacity-60'}`}>
              <p className="text-[9px] font-bold text-slate-400 uppercase tracking-widest mb-2">AI Response</p>
              <p className="text-sm font-medium text-slate-800 leading-relaxed">
                {transcript || (status === 'listening' ? "Awaiting your voice..." : "Establishing secure link...")}
              </p>
            </div>
          </div>

          {/* Visualizer Bar */}
          <div className="px-8 pb-8 flex items-center gap-1 h-8">
            {[...Array(24)].map((_, i) => (
              <div 
                key={i} 
                className={`w-1 rounded-full bg-emerald-500/50 transition-all duration-300 ${status === 'speaking' ? 'animate-pulse' : 'h-1'}`}
                style={{ 
                  height: status === 'speaking' ? `${Math.random() * 100}%` : '4px',
                  animationDelay: `${i * 50}ms`
                }}
              />
            ))}
          </div>
        </div>
      )}

      {/* Main Mic Button */}
      <button
        onClick={status === 'idle' ? startAssistant : cleanup}
        className={`w-20 h-20 rounded-[2rem] shadow-2xl flex items-center justify-center transition-all duration-500 transform hover:scale-110 active:scale-95 pointer-events-auto group ${
          status !== 'idle' 
            ? 'bg-rose-500 text-white shadow-rose-200 ring-8 ring-rose-500/10' 
            : 'bg-emerald-600 text-white shadow-emerald-200 ring-8 ring-emerald-600/5'
        }`}
      >
        <div className="relative">
          {status === 'connecting' ? (
            <div className="w-6 h-6 border-4 border-white border-t-transparent rounded-full animate-spin"></div>
          ) : (
            <>
              <span className="text-4xl transition-transform duration-300 group-hover:rotate-12">
                {status !== 'idle' ? '⏹' : '🎙️'}
              </span>
              {status === 'listening' && (
                <div className="absolute inset-0 bg-white/40 rounded-full animate-ping scale-150 -z-10 opacity-50"></div>
              )}
            </>
          )}
        </div>
      </button>
    </div>
  );
};

export default VoiceAssistant;
