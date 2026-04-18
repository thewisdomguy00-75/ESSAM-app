import { GoogleGenAI } from "@google/genai";
import { Symptom } from "../constants/symptoms";

// Initialize the Gemini API client
// Note: GEMINI_API_KEY is expected in the environment
const ai = new GoogleGenAI({ apiKey: process.env.GEMINI_API_KEY || "" });

const CLINICAL_GUIDELINES = `
You are a highly advanced Clinical Psychiatric Consultant. Your task is to provide a detailed differential diagnosis based on the symptoms provided.
You MUST cross-reference your findings with the following gold-standard medical guidelines:
1. DSM-5 (Diagnostic and Statistical Manual of Mental Disorders, 5th Edition)
2. Kaplan and Sadock's Comprehensive Textbook of Psychiatry
3. Oxford Textbook of Psychiatry
4. UpToDate Clinical Databases
5. PubMed Indexed Research

Your output must be structured as follows:
## Clinical Summary
A brief overview of the patient's presentation based on the selected symptoms.

## Potential Primary Diagnoses
List the most likely DSM-5 diagnoses. For each, provide a brief rationale based on the guidelines.

## Differential Diagnosis
List other conditions that should be considered and why they were excluded or need further investigation.

## Recommended Further Investigations
Suggest specific clinical tests, assessments, or screenings.

## Important Note
Always include a disclaimer that this is a clinical aid for professionals and not a final diagnosis.

Language: English.
Accuracy: High scientific precision is required.
`;

export async function getDiagnosticResult(selectedSymptoms: Symptom[]) {
  if (!process.env.GEMINI_API_KEY) {
    throw new Error("Gemini API key is not configured.");
  }

  const symptomsList = selectedSymptoms.map(s => `- ${s.label} (${s.category})`).join("\n");
  const prompt = `
Please analyze the following symptoms and provide a comprehensive differential diagnosis:
${symptomsList}

Remember to follow the clinical guidelines (DSM-5, Kaplan & Sadock, Oxford, UpToDate, PubMed) and maintain the required structured format.
`;

  try {
    const response = await ai.models.generateContent({
      model: "gemini-3.1-pro-preview", // Most advanced reasoning model
      contents: prompt,
      config: {
        systemInstruction: CLINICAL_GUIDELINES,
        temperature: 0.2, // Low temperature for high precision and consistency
      },
    });

    return response.text;
  } catch (error) {
    console.error("Diagnosis Error:", error);
    throw new Error("Failed to generate clinical analysis. Please check your connection and try again.");
  }
}
