import { GoogleGenAI } from '@google/genai';
import { PIICategory } from '../../types/detection';
import { geminiResponseSchema } from '../validation/schemas';

interface RawAIEntity {
  category: PIICategory;
  value: string;
  explanation?: string;
  confidence?: number;
}

/**
 * Invokes Google Gemini API using the official @google/genai SDK
 * to identify contextual PII that cannot be captured cleanly by pure regex.
 */
export async function analyzeWithGemini(
  text: string,
  apiKey: string,
  modelName: string = 'gemini-3.5-flash-lite'
): Promise<RawAIEntity[]> {
  if (!apiKey || !apiKey.trim()) {
    throw new Error('Gemini API key is not configured.');
  }

  const client = new GoogleGenAI({ apiKey });

  const systemInstruction = `You are an expert cybersecurity and data privacy auditor specialized in detecting Personally Identifiable Information (PII) and sensitive data.
Analyze the provided text and identify:
1. Full names of real or individual persons (category: "PERSON_NAME")
2. Physical residential or office street addresses (category: "PHYSICAL_ADDRESS")
3. Passwords, API keys, private tokens, or secrets (category: "CREDENTIAL_SECRET")
4. Medical conditions, clinical diagnoses, or prescription drugs tied to a patient (category: "MEDICAL_HEALTH")
5. Specific dates of birth (category: "DATE_OF_BIRTH")
6. Government IDs, SSN, passports, driver licenses (category: "GOVERNMENT_ID")
7. Bank accounts, credit cards, routing codes, IBAN (category: "FINANCIAL_IDENTIFIER")
8. Phone numbers (category: "PHONE_NUMBER")
9. Email addresses (category: "EMAIL_ADDRESS")
10. IP addresses (category: "IP_ADDRESS")

RULES:
- Return ONLY a JSON array matching the schema:
[
  {
    "category": "PERSON_NAME" | "PHYSICAL_ADDRESS" | "CREDENTIAL_SECRET" | "MEDICAL_HEALTH" | "DATE_OF_BIRTH" | "GOVERNMENT_ID" | "FINANCIAL_IDENTIFIER" | "PHONE_NUMBER" | "EMAIL_ADDRESS" | "IP_ADDRESS" | "OTHER_SENSITIVE",
    "value": "<exact substring from original text>",
    "explanation": "<concise reason why this is sensitive>",
    "confidence": 0.95
  }
]
- Do NOT invent or hallucinate entities that are not present verbatim in the text.
- Do NOT include generic brand names, software libraries, or general nouns as person names.
- Output raw JSON only. No markdown formatting, no code block backticks.`;

  try {
    const response = await client.models.generateContent({
      model: modelName,
      contents: [
        {
          role: 'user',
          parts: [
            { text: `${systemInstruction}\n\nTEXT TO ANALYZE:\n${text}` }
          ]
        }
      ],
      config: {
        responseMimeType: 'application/json',
        temperature: 0.1,
      },
    });

    const responseText = response.text || '';
    if (!responseText.trim()) {
      return [];
    }

    // Strip markdown fences if present
    let cleanJson = responseText.trim();
    if (cleanJson.startsWith('```')) {
      cleanJson = cleanJson.replace(/^```(?:json)?\s*/i, '').replace(/\s*```$/i, '').trim();
    }

    // Parse JSON safely
    const parsed = JSON.parse(cleanJson);
    const validated = geminiResponseSchema.safeParse(parsed);

    if (validated.success) {
      return validated.data;
    } else {
      // If validation fails slightly (e.g. extra fields), extract valid objects
      if (Array.isArray(parsed)) {
        return parsed
          .filter((item) => item && typeof item.value === 'string' && typeof item.category === 'string')
          .map((item) => ({
            category: item.category as PIICategory,
            value: item.value,
            explanation: item.explanation || 'Contextually detected by Gemini AI',
            confidence: typeof item.confidence === 'number' ? item.confidence : 0.9,
          }));
      }
      return [];
    }
  } catch (error: any) {
    // Never leak raw input in error logs
    console.error('[Gemini API Client Error]', error?.message || 'Failed to call Gemini model');
    throw error;
  }
}
