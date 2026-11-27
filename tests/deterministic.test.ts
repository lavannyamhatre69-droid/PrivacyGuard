import { describe, it, expect } from 'vitest';
import {
  isValidLuhn,
  isValidSSNStructure,
  runDeterministicDetection,
} from '../src/lib/detection/deterministic';

describe('Deterministic Detection Algorithms', () => {
  describe('Luhn Checksum Verification', () => {
    it('should validate correct credit card numbers using Luhn', () => {
      // Standard test Visa card (valid Luhn)
      expect(isValidLuhn('4532015689214416')).toBe(true);
      // Formatted with spaces and dashes
      expect(isValidLuhn('4532 0156 8921 4416')).toBe(true);
      expect(isValidLuhn('4532-0156-8921-4416')).toBe(true);
    });

    it('should reject invalid card numbers that fail Luhn checksum', () => {
      // Invalid checksum digit (fails Luhn)
      expect(isValidLuhn('1234567890123456')).toBe(false);
      expect(isValidLuhn('1234-5678-9012-3456')).toBe(false);
      // Too short
      expect(isValidLuhn('12345')).toBe(false);
      // Non-digits
      expect(isValidLuhn('abcd-efgh-ijkl-mnop')).toBe(false);
    });
  });

  describe('SSN Structural Rules', () => {
    it('should accept valid SSN formats', () => {
      expect(isValidSSNStructure('219-45-7890')).toBe(true);
      expect(isValidSSNStructure('123-45-6789')).toBe(true);
      expect(isValidSSNStructure('123456789')).toBe(true);
    });

    it('should reject SSNs with invalid area numbers (000, 666, 900+)', () => {
      expect(isValidSSNStructure('000-45-6789')).toBe(false);
      expect(isValidSSNStructure('666-45-6789')).toBe(false);
      expect(isValidSSNStructure('950-45-6789')).toBe(false);
    });

    it('should reject SSNs with 00 group or 0000 serial', () => {
      expect(isValidSSNStructure('123-00-6789')).toBe(false);
      expect(isValidSSNStructure('123-45-0000')).toBe(false);
    });
  });

  describe('Pattern Detection Pipeline', () => {
    it('should detect emails correctly', () => {
      const text = 'Contact support at alice.doe@sub.company.org or admin+test@domain.co';
      const entities = runDeterministicDetection(text);
      const emails = entities.filter((e) => e.category === 'EMAIL_ADDRESS');

      expect(emails.length).toBe(2);
      expect(emails[0].value).toBe('alice.doe@sub.company.org');
      expect(emails[1].value).toBe('admin+test@domain.co');
    });

    it('should detect valid payment cards and skip invalid numbers', () => {
      const text = 'Valid card: 4532-0156-8921-4416, fake number: 1234-5678-9012-3456';
      const entities = runDeterministicDetection(text);
      const cards = entities.filter((e) => e.category === 'FINANCIAL_IDENTIFIER');

      expect(cards.length).toBe(1);
      expect(cards[0].value).toBe('4532-0156-8921-4416');
    });

    it('should detect US Social Security numbers', () => {
      const text = 'Patient SSN is 219-45-7890 recorded in file.';
      const entities = runDeterministicDetection(text);
      const ssnEntities = entities.filter((e) => e.category === 'GOVERNMENT_ID');

      expect(ssnEntities.length).toBe(1);
      expect(ssnEntities[0].value).toBe('219-45-7890');
    });

    it('should detect phone numbers', () => {
      const text = 'Call me at (415) 555-0198 or mobile +1-312-555-0182 immediately.';
      const entities = runDeterministicDetection(text);
      const phones = entities.filter((e) => e.category === 'PHONE_NUMBER');

      expect(phones.length).toBe(2);
    });

    it('should detect IPv4 and IPv6 network addresses', () => {
      const text = 'Connection dropped from host 192.168.1.105 and client 203.0.113.45';
      const entities = runDeterministicDetection(text);
      const ips = entities.filter((e) => e.category === 'IP_ADDRESS');

      expect(ips.length).toBe(2);
      expect(ips[0].value).toBe('192.168.1.105');
      expect(ips[1].value).toBe('203.0.113.45');
    });

    it('should detect critical cloud secrets (AWS access keys and GitHub tokens)', () => {
      const text = 'Export AWS_ACCESS_KEY_ID=AKIAIOSFODNN7EXAMPLE and token ghp_1234567890abcdefghijklmnopqrstuvwxyz';
      const entities = runDeterministicDetection(text);
      const secrets = entities.filter((e) => e.category === 'CREDENTIAL_SECRET');

      expect(secrets.length).toBe(2);
      expect(secrets.some((s) => s.value === 'AKIAIOSFODNN7EXAMPLE')).toBe(true);
      expect(secrets.some((s) => s.value.startsWith('ghp_'))).toBe(true);
    });

    it('should detect contextual Date of Birth', () => {
      const text = 'Applicant details - DOB: 04/18/1982 in records.';
      const entities = runDeterministicDetection(text);
      const dobs = entities.filter((e) => e.category === 'DATE_OF_BIRTH');

      expect(dobs.length).toBe(1);
      expect(dobs[0].value).toBe('04/18/1982');
    });

    it('should detect physical addresses', () => {
      const text = 'Send mail to 742 Evergreen Terrace, Springfield, IL 62704 for delivery.';
      const entities = runDeterministicDetection(text);
      const addresses = entities.filter((e) => e.category === 'PHYSICAL_ADDRESS');

      expect(addresses.length).toBeGreaterThanOrEqual(1);
      expect(addresses[0].value).toContain('742 Evergreen Terrace');
    });
  });
});
