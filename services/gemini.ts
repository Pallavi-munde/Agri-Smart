
import { GoogleGenAI, Modality } from "@google/genai";

/**
 * Diagnostic analysis using Gemini 3 Pro for high-intelligence crop understanding.
 */
export const diagnoseCrop = async (imageBase64: string, language: string = 'en') => {
  const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });
  const prompt = `Act as a senior agronomist and crop pathologist. Analyze this image with clinical depth for an Indian farmer.
  Respond in ${language}. 
  Structure:
  1. HEALTH SCORE: 0-100 (100 is optimal).
  2. IDENTIFIED CONDITION: Name of disease/pest/deficiency.
  3. SCIENTIFIC ANALYSIS: Why this is happening.
  4. ACTION PLAN: Step-by-step immediate remedies (organic & chemical).
  5. PREVENTION: Bio-security measures for the future.`;

  try {
    const response = await ai.models.generateContent({
      model: 'gemini-3-pro-preview',
      contents: {
        parts: [
          { inlineData: { mimeType: 'image/jpeg', data: imageBase64 } },
          { text: prompt }
        ]
      }
    });
    return response.text;
  } catch (error) {
    console.error("Diagnosis error:", error);
    return "The diagnostic engine is currently recalibrating. Please try again in a few moments.";
  }
};

/**
 * Soil analysis using Gemini 3 Pro for complex nutrient reasoning.
 */
export const analyzeSoilParameters = async (params: any, language: string = 'en') => {
  const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });
  const prompt = `Act as a soil scientist. Analyze these field parameters for ${params.currentCrop || 'general cultivation'} in ${language}:
  - N: ${params.n}, P: ${params.p}, K: ${params.k} mg/kg
  - pH: ${params.ph}, Moisture: ${params.moisture}%, Temp: ${params.temp}°C.
  
  Provide a detailed soil health certificate including specific N-P-K adjustment recommendations and irrigation strategy.`;

  try {
    const response = await ai.models.generateContent({
      model: 'gemini-3-pro-preview',
      contents: prompt
    });
    return response.text;
  } catch (error) {
    console.error("Soil analysis error:", error);
    return "Failed to process soil data. Please verify your sensor connections.";
  }
};

/**
 * Low-latency quick tips using Gemini Flash Lite for instantaneous dashboard feedback.
 */
export const getQuickTip = async (language: string = 'en') => {
  const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });
  const prompt = `Give a one-sentence, highly practical, and encouraging agricultural tip for a farmer in ${language}. 
  Focus on sustainability, cost-saving, or yield optimization. No preamble or conversational filler.`;

  try {
    const response = await ai.models.generateContent({
      model: 'gemini-flash-lite-latest',
      contents: prompt
    });
    return response.text;
  } catch (error) {
    return "Monitoring soil moisture daily can save up to 20% on water costs.";
  }
};

/**
 * Expert chat using Gemini 3 Pro for deep conversational reasoning.
 */
export const chatWithExpert = async (history: any[], message: string, language: string = 'en') => {
  const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });
  const chat = ai.chats.create({
    model: 'gemini-3-pro-preview',
    config: {
      systemInstruction: `You are the AgriSmart Chief Agronomist. Your goal is to help farmers maximize yield while maintaining soil health. 
      Respond in ${language}. Use professional yet accessible terminology. If asked about prices, suggest checking the Market Rates tab.`,
    }
  });

  try {
    const response = await chat.sendMessage({ message });
    return response.text;
  } catch (error) {
    return "I'm currently reviewing your field data. Please re-state your question.";
  }
};

/**
 * Voice transcription for creating campaigns using Gemini 3 Flash.
 */
export const transcribeAudio = async (audioBase64: string, language: string = 'en') => {
  const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });
  const prompt = `Transcribe the following agricultural audio memo accurately in ${language}. 
  Clean up any stutters but keep the technical details. Only return the final transcription text.`;

  try {
    const response = await ai.models.generateContent({
      model: 'gemini-3-flash-preview',
      contents: {
        parts: [
          { inlineData: { mimeType: 'audio/wav', data: audioBase64 } },
          { text: prompt }
        ]
      }
    });
    return response.text;
  } catch (error) {
    console.error("Transcription error:", error);
    return "";
  }
};

/**
 * Audio encoding utilities for Live API and Transcription.
 */
export function encodeAudio(bytes: Uint8Array) {
  let binary = '';
  const len = bytes.byteLength;
  for (let i = 0; i < len; i++) {
    binary += String.fromCharCode(bytes[i]);
  }
  return btoa(binary);
}

export function decodeAudio(base64: string) {
  const binaryString = atob(base64);
  const len = binaryString.length;
  const bytes = new Uint8Array(len);
  for (let i = 0; i < len; i++) {
    bytes[i] = binaryString.charCodeAt(i);
  }
  return bytes;
}

export async function decodeAudioData(
  data: Uint8Array,
  ctx: AudioContext,
  sampleRate: number,
  numChannels: number,
): Promise<AudioBuffer> {
  const dataInt16 = new Int16Array(data.buffer);
  const frameCount = dataInt16.length / numChannels;
  const buffer = ctx.createBuffer(numChannels, frameCount, sampleRate);

  for (let channel = 0; channel < numChannels; channel++) {
    const channelData = buffer.getChannelData(channel);
    for (let i = 0; i < frameCount; i++) {
      channelData[i] = dataInt16[i * numChannels + channel] / 32768.0;
    }
  }
  return buffer;
}
