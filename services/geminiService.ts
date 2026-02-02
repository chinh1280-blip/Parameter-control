import { GoogleGenAI } from "@google/genai";
import { AnyZoneData, ZoneId } from "../types";
import { ZONE_CONFIGS } from "../constants";

export const analyzeImage = async (
  base64Image: string, 
  zoneId: ZoneId, 
  modelName: string, 
  overrideApiKey?: string
): Promise<AnyZoneData> => {
  // Use override key if provided, otherwise fallback to environment variable
  const apiKey = overrideApiKey || process.env.API_KEY;
  
  if (!apiKey) {
    throw new Error("API Key is missing. Please configure it in Settings.");
  }

  const ai = new GoogleGenAI({ apiKey });
  const config = ZONE_CONFIGS[zoneId];

  try {
    const response = await ai.models.generateContent({
      model: modelName,
      contents: {
        parts: [
          {
            inlineData: {
              mimeType: "image/jpeg",
              data: base64Image,
            },
          },
          {
            text: "Extract data based on the provided layout instructions.",
          },
        ],
      },
      config: {
        systemInstruction: config.instruction,
        responseMimeType: "application/json",
        responseSchema: config.schema,
        temperature: 0.1, 
      },
    });

    const text = response.text;
    if (!text) throw new Error("No data returned from AI");

    const parsed = JSON.parse(text);
    return parsed;

  } catch (error) {
    console.error(`Gemini Vision Error (${zoneId}) with model ${modelName}:`, error);
    throw error;
  }
};