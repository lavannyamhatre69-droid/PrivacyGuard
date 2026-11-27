import { AnalysisRequest, AnalysisResponse } from '../types/detection';
import { runDeterministicDetection } from '../lib/detection/deterministic';
import { applyMasking } from '../lib/detection/masking';
import { calculateRiskAssessment } from '../lib/detection/risk';

/**
 * Service to execute text analysis through the backend API,
 * with automatic fallback to client-side deterministic engine if network is unavailable.
 */
export async function analyzeText(request: AnalysisRequest): Promise<AnalysisResponse> {
  const startTime = Date.now();

  try {
    const response = await fetch('/api/analyze', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify(request),
    });

    if (response.ok) {
      const data: AnalysisResponse = await response.json();
      return data;
    }

    // If server returned an error (e.g. 400 validation error or 429 rate limit)
    const errData = await response.json().catch(() => ({}));
    if (response.status === 400 || response.status === 429) {
      throw new Error(errData.error || `Server responded with status ${response.status}`);
    }

    // For 5xx errors, proceed to client fallback below
    console.warn('[AnalyzerService] Backend API returned 5xx, falling back to client-side engine.');
  } catch (networkError: any) {
    if (networkError.message && (networkError.message.includes('400') || networkError.message.includes('429') || networkError.message.includes('maximum permitted size'))) {
      throw networkError;
    }
    console.warn('[AnalyzerService] Network error contacting API, executing client-side engine:', networkError?.message);
  }

  // Client-side local deterministic fallback
  const text = request.text;
  const entities = runDeterministicDetection(text);
  const maskedText = applyMasking(text, entities, request.maskFormat || 'token', request.customReplacements);
  const riskAssessment = calculateRiskAssessment(entities);

  const processingTimeMs = Date.now() - startTime;
  const characters = text.length;
  const words = text.trim().split(/\s+/).filter(Boolean).length;
  const lines = text.split(/\r\n|\r|\n/).length;

  return {
    success: true,
    engineUsed: 'local-fallback',
    processingTimeMs,
    textStats: { characters, words, lines },
    entities,
    maskedText,
    riskAssessment,
    securityNotice: {
      zeroRetention: true,
      externalAIUsed: false,
      complianceNote: 'Processed via client-side local pattern engine (Offline / Resilient mode).',
    },
  };
}
