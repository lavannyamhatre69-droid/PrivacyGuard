import { RiskLevel } from './detection';

export interface SessionActivityEntry {
  id: string;
  timestamp: string;
  documentType: string;
  characterCount: number;
  entityCount: number;
  riskLevel: RiskLevel;
  riskScore: number;
  modeUsed: 'gemini-hybrid' | 'local-rule-engine' | 'local-fallback';
  actionTaken: 'analyzed' | 'redacted' | 'exported';
}

export interface SessionStatistics {
  documentsAnalyzed: number;
  totalEntitiesDetected: number;
  protectedDocuments: number;
  averageRiskScore: number;
  categoryCounts: Record<string, number>;
  activityLog: SessionActivityEntry[];
}
