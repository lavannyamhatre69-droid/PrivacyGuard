import { DetectedEntity, PIICategory, RiskAssessment, RiskCategoryBreakdown, RiskLevel } from '../../types/detection';

const CATEGORY_WEIGHTS: Record<PIICategory, { weight: number; defaultRisk: RiskLevel; label: string }> = {
  CREDENTIAL_SECRET: { weight: 35, defaultRisk: 'HIGH', label: 'Secrets & API Credentials' },
  FINANCIAL_IDENTIFIER: { weight: 30, defaultRisk: 'HIGH', label: 'Financial & Card Identifiers' },
  GOVERNMENT_ID: { weight: 30, defaultRisk: 'HIGH', label: 'Government & National IDs' },
  MEDICAL_HEALTH: { weight: 20, defaultRisk: 'MEDIUM', label: 'Medical & Health Information' },
  PHYSICAL_ADDRESS: { weight: 15, defaultRisk: 'MEDIUM', label: 'Physical Addresses' },
  PHONE_NUMBER: { weight: 15, defaultRisk: 'MEDIUM', label: 'Phone Numbers' },
  DATE_OF_BIRTH: { weight: 12, defaultRisk: 'MEDIUM', label: 'Dates of Birth' },
  IP_ADDRESS: { weight: 10, defaultRisk: 'LOW', label: 'IP & Network Identifiers' },
  EMAIL_ADDRESS: { weight: 8, defaultRisk: 'LOW', label: 'Email Addresses' },
  PERSON_NAME: { weight: 6, defaultRisk: 'LOW', label: 'Individual Names' },
  OTHER_SENSITIVE: { weight: 10, defaultRisk: 'MEDIUM', label: 'Other Sensitive Identifiers' },
};

/**
 * Calculates a comprehensive privacy risk assessment based on detected entities.
 */
export function calculateRiskAssessment(entities: DetectedEntity[]): RiskAssessment {
  if (entities.length === 0) {
    return {
      score: 0,
      level: 'LOW',
      totalEntities: 0,
      categoryBreakdown: [],
      primaryReasons: ['No sensitive Personally Identifiable Information (PII) or credentials detected in submitted text.'],
      recommendations: ['Text appears safe for general sharing. Periodically re-verify if external data sources are updated.'],
      calculatedAt: new Date().toISOString(),
      disclaimer: 'PrivacyGuard AI risk score is an application-defined privacy indicator designed for data minimization. It is not a formal legal, HIPAA, GDPR, or PCI-DSS certification.',
    };
  }

  // Aggregate category counts
  const categoryMap = new Map<PIICategory, number>();
  for (const entity of entities) {
    categoryMap.set(entity.category, (categoryMap.get(entity.category) || 0) + 1);
  }

  // Compute weighted raw score
  let rawScore = 0;
  categoryMap.forEach((count, category) => {
    const meta = CATEGORY_WEIGHTS[category] || { weight: 10, defaultRisk: 'MEDIUM', label: category };
    // Sub-linear scaling for repeated entities in the same category
    const scaledCountFactor = Math.min(count, 5) + Math.max(0, count - 5) * 0.2;
    rawScore += meta.weight * scaledCountFactor;
  });

  // Normalize score between 0 and 100
  const normalizedScore = Math.min(Math.round(rawScore), 100);

  // Determine overall risk level
  let level: RiskLevel = 'LOW';
  if (normalizedScore >= 65 || categoryMap.has('CREDENTIAL_SECRET') || categoryMap.has('FINANCIAL_IDENTIFIER') || categoryMap.has('GOVERNMENT_ID')) {
    level = 'HIGH';
  } else if (normalizedScore >= 25 || entities.length >= 3) {
    level = 'MEDIUM';
  }

  // Generate category breakdown
  const categoryBreakdown: RiskCategoryBreakdown[] = [];
  categoryMap.forEach((count, category) => {
    const meta = CATEGORY_WEIGHTS[category] || { defaultRisk: 'MEDIUM', label: category };
    categoryBreakdown.push({
      category,
      count,
      riskLevel: meta.defaultRisk,
      description: `${count} occurrence${count > 1 ? 's' : ''} of ${meta.label}`,
    });
  });

  // Sort breakdown by risk severity (HIGH -> MEDIUM -> LOW)
  const severityOrder: Record<RiskLevel, number> = { HIGH: 3, MEDIUM: 2, LOW: 1 };
  categoryBreakdown.sort((a, b) => severityOrder[b.riskLevel] - severityOrder[a.riskLevel]);

  // Primary reasons
  const primaryReasons: string[] = [];
  if (categoryMap.has('CREDENTIAL_SECRET')) {
    primaryReasons.push('Contains active secrets or API credentials that could grant unauthorized system access.');
  }
  if (categoryMap.has('FINANCIAL_IDENTIFIER')) {
    primaryReasons.push('Contains payment card or bank account identifiers subject to financial fraud risks.');
  }
  if (categoryMap.has('GOVERNMENT_ID')) {
    primaryReasons.push('Contains national or government ID numbers (e.g. SSN) posing critical identity theft exposure.');
  }
  if (categoryMap.has('PHYSICAL_ADDRESS') || categoryMap.has('PHONE_NUMBER')) {
    primaryReasons.push('Contains direct personal contact or location data enabling targeted social engineering.');
  }
  if (categoryMap.has('EMAIL_ADDRESS') || categoryMap.has('PERSON_NAME')) {
    primaryReasons.push('Contains direct individual names and communication endpoints.');
  }
  if (primaryReasons.length === 0) {
    primaryReasons.push(`Identified ${entities.length} sensitive data entities in submitted content.`);
  }

  // Recommendations
  const recommendations: string[] = [];
  recommendations.push('Apply redaction tokens or asterisks to sensitive spans prior to external sharing or prompt submission.');
  if (categoryMap.has('CREDENTIAL_SECRET')) {
    recommendations.push('CRITICAL: Rotate any API keys or secrets immediately if this text was already logged or shared publicly.');
  }
  if (categoryMap.has('FINANCIAL_IDENTIFIER') || categoryMap.has('GOVERNMENT_ID')) {
    recommendations.push('Review strict data minimization policies before transmitting financial or government identifiers.');
  }
  recommendations.push('Export the sanitized text to ensure clean clipboard paste.');

  return {
    score: normalizedScore,
    level,
    totalEntities: entities.length,
    categoryBreakdown,
    primaryReasons,
    recommendations,
    calculatedAt: new Date().toISOString(),
    disclaimer: 'PrivacyGuard AI risk score is an application-defined privacy indicator designed for data minimization. It is not a formal legal, HIPAA, GDPR, or PCI-DSS certification.',
  };
}
