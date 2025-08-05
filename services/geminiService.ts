
import { GoogleGenAI, Type, Chat, GenerateContentResponse } from "@google/genai";
import type { PowerSystemData, FaultAnalysisResult, ChatMessage } from '../types';
import { SystemStatus } from '../types';

const API_KEY = process.env.API_KEY;

if (!API_KEY) {
  throw new Error("API_KEY environment variable not set.");
}

const ai = new GoogleGenAI({ apiKey: API_KEY });

const faultAnalysisSchema = {
  type: Type.OBJECT,
  properties: {
    status: { 
      type: Type.STRING, 
      enum: ['NORMAL', 'WARNING', 'FAULT'],
      description: 'The overall status of the system.'
    },
    faultType: {
      type: Type.STRING,
      description: 'The specific type of fault detected, e.g., "Short Circuit", "Overload", "Line-to-Ground Fault", or "Normal Operation".'
    },
    explanation: {
      type: Type.STRING,
      description: 'A concise technical explanation of the detected state, its causes, and implications.'
    },
    affectedComponents: {
      type: Type.ARRAY,
      items: { type: Type.STRING },
      description: 'A list of power system components likely affected by the fault.'
    },
    recommendations: {
      type: Type.ARRAY,
      items: { type: Type.STRING },
      description: 'A list of actionable corrective actions and safety recommendations for technicians.'
    },
    statusSummary: {
      type: Type.STRING,
      description: 'A very brief, one-sentence summary of the system status.'
    }
  },
  required: ['status', 'faultType', 'explanation', 'affectedComponents', 'recommendations', 'statusSummary']
};


export const analyzeSystemData = async (data: PowerSystemData): Promise<FaultAnalysisResult> => {
  const model = 'gemini-2.5-flash';
  const prompt = `
    You are an expert AI for power system fault diagnosis. Your task is to analyze the provided sensor data from a medium-voltage (e.g., 13.8kV) distribution network and identify potential faults.
    
    Standard Operational Parameters:
    - Voltage: 13.8 kV (nominal). Deviations of +/- 5% are acceptable.
    - Current: Varies by load, but anything above 500A is a potential overload. A sudden, massive spike (e.g., > 2000A) indicates a short circuit.
    - Frequency: 60 Hz (nominal). Deviations of +/- 0.5 Hz are acceptable.
    - Power Factor: Should be above 0.85. Lower values indicate inefficiency.
    - Breaker Status: Should be 'CLOSED' for normal operation. 'OPEN' means it was manually opened. 'TRIPPED' indicates a protective relay action due to a fault.

    Analyze the following data:
    - Voltage: ${data.voltage} kV
    - Current: ${data.current} A
    - Frequency: ${data.frequency} Hz
    - Power Factor: ${data.powerFactor}
    - Breaker Status: ${data.breakerStatus}

    Based on this data, diagnose the system's health. Determine if there is a fault (like a short circuit, line-to-ground fault, open circuit, or overload), if the system is in a warning state, or if it is operating normally.

    Respond ONLY with a JSON object matching the provided schema. Be concise and clear.
  `;

  try {
    const response = await ai.models.generateContent({
      model: model,
      contents: prompt,
      config: {
        responseMimeType: "application/json",
        responseSchema: faultAnalysisSchema,
      }
    });
    
    const jsonText = response.text.trim();
    const result = JSON.parse(jsonText);
    
    // Ensure the status field is a valid enum value
    const status = result.status as SystemStatus;
    if (!Object.values(SystemStatus).includes(status)) {
        throw new Error(`Invalid status value received from API: ${status}`);
    }

    return { ...result, status };

  } catch (error) {
    console.error("Error analyzing system data with Gemini:", error);
    throw new Error("Failed to get analysis from AI. Please check your API key and network connection.");
  }
};


let chat: Chat | null = null;

const initializeChat = (): Chat => {
    if(!chat) {
        chat = ai.chats.create({
            model: 'gemini-2.5-flash',
            config: {
                systemInstruction: `You are an AI assistant specialized in power systems engineering. Answer questions clearly and concisely. You can explain concepts, suggest preventative measures, and discuss fault histories. When asked about fault history, present the data provided in a clear, readable format.`,
            },
        });
    }
    return chat;
}

export const getChatResponseStream = async (history: ChatMessage[], newQuestion: string) => {
    const currentChat = initializeChat();
    
    // For simplicity in this example, we don't pass the full history to the API
    // A more advanced implementation would manage history carefully.
    
    const response = await currentChat.sendMessageStream({ message: newQuestion });
    return response;
};