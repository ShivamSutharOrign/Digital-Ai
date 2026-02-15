
import { GoogleGenAI, Modality, Type } from "@google/genai";
import { ImageSize, AspectRatio } from "../types";

// Helper to check if API key is selected (for Veo/Gemini 3)
export const checkApiKeyStatus = async (): Promise<boolean> => {
  if (typeof window !== 'undefined' && (window as any).aistudio?.hasSelectedApiKey) {
    return await (window as any).aistudio.hasSelectedApiKey();
  }
  return true; // Fallback for environments where this might not exist or if process.env.API_KEY is already set
};

export const openApiKeyDialog = async (): Promise<void> => {
  if (typeof window !== 'undefined' && (window as any).aistudio?.openSelectKey) {
    await (window as any).aistudio.openSelectKey();
  }
};

const getAIClient = () => {
  return new GoogleGenAI({ apiKey: process.env.API_KEY });
};

// 1. Image Generation (Nano Banana Pro)
export const generateImage = async (prompt: string, size: ImageSize): Promise<string> => {
  const ai = getAIClient();
  const response = await ai.models.generateContent({
    model: 'gemini-3-pro-image-preview',
    contents: { parts: [{ text: prompt }] },
    config: {
      imageConfig: {
        aspectRatio: "1:1",
        imageSize: size as any
      }
    }
  });

  for (const part of response.candidates[0].content.parts) {
    if (part.inlineData) {
      return `data:image/png;base64,${part.inlineData.data}`;
    }
  }
  throw new Error("No image data received from API");
};

// 2. Image Editing (Nano Banana Image Edit)
export const editImage = async (base64Image: string, mimeType: string, prompt: string): Promise<string> => {
  const ai = getAIClient();
  const response = await ai.models.generateContent({
    model: 'gemini-2.5-flash-image',
    contents: {
      parts: [
        { inlineData: { data: base64Image.split(',')[1], mimeType } },
        { text: prompt }
      ]
    }
  });

  for (const part of response.candidates[0].content.parts) {
    if (part.inlineData) {
      return `data:image/png;base64,${part.inlineData.data}`;
    }
  }
  throw new Error("No edited image data received from API");
};

// 3. Video Generation (Veo 3 & Animate)
export const generateVideo = async (
  prompt: string, 
  aspectRatio: AspectRatio, 
  initialImage?: { data: string, mimeType: string }
): Promise<string> => {
  const ai = getAIClient();
  
  const videoParams: any = {
    model: 'veo-3.1-fast-generate-preview',
    prompt,
    config: {
      numberOfVideos: 1,
      resolution: '720p',
      aspectRatio
    }
  };

  if (initialImage) {
    videoParams.image = {
      imageBytes: initialImage.data.split(',')[1],
      mimeType: initialImage.mimeType
    };
  }

  let operation = await ai.models.generateVideos(videoParams);

  while (!operation.done) {
    await new Promise(resolve => setTimeout(resolve, 10000));
    operation = await ai.operations.getVideosOperation({ operation: operation as any });
  }

  const downloadLink = (operation as any).response?.generatedVideos?.[0]?.video?.uri;
  if (!downloadLink) throw new Error("Video generation failed: No download link");

  const response = await fetch(`${downloadLink}&key=${process.env.API_KEY}`);
  const blob = await response.blob();
  return URL.createObjectURL(blob);
};

// 4. AI Voice Generator (Speech)
export const generateSpeech = async (text: string, tone: string): Promise<string> => {
  const ai = getAIClient();
  const voiceMap: Record<string, string> = {
    'Energetic': 'Kore',
    'Calm': 'Puck',
    'Dramatic': 'Fenrir',
    'Narrator': 'Charon',
    'YouTube Style': 'Zephyr'
  };

  const response = await ai.models.generateContent({
    model: "gemini-2.5-flash-preview-tts",
    contents: [{ parts: [{ text: `Tone: ${tone}. Text: ${text}` }] }],
    config: {
      responseModalities: [Modality.AUDIO],
      speechConfig: {
        voiceConfig: {
          prebuiltVoiceConfig: { voiceName: voiceMap[tone] || 'Kore' },
        },
      },
    },
  });

  const base64Audio = response.candidates?.[0]?.content?.parts?.[0]?.inlineData?.data;
  if (!base64Audio) throw new Error("No audio data received");
  
  return base64Audio;
};
