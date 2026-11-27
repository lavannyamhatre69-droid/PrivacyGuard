import { describe, it, expect } from 'vitest';
import { analyzeRequestSchema } from '../src/lib/validation/schemas';

describe('API Input Validation (Zod Schemas)', () => {
  it('should validate valid request payloads', () => {
    const valid = {
      text: 'Sample confidential text containing john@example.com',
      mode: 'hybrid',
      maskFormat: 'token',
    };

    const result = analyzeRequestSchema.safeParse(valid);
    expect(result.success).toBe(true);
  });

  it('should reject empty or whitespace-only text inputs', () => {
    const empty1 = { text: '' };
    const empty2 = { text: '   ' };

    expect(analyzeRequestSchema.safeParse(empty1).success).toBe(false);
    expect(analyzeRequestSchema.safeParse(empty2).success).toBe(false);
  });

  it('should reject text payloads exceeding the 50,000 character limit', () => {
    const oversized = {
      text: 'a'.repeat(50001),
    };

    const result = analyzeRequestSchema.safeParse(oversized);
    expect(result.success).toBe(false);
    if (!result.success) {
      expect(result.error.errors[0].message).toContain('maximum permitted size');
    }
  });

  it('should reject invalid modes or mask formats', () => {
    const invalidMode = {
      text: 'Valid text',
      mode: 'unsupported-mode',
    };
    expect(analyzeRequestSchema.safeParse(invalidMode).success).toBe(false);

    const invalidFormat = {
      text: 'Valid text',
      maskFormat: 'invalid-format',
    };
    expect(analyzeRequestSchema.safeParse(invalidFormat).success).toBe(false);
  });

  it('should apply defaults for mode and maskFormat when omitted', () => {
    const payload = { text: 'Valid test text' };
    const result = analyzeRequestSchema.safeParse(payload);

    expect(result.success).toBe(true);
    if (result.success) {
      expect(result.data.mode).toBe('hybrid');
      expect(result.data.maskFormat).toBe('token');
    }
  });
});
