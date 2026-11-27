import { describe, it, expect } from 'vitest';
import { mergeDetections } from '../src/lib/detection/merger';
import { DetectedEntity } from '../src/types/detection';

describe('Entity Fusion & Overlap Resolution Engine', () => {
  it('should merge unique AI discoveries with deterministic entities', () => {
    const fullText = 'Doctor Robert Vance met patient Sarah Jenkins at clinic.';
    const deterministic: DetectedEntity[] = [
      {
        id: 'det-1',
        category: 'PERSON_NAME',
        value: 'Doctor Robert Vance',
        start: 0,
        end: 19,
        confidence: 0.88,
        source: 'deterministic',
        explanation: 'Title lead-in',
        selectedForMasking: true,
        replacementToken: '[PERSON]',
        riskContribution: 'LOW',
      },
    ];

    const aiEntities = [
      {
        category: 'PERSON_NAME' as const,
        value: 'Sarah Jenkins',
        start: 32,
        end: 45,
        explanation: 'Patient name contextually detected',
        confidence: 0.96,
      },
    ];

    const merged = mergeDetections(deterministic, aiEntities, fullText);

    expect(merged.length).toBe(2);
    expect(merged[0].value).toBe('Doctor Robert Vance');
    expect(merged[1].value).toBe('Sarah Jenkins');
    expect(merged[1].source).toBe('gemini_ai');
  });

  it('should fuse overlapping spans into a hybrid confirmed entity', () => {
    const fullText = 'Contact Sarah Jenkins at 415-555-0199.';
    const deterministic: DetectedEntity[] = [
      {
        id: 'det-1',
        category: 'PHONE_NUMBER',
        value: '415-555-0199',
        start: 25,
        end: 37,
        confidence: 0.92,
        source: 'deterministic',
        explanation: 'Phone pattern',
        selectedForMasking: true,
        replacementToken: '[PHONE]',
        riskContribution: 'MEDIUM',
      },
    ];

    // AI discovers the same phone span
    const aiEntities = [
      {
        category: 'PHONE_NUMBER' as const,
        value: '415-555-0199',
        start: 25,
        end: 37,
        explanation: 'Direct mobile phone',
        confidence: 0.95,
      },
    ];

    const merged = mergeDetections(deterministic, aiEntities, fullText);

    expect(merged.length).toBe(1);
    expect(merged[0].source).toBe('hybrid');
    expect(merged[0].explanation).toContain('AI context confirmed');
  });
});
