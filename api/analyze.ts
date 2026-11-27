import dotenv from 'dotenv';
dotenv.config({ path: '.env.local' });
dotenv.config({ path: '.env' });

import { runDeterministicDetection } from '../src/lib/detection/deterministic';
import { analyzeWithGemini } from '../src/lib/detection/gemini';
import { mergeDetections } from '../src/lib/detection/merger';
import { applyMasking } from '../src/lib/detection/masking';
import { calculateRiskAssessment } from '../src/lib/detection/risk';
import { analyzeRequestSchema } from '../src/lib/validation/schemas';
import { AnalysisResponse, DetectedEntity } from '../src/types/detection';

// Simple in-memory rate limiter for abuse protection (30 requests/min per IP)
const rateLimitMap = new Map<string, { count: number; expiresAt: number }>();

function checkRateLimit(ip: string): boolean {
  const now = Date.now();
  const windowMs = 60 * 1000;
  const maxRequests = 40;

  const record = rateLimitMap.get(ip);
  if (!record || record.expiresAt < now) {
    rateLimitMap.set(ip, { count: 1, expiresAt: now + windowMs });
    return true;
  }

  if (record.count >= maxRequests) {
    return false;
  }

  record.count += 1;
  return true;
}

export default async function handler(req: any, res: any) {
  const startTime = Date.now();

  // Set secure headers
  res.setHeader('X-Content-Type-Options', 'nosniff');
  res.setHeader('X-Frame-Options', 'DENY');
  res.setHeader('Referrer-Policy', 'strict-origin-when-cross-origin');
  res.setHeader('Access-Control-Allow-Origin', '*');
  res.setHeader('Access-Control-Allow-Methods', 'POST, OPTIONS');
  res.setHeader('Access-Control-Allow-Headers', 'Content-Type, Authorization');

  if (req.method === 'OPTIONS') {
    return res.status(200).end();
  }

  if (req.method !== 'POST') {
    return res.status(405).json({
      success: false,
      error: 'Method Not Allowed. Only POST is accepted.',
    });
  }

  // Rate limiting check
  const clientIp =
    req.headers['x-forwarded-for']?.toString().split(',')[0].trim() ||
    req.socket?.remoteAddress ||
    '127.0.0.1';

  if (!checkRateLimit(clientIp)) {
    return res.status(429).json({
      success: false,
      error: 'Rate limit exceeded. Maximum 40 requests per minute allowed.',
    });
  }

  // Parse and validate request body
  const body = typeof req.body === 'string' ? JSON.parse(req.body) : req.body;
  const validation = analyzeRequestSchema.safeParse(body);

  if (!validation.success) {
    const errorDetails = validation.error.errors.map((e) => e.message).join('; ');
    return res.status(400).json({
      success: false,
      error: errorDetails || 'Invalid request payload format or bounds.',
    });
  }

  const { text, mode, maskFormat, customReplacements } = validation.data;

  // Compute text statistics
  const characters = text.length;
  const words = text.trim().split(/\s+/).filter(Boolean).length;
  const lines = text.split(/\r\n|\r|\n/).length;

  let engineUsed: 'gemini-hybrid' | 'local-rule-engine' | 'local-fallback' = 'local-rule-engine';
  let entities: DetectedEntity[] = [];

  try {
    // 1. Always run deterministic detection first
    const deterministicEntities = runDeterministicDetection(text);

    // 2. Check for Gemini integration
    const geminiKey = process.env.GEMINI_API_KEY;
    const modelName = process.env.GEMINI_MODEL || 'gemini-3.5-flash-lite';

    if (mode === 'hybrid' && geminiKey && geminiKey.trim() !== '' && geminiKey !== 'your_gemini_api_key_here') {
      try {
        const aiResults = await analyzeWithGemini(text, geminiKey, modelName);
        entities = mergeDetections(deterministicEntities, aiResults, text);
        engineUsed = 'gemini-hybrid';
      } catch (geminiError: any) {
        // Fallback to deterministic results gracefully
        console.warn('[PrivacyGuard API] Gemini call failed, falling back to local engine:', geminiError?.message);
        entities = deterministicEntities;
        engineUsed = 'local-fallback';
      }
    } else {
      entities = deterministicEntities;
      engineUsed = 'local-rule-engine';
    }

    // 3. Apply masking
    const maskedText = applyMasking(text, entities, maskFormat, customReplacements);

    // 4. Calculate comprehensive risk assessment
    const riskAssessment = calculateRiskAssessment(entities);

    const processingTimeMs = Date.now() - startTime;

    // Secure logging: Never log the submitted text or values!
    console.log(
      `[PrivacyGuard] Request processed: { chars: ${characters}, entities: ${entities.length}, engine: "${engineUsed}", durationMs: ${processingTimeMs} }`
    );

    const responsePayload: AnalysisResponse = {
      success: true,
      engineUsed,
      processingTimeMs,
      textStats: { characters, words, lines },
      entities,
      maskedText,
      riskAssessment,
      securityNotice: {
        zeroRetention: true,
        externalAIUsed: engineUsed === 'gemini-hybrid',
        complianceNote:
          'Data is processed in-memory and not stored. External AI processing was ' +
          (engineUsed === 'gemini-hybrid' ? 'utilized via Google Gemini API.' : 'not used (local rule engine).'),
      },
    };

    return res.status(200).json(responsePayload);
  } catch (error: any) {
    console.error('[PrivacyGuard API Error]', error?.message || 'Internal analysis error');
    return res.status(500).json({
      success: false,
      error: 'An internal server error occurred while processing the analysis.',
    });
  }
}
