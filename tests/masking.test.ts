import { describe, it, expect } from 'vitest';
import { applyMasking } from '../src/lib/detection/masking';
import { DetectedEntity } from '../src/types/detection';

describe('Data Masking & Redaction Engine', () => {
  const original = 'Contact John at john.doe@example.com or call 415-555-0199 for help.';
  const mockEntities: DetectedEntity[] = [
    {
      id: '1',
      category: 'PERSON_NAME',
      value: 'John',
      start: 8,
      end: 12,
      confidence: 0.95,
      source: 'gemini_ai',
      explanation: 'Person name',
      selectedForMasking: true,
      replacementToken: '[PERSON]',
      riskContribution: 'LOW',
    },
    {
      id: '2',
      category: 'EMAIL_ADDRESS',
      value: 'john.doe@example.com',
      start: 16,
      end: 36,
      confidence: 0.99,
      source: 'deterministic',
      explanation: 'Email address',
      selectedForMasking: true,
      replacementToken: '[EMAIL]',
      riskContribution: 'LOW',
    },
    {
      id: '3',
      category: 'PHONE_NUMBER',
      value: '415-555-0199',
      start: 45,
      end: 57,
      confidence: 0.92,
      source: 'deterministic',
      explanation: 'Phone number',
      selectedForMasking: true,
      replacementToken: '[PHONE]',
      riskContribution: 'MEDIUM',
    },
  ];

  it('should apply label token replacement', () => {
    const masked = applyMasking(original, mockEntities, 'token');
    expect(masked).toBe('Contact [PERSON] at [EMAIL] or call [PHONE] for help.');
  });

  it('should apply blackout redaction blocks', () => {
    const masked = applyMasking(original, mockEntities, 'redacted');
    expect(masked).toContain('████');
    expect(masked).not.toContain('john.doe@example.com');
    expect(masked).not.toContain('415-555-0199');
  });

  it('should apply asterisk masking', () => {
    const masked = applyMasking(original, mockEntities, 'asterisk');
    expect(masked).toBe('Contact *** at *** or call *** for help.');
  });

  it('should apply synthetic anonymous placeholders', () => {
    const masked = applyMasking(original, mockEntities, 'synthetic');
    expect(masked).toContain('[Person_');
    expect(masked).toContain('@redacted.internal');
    expect(masked).toContain('+1-555-');
  });

  it('should respect selective masking (only replace selected entities)', () => {
    const partiallySelected = mockEntities.map((e) =>
      e.id === '2' ? { ...e, selectedForMasking: false } : e
    );

    const masked = applyMasking(original, partiallySelected, 'token');
    // Person and phone masked, but email left intact!
    expect(masked).toBe('Contact [PERSON] at john.doe@example.com or call [PHONE] for help.');
  });

  it('should support custom token overrides', () => {
    const customTokens = {
      '1': '[VIP_CLIENT]',
      '2': '[CORPORATE_EMAIL]',
    };

    const masked = applyMasking(original, mockEntities, 'token', customTokens);
    expect(masked).toBe('Contact [VIP_CLIENT] at [CORPORATE_EMAIL] or call [PHONE] for help.');
  });

  it('should preserve original text when entities array is empty', () => {
    const masked = applyMasking(original, [], 'token');
    expect(masked).toBe(original);
  });
});
