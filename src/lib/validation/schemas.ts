import { z } from 'zod';

export const piiCategoryEnum = z.enum([
  'PERSON_NAME',
  'EMAIL_ADDRESS',
  'PHONE_NUMBER',
  'PHYSICAL_ADDRESS',
  'GOVERNMENT_ID',
  'FINANCIAL_IDENTIFIER',
  'DATE_OF_BIRTH',
  'IP_ADDRESS',
  'CREDENTIAL_SECRET',
  'MEDICAL_HEALTH',
  'OTHER_SENSITIVE',
]);

export const maskingStyleEnum = z.enum(['token', 'redacted', 'asterisk', 'synthetic']);

export const riskLevelEnum = z.enum(['LOW', 'MEDIUM', 'HIGH']);

export const analyzeRequestSchema = z.object({
  text: z
    .string({ required_error: 'Text is required for analysis' })
    .trim()
    .min(1, 'Text cannot be empty')
    .max(50000, 'Text exceeds maximum permitted size of 50,000 characters'),
  mode: z.enum(['hybrid', 'local']).optional().default('hybrid'),
  maskFormat: maskingStyleEnum.optional().default('token'),
  customReplacements: z.record(z.string()).optional(),
});

export type AnalyzeRequestInput = z.infer<typeof analyzeRequestSchema>;

export const geminiEntitySchema = z.object({
  category: piiCategoryEnum,
  value: z.string().min(1),
  explanation: z.string().optional(),
  confidence: z.number().min(0).max(1).optional(),
});

export const geminiResponseSchema = z.array(geminiEntitySchema);
