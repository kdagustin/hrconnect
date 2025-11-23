import { GoogleGenAI } from "@google/genai";

const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });

export const askGeminiAboutFile = async (fileName: string, fileType: string, question: string): Promise<string> => {
  try {
    const model = 'gemini-2.5-flash';
    
    const prompt = `
      You are an intelligent file assistant for an academic file organization system called "ScholaFile".
      The user is asking about a file named "${fileName}" (Type: ${fileType}).
      
      Since you cannot physically read the file content in this demo environment, 
      please simulate a helpful response based on what this type of academic document typically contains.
      
      User Question: "${question}"
      
      Provide a concise, professional answer useful for a teacher or administrator.
    `;

    const response = await ai.models.generateContent({
      model: model,
      contents: prompt,
    });

    return response.text || "I couldn't generate a response at this time.";
  } catch (error) {
    console.error("Gemini API Error:", error);
    return "Sorry, I encountered an error while trying to analyze that request. Please ensure your API Key is configured.";
  }
};
