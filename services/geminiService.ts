import { GoogleGenAI, Type } from "@google/genai";
import type { Diagnosis } from '../types';

const DIAGNOSIS_SCHEMA = {
  type: Type.OBJECT,
  properties: {
    heartRate: {
      type: Type.STRING,
      description: "Estimated heart rate in beats per minute (e.g., '75 bpm'). If no clear heartbeat is detected, state 'Undetermined'."
    },
    rhythm: {
      type: Type.STRING,
      description: "Description of the heart rhythm (e.g., 'Regular sinus rhythm', 'Irregularly irregular'). If no clear heartbeat is detected, state 'Undetermined'."
    },
    murmurs: {
      type: Type.STRING,
      description: "Description of any detected heart murmurs, including timing, intensity, and location. 'None' if not present or if audio is unclear."
    },
    extraSounds: {
      type: Type.STRING,
      description: "Description of any extra heart sounds like S3, S4, clicks, or rubs. 'None' if not present. If the audio is not a heartbeat, briefly describe the sound heard (e.g., 'Speech detected', 'Static noise')."
    },
    probableDiagnosis: {
      type: Type.OBJECT,
      properties: {
        condition: {
          type: Type.STRING,
          description: "The most likely cardiac condition based on the sounds. If the audio is not a heartbeat, state 'Not a Heartbeat Recording'."
        },
        confidence: {
          type: Type.NUMBER,
          description: "A confidence score for the probable diagnosis, from 0.0 to 1.0. Use a low confidence if the audio quality is poor or if it's not a heartbeat."
        },
        explanation: {
          type: Type.STRING,
          description: "A detailed explanation for why this diagnosis is probable. If not a heartbeat, explain why (e.g., 'The audio contains human speech, not cardiac sounds.')."
        },
      },
      required: ["condition", "confidence", "explanation"]
    },
    potentialConditions: {
      type: Type.ARRAY,
      items: {
        type: Type.OBJECT,
        properties: {
          condition: {
            type: Type.STRING,
            description: "A potential differential diagnosis."
          },
          description: {
            type: Type.STRING,
            description: "A brief description of this potential condition and why it's considered."
          },
        },
        required: ["condition", "description"]
      }
    },
    disclaimer: {
      type: Type.STRING,
      description: "A mandatory disclaimer stating this is an AI analysis and not a substitute for professional medical advice."
    }
  },
  required: ["heartRate", "rhythm", "murmurs", "extraSounds", "probableDiagnosis", "potentialConditions", "disclaimer"]
};

// Helper function to convert File to a GoogleGenerativeAI.Part
async function fileToGenerativePart(file: File) {
  const base64EncodedDataPromise = new Promise<string>((resolve) => {
    const reader = new FileReader();
    reader.onloadend = () => {
      if (typeof reader.result === 'string') {
        resolve(reader.result.split(',')[1]);
      } else {
        // Handle ArrayBuffer case if necessary, though for audio it's usually data URL
        resolve('');
      }
    };
    reader.readAsDataURL(file);
  });
  const data = await base64EncodedDataPromise;
  return {
    inlineData: {
      mimeType: file.type,
      data,
    },
  };
}

export const analyzeHeartbeat = async (file: File): Promise<Diagnosis> => {
  if (!process.env.API_KEY) {
    throw new Error("API_KEY environment variable not set");
  }

  try {
    const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });
    const audioPart = await fileToGenerativePart(file);

    const prompt = `You are an expert cardiologist AI. Analyze the provided heartbeat audio file. If the file does not contain heartbeat sounds, indicate that clearly in your analysis. Provide a detailed potential diagnosis based on the audio. Your response must be a valid JSON object that adheres to the provided schema.`;
    
    const textPart = { text: prompt };

    const response = await ai.models.generateContent({
      model: "gemini-2.5-pro",
      contents: { parts: [textPart, audioPart] },
      config: {
        responseMimeType: "application/json",
        responseSchema: DIAGNOSIS_SCHEMA,
      },
    });

    const jsonText = response.text.trim();
    const diagnosisData = JSON.parse(jsonText);
    
    // Ensure the disclaimer is always present and correct
    diagnosisData.disclaimer = "This AI-generated analysis is for informational purposes only and is not a substitute for professional medical advice, diagnosis, or treatment. Always seek the advice of your physician or other qualified health provider with any questions you may have regarding a medical condition.";
    
    return diagnosisData as Diagnosis;

  } catch (error) {
    console.error("Error analyzing heartbeat:", error);
    if (error instanceof Error) {
        throw new Error(`Failed to get diagnosis from AI: ${error.message}`);
    }
    throw new Error("An unknown error occurred during AI analysis.");
  }
};