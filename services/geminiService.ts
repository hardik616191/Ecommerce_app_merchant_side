
import { GoogleGenAI } from "@google/genai";

/**
 * Service to handle AI-powered image editing using Gemini 2.5 Flash Image.
 * Allows merchants to modify product photos with simple text prompts.
 */
export const editProductImage = async (imageFile: File | string, prompt: string): Promise<string> => {
  const ai = new GoogleGenAI({ apiKey: process.env.API_KEY || '' });

  let base64Data: string;
  let mimeType: string = 'image/png';

  if (typeof imageFile === 'string') {
    // If it's a data URL
    const parts = imageFile.split(',');
    mimeType = parts[0].match(/:(.*?);/)?.[1] || 'image/png';
    base64Data = parts[1];
  } else {
    // If it's a File object
    const reader = new FileReader();
    base64Data = await new Promise((resolve, reject) => {
      reader.onload = () => resolve((reader.result as string).split(',')[1]);
      reader.onerror = reject;
      reader.readAsDataURL(imageFile);
    });
    mimeType = imageFile.type;
  }

  try {
    const response = await ai.models.generateContent({
      model: 'gemini-2.5-flash-image',
      contents: {
        parts: [
          {
            inlineData: {
              data: base64Data,
              mimeType: mimeType,
            },
          },
          {
            text: `Edit this image based on the following instruction: "${prompt}". Return only the edited image in high quality.`,
          },
        ],
      },
    });

    for (const part of response.candidates?.[0]?.content?.parts || []) {
      if (part.inlineData) {
        return `data:${part.inlineData.mimeType};base64,${part.inlineData.data}`;
      }
    }

    throw new Error("No image data returned from AI");
  } catch (error) {
    console.error("AI Image Edit Error:", error);
    throw error;
  }
};
