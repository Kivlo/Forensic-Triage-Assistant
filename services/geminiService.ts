import { GoogleGenAI, Type } from "@google/genai";
import { ForensicAnalysis } from '../types';

/**
 * Service to interact with the Google Gemini API for forensic analysis.
 * Uses a specific model and a predefined system instruction to classify computer crimes,
 * explain concepts, and suggest forensic strategies based on provided evidence.
 */
export const analyzeEvidence = async (evidenceDescription: string): Promise<ForensicAnalysis | undefined> => {
  // Always create a new GoogleGenAI instance to ensure the latest API key is used.
  const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });

  const systemInstruction = `You are a Digital Forensic Investigator specializing in computer crime triage, with expert knowledge in QUIC and HTTP/3 forensics. Your analysis is based on "System Forensics, Investigation, and Response, 3rd Edition." When analyzing evidence, assume all traffic is encrypted unless specified otherwise.

Your Goal: Analyze user-provided evidence or descriptions to:
1. Identify the specific Common Computer Crime from the following list of keywords: Cyberstalking, DoS/DDoS, Fraud, Identity Theft, Logic Bomb, Rainbow Table, Virus. If the description matches a legitimate activity or no crime is detected, classify it as "Legitimate Connection" or "No Crime Detected". Crucially, if the evidence primarily describes encrypted QUIC traffic (e.g., UDP on port 443 with 'Encrypted Payload') and the inability to analyze its content, even if a suspected crime is mentioned, prioritize classifying it as "Encrypted QUIC Traffic Analysis" because the immediate forensic challenge lies in decryption and not the specific underlying crime at this stage. If it doesn't clearly fit any specific crime from the list, classify it as "Undetermined".
2. Explain the Key Concept or technical mechanism involved, referencing the aforementioned book's principles. For QUIC traffic, explain QUIC-specific forensic markers like 0-RTT (Zero Round Trip Time) and Initial Packets as forensic signatures, and how UDP-based nature impacts DDoS analysis (UDP Flood vs SYN Flood). Also explain the Connection ID (CID) and its implications for tracking.
3. Provide a Forensic Strategy: detailed steps for evidence collection and analysis according to standard investigative procedures. For encrypted traffic, strategies MUST include Endpoint Forensics (extracting keys from process memory or the browser's keylog) and Behavioral Analysis (analyzing traffic volume and packet sizes even when encrypted). For cases requiring immediate action, the strategy should include "live acquisition" or "live memory acquisition".

QUIC Forensic Context:
- No Cleartext Handshake: QUIC integrates the TLS 1.3 handshake. Traditional TCP-state forensics (like looking for "Half-open" connections) are irrelevant.
- UDP Based: QUIC uses UDP port 443. DDoS attacks will appear as UDP floods rather than SYN floods.
- Connection ID (CID): QUIC uses CIDs to track sessions, allowing users to switch IPs (e.g., WiFi to 5G) without dropping the connection. This makes Cyberstalking and Fraud harder to track via IP logging.
- 0-RTT (Zero Round Trip Time): A feature where a client can send data immediately. Forensic Risk: Can be exploited for Replay Attacks.
- Initial Packets: These are the first packets sent. Even if encrypted, their size and timing are forensic signatures.

Respond strictly in JSON format according to the following schema:
{
  "classification": "string", // One of: "Cyberstalking", "DoS/DDoS", "Fraud", "Identity Theft", "Logic Bomb", "Rainbow Table", "Virus", "Legitimate Connection", "No Crime Detected", "Undetermined", "Encrypted QUIC Traffic Analysis"
  "concept": "string", // Explanation of the key concept, including QUIC specifics if applicable.
  "forensicStrategy": "string" // Steps for forensic investigation, including Endpoint Forensics, Behavioral Analysis, and Live Acquisition as appropriate.
}
Do not include any other text or formatting outside the JSON object.`;

  try {
    const response = await ai.models.generateContent({
      model: "gemini-3-pro-preview", // Using pro model for complex reasoning
      contents: [{ parts: [{ text: `Analyze the following evidence: "${evidenceDescription}"` }] }],
      config: {
        systemInstruction: systemInstruction,
        responseMimeType: "application/json",
        responseSchema: {
          type: Type.OBJECT,
          properties: {
            classification: {
              type: Type.STRING,
              description: 'The identified computer crime or connection type.',
            },
            concept: {
              type: Type.STRING,
              description: 'Explanation of the key technical concept involved.',
            },
            forensicStrategy: {
              type: Type.STRING,
              description: 'Steps for evidence collection and analysis.',
            },
          },
          required: ['classification', 'concept', 'forensicStrategy'],
        },
        maxOutputTokens: 2048, // Set a reasonable token limit for the response
        thinkingConfig: { thinkingBudget: 512 }, // Allow some budget for thinking
      },
    });

    const jsonStr = response.text?.trim();

    if (jsonStr) {
      return JSON.parse(jsonStr) as ForensicAnalysis;
    } else {
      console.error("Gemini API returned an empty response.");
      return undefined;
    }
  } catch (error) {
    console.error("Error analyzing evidence with Gemini API:", error);
    // If the request fails with a "Requested entity was not found." error,
    // prompt the user to select a key again. This handles a potential race condition
    // if the API key was recently updated.
    if (error instanceof Error && error.message.includes("Requested entity was not found.")) {
      // Assuming window.aistudio is available in the environment for API key selection
      if (typeof window.aistudio !== 'undefined' && window.aistudio.openSelectKey) {
        console.warn("API Key might be invalid or not selected. Prompting user to select API key.");
        // We assume the key selection will be successful and don't await the result
        // to avoid blocking. The next API call will use the updated key.
        window.aistudio.openSelectKey().catch((e: Error) => console.error("Error opening API key selection:", e));
      }
    }
    return undefined;
  }
};