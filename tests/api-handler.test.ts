import { describe, it, expect } from 'vitest';
import handler from '../api/analyze';

function createMockReqRes(options: {
  method?: string;
  body?: any;
  headers?: Record<string, string>;
  remoteAddress?: string;
}) {
  const req = {
    method: options.method || 'POST',
    body: options.body || {},
    headers: options.headers || {},
    socket: { remoteAddress: options.remoteAddress || '127.0.0.1' },
  };

  let statusCode = 200;
  const headers: Record<string, string> = {};
  let responseData: any = null;

  const res = {
    statusCode,
    setHeader(key: string, val: string) {
      headers[key.toLowerCase()] = val;
    },
    status(code: number) {
      statusCode = code;
      this.statusCode = code;
      return this;
    },
    json(data: any) {
      responseData = data;
      return this;
    },
    end() {
      return this;
    },
  };

  return { req, res, getStatusCode: () => statusCode, getHeaders: () => headers, getData: () => responseData };
}

describe('Serverless API Handler (api/analyze.ts)', () => {
  it('should reject non-POST methods with 405', async () => {
    const { req, res, getStatusCode, getData } = createMockReqRes({ method: 'GET' });
    await handler(req, res);

    expect(getStatusCode()).toBe(405);
    expect(getData().success).toBe(false);
    expect(getData().error).toContain('Only POST is accepted');
  });

  it('should reject empty text payloads with 400', async () => {
    const { req, res, getStatusCode, getData } = createMockReqRes({
      method: 'POST',
      body: { text: '' },
    });
    await handler(req, res);

    expect(getStatusCode()).toBe(400);
    expect(getData().success).toBe(false);
  });

  it('should process valid text in local mode and return structured response', async () => {
    const { req, res, getStatusCode, getHeaders, getData } = createMockReqRes({
      method: 'POST',
      body: {
        text: 'Patient contact: elena@example.com, phone: 415-555-0199',
        mode: 'local',
        maskFormat: 'token',
      },
    });

    await handler(req, res);

    expect(getStatusCode()).toBe(200);
    // Secure headers
    expect(getHeaders()['x-content-type-options']).toBe('nosniff');
    expect(getHeaders()['x-frame-options']).toBe('DENY');

    const data = getData();
    expect(data.success).toBe(true);
    expect(data.engineUsed).toBe('local-rule-engine');
    expect(data.entities.length).toBeGreaterThanOrEqual(2);
    expect(data.maskedText).toContain('[EMAIL]');
    expect(data.maskedText).toContain('[PHONE]');
    expect(data.riskAssessment).toBeDefined();
    expect(data.securityNotice.zeroRetention).toBe(true);
  });

  it('should process valid text in hybrid mode and return structured response', async () => {
    const { req, res, getStatusCode, getData } = createMockReqRes({
      method: 'POST',
      body: {
        text: 'Patient Michael Rodriguez has email michael@healthco.org and phone 415-555-0199',
        mode: 'hybrid',
        maskFormat: 'token',
      },
    });

    await handler(req, res);

    expect(getStatusCode()).toBe(200);
    const data = getData();
    expect(data.success).toBe(true);
    expect(['gemini-hybrid', 'local-rule-engine', 'local-fallback']).toContain(data.engineUsed);
    expect(data.entities.length).toBeGreaterThanOrEqual(2);
    expect(data.maskedText).toContain('[EMAIL]');
    expect(data.riskAssessment).toBeDefined();
  });

  it('should respond to OPTIONS preflight requests with 200', async () => {
    const { req, res, getStatusCode } = createMockReqRes({ method: 'OPTIONS' });
    await handler(req, res);

    expect(getStatusCode()).toBe(200);
  });
});
