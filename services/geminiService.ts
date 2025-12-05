import { GoogleGenAI } from "@google/genai";
import { ImageSize } from "../types";

const apiKey = process.env.API_KEY || '';
const ai = new GoogleGenAI({ apiKey });

export const generateMarketingImage = async (prompt: string, size: ImageSize): Promise<string> => {
  if (!apiKey) {
    throw new Error("API Key is missing. Please set process.env.API_KEY.");
  }

  try {
    const model = 'gemini-3-pro-image-preview';
    
    const response = await ai.models.generateContent({
      model: model,
      contents: {
        parts: [{ text: prompt }]
      },
      config: {
        imageConfig: {
          imageSize: size,
          aspectRatio: "1:1"
        }
      }
    });

    if (response.candidates && response.candidates.length > 0) {
      for (const part of response.candidates[0].content.parts) {
        if (part.inlineData && part.inlineData.data) {
          return `data:${part.inlineData.mimeType || 'image/png'};base64,${part.inlineData.data}`;
        }
      }
    }
    
    throw new Error("No image data returned from Gemini.");
  } catch (error) {
    console.error("Gemini API Error:", error);
    throw error;
  }
};

export const getStrategicAdvice = async (userQuery: string, gameContext: string): Promise<string> => {
  if (!apiKey) {
    throw new Error("API Key is missing.");
  }

  try {
    // gemini-3-pro-preview with thinking mode for complex strategy
    const model = 'gemini-3-pro-preview';

    const response = await ai.models.generateContent({
      model: model,
      contents: `Du bist eine zynische, machiavellistische Unternehmensberater-KI für ein dunkles Satire-Ressourcenmanagement-Spiel namens "IBsolution 2026". 
      Der Spieler leitet ein deutsches Softwareunternehmen.
      
      Aktueller Spielstatus Kontext:
      ${gameContext}

      Benutzeranfrage: "${userQuery}"

      Gib strategische Ratschläge, die hilfreich sind, aber in Corporate Buzzwords formuliert sind, mit einer leichten Verachtung für "Human Resources" und einer profitmaximierenden Logik. Antworte auf Deutsch.`,
      config: {
        thinkingConfig: {
          thinkingBudget: 32768 // Max thinking for gemini-3-pro
        }
        // maxOutputTokens is intentionally NOT set to allow full thinking output + response
      }
    });

    return response.text || "Der Berater schweigt. Versuchen Sie es erneut.";
  } catch (error) {
    console.error("Gemini Thinking Error:", error);
    return "Der Corporate Mainframe ist nicht erreichbar. (API Fehler)";
  }
};