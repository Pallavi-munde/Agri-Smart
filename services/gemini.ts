
import { GoogleGenAI, Modality } from "@google/genai";

const API_KEY = process.env.API_KEY || '';

export const getGeminiClient = () => {
  return new GoogleGenAI({ apiKey: API_KEY });
};

export const diagnoseCrop = async (imageBase64: string, language: string = 'en') => {
  const ai = getGeminiClient();
  const prompt = `Act as a professional agronomist. Analyze this crop image for diseases, nutrient deficiencies, or pest attacks. Provide:
  1. Diagnosis Name
  2. Confidence Level
  3. Recommended Immediate Action
  4. Prevention Tips
  Please respond in ${language}. If no disease is found, confirm the crop health.`;

  try {
    const response = await ai.models.generateContent({
      model: 'gemini-3-flash-preview',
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
    return "Failed to analyze image. Please try again.";
  }
};

export const analyzeSoilParameters = async (params: { 
  n: number, 
  p: number, 
  k: number, 
  ph: number, 
  moisture: number, 
  temp: number,
  location?: string,
  currentCrop?: string
}, language: string = 'en') => {
  const ai = getGeminiClient();
  const prompt = `Act as a professional Soil Scientist and Agricultural Advisor. 
  Given the following soil parameters:
  - Nitrogen (N): ${params.n} mg/kg
  - Phosphorus (P): ${params.p} mg/kg
  - Potassium (K): ${params.k} mg/kg
  - Soil pH: ${params.ph}
  - Moisture: ${params.moisture}%
  - Ambient Temperature: ${params.temp}°C
  - Location: ${params.location || 'Unknown'}
  - Current/Planned Crop: ${params.currentCrop || 'None specified'}

  Provide a detailed report in ${language} including:
  1. Soil Health Status: Evaluate the balance of nutrients.
  2. Crop Suitability: Is the planned crop suitable? If not, what would grow best here?
  3. Fertilizer Recommendation: Specific NPK adjustments needed.
  4. Management Tips: pH correction if needed, and irrigation advice.
  
  Format the response with clear headings and professional advice.`;

  try {
    const response = await ai.models.generateContent({
      model: 'gemini-3-flash-preview',
      contents: prompt
    });
    return response.text;
  } catch (error) {
    console.error("Soil analysis error:", error);
    return "Failed to analyze parameters. Please check your network.";
  }
};

// Functions for Audio Encoding/Decoding for Live API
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
