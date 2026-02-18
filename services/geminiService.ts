import { GoogleGenAI } from "@google/genai";
import { LogEntry, AccessoryItem } from '../types';
import { ACCESSORY_INVENTORY } from '../constants';

const getAiClient = () => {
  // Safe check for environment variable
  const apiKey = process.env.API_KEY || '';
  if (!apiKey) {
    console.warn("API_KEY is missing. Gemini features will not work.");
    return null;
  }
  return new GoogleGenAI({ apiKey });
};

export const generateUsageReport = async (logs: LogEntry[]): Promise<string> => {
  const ai = getAiClient();
  if (!ai) return "API Key not configured. Unable to generate report.";

  const inventorySummary = ACCESSORY_INVENTORY.map(i => `${i.name}: ${i.totalQuantity} total`).join(', ');
  
  // Simplify logs for token efficiency
  const recentLogs = logs.slice(-50).map(l => ({
    date: l.date,
    user: l.userName,
    items: l.accessories
  }));

  const prompt = `
    You are an inventory manager assistant. 
    Here is the total inventory: ${inventorySummary}.
    Here are the recent usage logs: ${JSON.stringify(recentLogs)}.

    Please provide a concise analytical summary (max 3 paragraphs) covering:
    1. Which items are most frequently used?
    2. Are there any days where we nearly ran out of specific items?
    3. Any unusual patterns by specific developers?
    
    Format the response in clean Markdown.
  `;

  try {
    const response = await ai.models.generateContent({
      model: 'gemini-3-flash-preview',
      contents: prompt,
    });
    return response.text || "No insights generated.";
  } catch (error) {
    console.error("Gemini API Error:", error);
    return "Failed to generate report due to an API error.";
  }
};
