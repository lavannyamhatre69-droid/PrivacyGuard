/**
 * Core PII and Sensitive Data Types for PrivacyGuard AI
 */

export type PIICategory =
  | 'PERSON_NAME'
  | 'EMAIL_ADDRESS'
  | 'PHONE_NUMBER'
  | 'PHYSICAL_ADDRESS'
  | 'GOVERNMENT_ID'
  | 'FINANCIAL_IDENTIFIER'
  | 'DATE_OF_BIRTH'
  | 'IP_ADDRESS'
  | 'CREDENTIAL_SECRET'
  | 'MEDICAL_HEALTH'
  | 'OTHER_SENSITIVE';

export type RiskLevel = 'LOW' | 'MEDIUM' | 'HIGH';

export type DetectionSource = 'deterministic' | 'gemini_ai' | 'hybrid';

export type MaskingStyle = 'token' | 'redacted' | 'asterisk' | 'synthetic';

export interface DetectedEntity {
  id: string;
  category: PIICategory;
  value: string;
  start: number;
  end: number;
  confidence: number; // 0.0 - 1.0
  source: DetectionSource;
  explanation: string;
  selectedForMasking: boolean;
  replacementToken: string; // e.g. "[PERSON]", "[EMAIL]"
  riskContribution: RiskLevel;
}

export interface RiskCategoryBreakdown {
  category: PIICategory;
  count: number;
  riskLevel: RiskLevel;
  description: string;
}

export interface RiskAssessment {
  score: number; // 0 to 100
  level: RiskLevel;
  totalEntities: number;
  categoryBreakdown: RiskCategoryBreakdown[];
  primaryReasons: string[];
  recommendations: string[];
  calculatedAt: string;
  disclaimer: string;
}

export interface AnalysisRequest {
  text: string;
  mode?: 'hybrid' | 'local';
  maskFormat?: MaskingStyle;
  customReplacements?: Record<string, string>;
}

export interface AnalysisResponse {
  success: boolean;
  engineUsed: 'gemini-hybrid' | 'local-rule-engine' | 'local-fallback';
  processingTimeMs: number;
  textStats: {
    characters: number;
    words: number;
    lines: number;
  };
  entities: DetectedEntity[];
  maskedText: string;
  riskAssessment: RiskAssessment;
  securityNotice: {
    zeroRetention: boolean;
    externalAIUsed: boolean;
    complianceNote: string;
  };
  error?: string;
}

export interface SyntheticSample {
  id: string;
  title: string;
  category: string;
  description: string;
  content: string;
}
