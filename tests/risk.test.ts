import { describe, it, expect } from 'vitest';
import { calculateRiskAssessment } from '../src/lib/detection/risk';
import { DetectedEntity } from '../src/types/detection';

describe('Risk Assessment Scoring Algorithm', () => {
  it('should assign a score of 0 and LOW level when no entities are detected', () => {
    const assessment = calculateRiskAssessment([]);

    expect(assessment.score).toBe(0);
    expect(assessment.level).toBe('LOW');
    expect(assessment.totalEntities).toBe(0);
    expect(assessment.categoryBreakdown).toHaveLength(0);
    expect(assessment.disclaimer).toContain('not a formal legal, HIPAA, GDPR, or PCI-DSS certification');
  });

  it('should classify critical credentials and financial data as HIGH risk', () => {
    const criticalEntities: DetectedEntity[] = [
      {
        id: '1',
        category: 'CREDENTIAL_SECRET',
        value: 'AKIAIOSFODNN7EXAMPLE',
        start: 0,
        end: 20,
        confidence: 0.99,
        source: 'deterministic',
        explanation: 'AWS Key',
        selectedForMasking: true,
        replacementToken: '[SECRET]',
        riskContribution: 'HIGH',
      },
      {
        id: '2',
        category: 'FINANCIAL_IDENTIFIER',
        value: '4532 0156 8921 4412',
        start: 30,
        end: 49,
        confidence: 0.98,
        source: 'deterministic',
        explanation: 'Credit card',
        selectedForMasking: true,
        replacementToken: '[FINANCIAL]',
        riskContribution: 'HIGH',
      },
    ];

    const assessment = calculateRiskAssessment(criticalEntities);

    expect(assessment.level).toBe('HIGH');
    expect(assessment.score).toBeGreaterThanOrEqual(65);
    expect(assessment.primaryReasons.some((r) => r.includes('secrets or API credentials'))).toBe(true);
    expect(assessment.recommendations.some((r) => r.includes('Rotate any API keys'))).toBe(true);
  });

  it('should scale and cap normalized risk score between 0 and 100', () => {
    // Generate many entities
    const manyEntities: DetectedEntity[] = Array.from({ length: 25 }, (_, i) => ({
      id: `id-${i}`,
      category: 'FINANCIAL_IDENTIFIER',
      value: `453201568921441${i % 10}`,
      start: i * 20,
      end: i * 20 + 16,
      confidence: 0.95,
      source: 'deterministic',
      explanation: 'Card',
      selectedForMasking: true,
      replacementToken: '[CARD]',
      riskContribution: 'HIGH',
    }));

    const assessment = calculateRiskAssessment(manyEntities);

    expect(assessment.score).toBe(100);
    expect(assessment.score).toBeLessThanOrEqual(100);
    expect(assessment.level).toBe('HIGH');
  });

  it('should classify minor contact identifiers as LOW or MEDIUM risk', () => {
    const minorEntities: DetectedEntity[] = [
      {
        id: '1',
        category: 'PERSON_NAME',
        value: 'Alice Smith',
        start: 0,
        end: 11,
        confidence: 0.9,
        source: 'deterministic',
        explanation: 'Name',
        selectedForMasking: true,
        replacementToken: '[PERSON]',
        riskContribution: 'LOW',
      },
    ];

    const assessment = calculateRiskAssessment(minorEntities);

    expect(assessment.level).toBe('LOW');
    expect(assessment.score).toBeLessThan(25);
  });
});
