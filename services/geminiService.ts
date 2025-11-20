import { GoogleGenAI, Type } from "@google/genai";
import { AnalysisResult } from "../types";

// Initialize the Gemini client
// Note: API key must be provided via process.env.API_KEY
const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });

/**
 * Analyzes an image to provide composition and editing advice.
 */
export const analyzePhoto = async (base64Image: string, mimeType: string): Promise<AnalysisResult> => {
  try {
    const response = await ai.models.generateContent({
      model: "gemini-2.5-flash",
      contents: {
        parts: [
          {
            inlineData: {
              mimeType: mimeType,
              data: base64Image,
            },
          },
          {
            text: `You are a world-class photography mentor and editor. Analyze this image.
            Provide a composition score (0-100).
            Give a concise professional critique (2 sentences max).
            Give specific recommendation on how to crop this image for better impact.
            Give specific recommendation on color grading or lighting adjustments.
            List 3-5 technical keywords describing the shot (e.g., "High Contrast", "Rule of Thirds").
            `
          }
        ]
      },
      config: {
        responseMimeType: "application/json",
        responseSchema: {
          type: Type.OBJECT,
          properties: {
            compositionScore: { type: Type.NUMBER },
            critique: { type: Type.STRING },
            cropRecommendation: { type: Type.STRING },
            editingRecommendation: { type: Type.STRING },
            technicalTags: {
              type: Type.ARRAY,
              items: { type: Type.STRING }
            }
          },
          required: ["compositionScore", "critique", "cropRecommendation", "editingRecommendation", "technicalTags"]
        }
      }
    });

    if (response.text) {
      return JSON.parse(response.text) as AnalysisResult;
    }
    throw new Error("No analysis data returned");
  } catch (error) {
    console.error("Analysis failed:", error);
    throw error;
  }
};

/**
 * Generates an edited version of the image based on a prompt.
 */
export const generateEditedImage = async (base64Image: string, mimeType: string, prompt: string): Promise<string> => {
  try {
    const response = await ai.models.generateContent({
      model: "gemini-2.5-flash-image",
      contents: {
        parts: [
          {
            inlineData: {
              mimeType: mimeType,
              data: base64Image,
            },
          },
          {
            text: `Act as a professional photo editor. Edit this image according to the following instruction: ${prompt}. Return the image in the same aspect ratio.`
          }
        ]
      }
    });

    // Find the image part in the response
    for (const candidate of response.candidates || []) {
      for (const part of candidate.content.parts) {
        if (part.inlineData && part.inlineData.data) {
          return part.inlineData.data;
        }
      }
    }

    throw new Error("No image generated");
  } catch (error) {
    console.error("Editing failed:", error);
    throw error;
  }
};