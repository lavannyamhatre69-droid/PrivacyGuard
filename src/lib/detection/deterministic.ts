import { DetectedEntity, PIICategory } from '../../types/detection';

/**
 * Validates a number string using the Luhn checksum algorithm.
 */
export function isValidLuhn(digits: string): boolean {
  const sanitized = digits.replace(/[\s-]/g, '');
  if (!/^\d{13,19}$/.test(sanitized)) return false;

  let sum = 0;
  let alternate = false;
  for (let i = sanitized.length - 1; i >= 0; i--) {
    let n = parseInt(sanitized.charAt(i), 10);
    if (alternate) {
      n *= 2;
      if (n > 9) n -= 9;
    }
    sum += n;
    alternate = !alternate;
  }
  return sum % 10 === 0;
}

/**
 * Validates US SSN structure:
 * - Cannot start with 000, 666, or 900-999
 * - Middle group cannot be 00
 * - Final group cannot be 0000
 */
export function isValidSSNStructure(ssn: string): boolean {
  const clean = ssn.replace(/[\s-]/g, '');
  if (!/^\d{9}$/.test(clean)) return false;

  const area = parseInt(clean.substring(0, 3), 10);
  const group = parseInt(clean.substring(3, 5), 10);
  const serial = parseInt(clean.substring(5, 9), 10);

  if (area === 0 || area === 666 || area >= 900) return false;
  if (group === 0) return false;
  if (serial === 0) return false;

  return true;
}

/**
 * Maps category to standardized replacement token.
 */
export function getDefaultReplacementToken(category: PIICategory): string {
  switch (category) {
    case 'PERSON_NAME':
      return '[PERSON]';
    case 'EMAIL_ADDRESS':
      return '[EMAIL]';
    case 'PHONE_NUMBER':
      return '[PHONE]';
    case 'PHYSICAL_ADDRESS':
      return '[ADDRESS]';
    case 'GOVERNMENT_ID':
      return '[GOVERNMENT_ID]';
    case 'FINANCIAL_IDENTIFIER':
      return '[FINANCIAL_DATA]';
    case 'DATE_OF_BIRTH':
      return '[DATE_OF_BIRTH]';
    case 'IP_ADDRESS':
      return '[IP_ADDRESS]';
    case 'CREDENTIAL_SECRET':
      return '[SECRET_CREDENTIAL]';
    case 'MEDICAL_HEALTH':
      return '[HEALTH_RECORD]';
    case 'OTHER_SENSITIVE':
    default:
      return '[CONFIDENTIAL]';
  }
}

/**
 * Deterministic detection patterns for sensitive data.
 */
export function runDeterministicDetection(text: string): DetectedEntity[] {
  const entities: DetectedEntity[] = [];
  let idCounter = 1;

  const addEntity = (
    category: PIICategory,
    value: string,
    start: number,
    end: number,
    confidence: number,
    explanation: string
  ) => {
    // Avoid exact duplicate additions
    const duplicate = entities.some(
      (e) => e.start === start && e.end === end && e.category === category
    );
    if (!duplicate) {
      entities.push({
        id: `det-${idCounter++}`,
        category,
        value,
        start,
        end,
        confidence,
        source: 'deterministic',
        explanation,
        selectedForMasking: true,
        replacementToken: getDefaultReplacementToken(category),
        riskContribution:
          category === 'FINANCIAL_IDENTIFIER' ||
          category === 'GOVERNMENT_ID' ||
          category === 'CREDENTIAL_SECRET'
            ? 'HIGH'
            : category === 'PHONE_NUMBER' ||
              category === 'PHYSICAL_ADDRESS' ||
              category === 'DATE_OF_BIRTH' ||
              category === 'MEDICAL_HEALTH'
            ? 'MEDIUM'
            : 'LOW',
      });
    }
  };

  // 1. Email Addresses (RFC 5322 compliant regex)
  const emailRegex = /\b[A-Za-z0-9._%+-]+@[A-Za-z0-9.-]+\.[A-Za-z]{2,}\b/g;
  let match: RegExpExecArray | null;
  while ((match = emailRegex.exec(text)) !== null) {
    addEntity(
      'EMAIL_ADDRESS',
      match[0],
      match.index,
      match.index + match[0].length,
      0.99,
      'Directly identifies an individual communication endpoint'
    );
  }

  // 2. Credit Cards / Payment Card numbers (with Luhn check)
  // Matches 13-19 digits formatted with spaces, dashes, or plain
  const ccRegex = /\b(?:\d{4}[ -]?){3}\d{1,4}\b|\b\d{13,19}\b/g;
  while ((match = ccRegex.exec(text)) !== null) {
    const rawValue = match[0];
    const digitsOnly = rawValue.replace(/[\s-]/g, '');
    if (isValidLuhn(digitsOnly)) {
      addEntity(
        'FINANCIAL_IDENTIFIER',
        rawValue,
        match.index,
        match.index + rawValue.length,
        0.98,
        'Valid payment card number matching Luhn checksum'
      );
    }
  }

  // 3. IBAN Numbers (International Bank Account Numbers)
  const ibanRegex = /\b[A-Z]{2}\d{2}[A-Z0-9]{4}\d{7}([A-Z0-9]?){0,16}\b/g;
  while ((match = ibanRegex.exec(text)) !== null) {
    addEntity(
      'FINANCIAL_IDENTIFIER',
      match[0],
      match.index,
      match.index + match[0].length,
      0.95,
      'International Bank Account Number (IBAN) format'
    );
  }

  // 4. US Social Security Numbers (SSN)
  const ssnRegex = /\b(?!000|666|9\d{2})\d{3}[ -]?(?!00)\d{2}[ -]?(?!0000)\d{4}\b/g;
  while ((match = ssnRegex.exec(text)) !== null) {
    if (isValidSSNStructure(match[0])) {
      addEntity(
        'GOVERNMENT_ID',
        match[0],
        match.index,
        match.index + match[0].length,
        0.96,
        'Government Social Security Number pattern matching structural rules'
      );
    }
  }

  // 5. Phone Numbers (US & International E.164, with delimiters)
  const phoneRegex = /(?:\+?(\d{1,3}))?[-. ]?\(?(\d{3})\)?[-. ]?(\d{3})[-. ]?(\d{4})\b/g;
  while ((match = phoneRegex.exec(text)) !== null) {
    const phoneVal = match[0].trim();
    // Verify it is not part of a date or larger digit block
    if (phoneVal.replace(/\D/g, '').length >= 10 && phoneVal.replace(/\D/g, '').length <= 15) {
      addEntity(
        'PHONE_NUMBER',
        phoneVal,
        match.index,
        match.index + match[0].length,
        0.92,
        'Direct personal telephone communication identifier'
      );
    }
  }

  // 6. IPv4 and IPv6 Addresses
  const ipv4Regex = /\b(?:(?:25[0-5]|2[0-4][0-9]|[01]?[0-9][0-9]?)\.){3}(?:25[0-5]|2[0-4][0-9]|[01]?[0-9][0-9]?)\b/g;
  while ((match = ipv4Regex.exec(text)) !== null) {
    addEntity(
      'IP_ADDRESS',
      match[0],
      match.index,
      match.index + match[0].length,
      0.95,
      'Network IP address potentially linking to user or server origin'
    );
  }

  const ipv6Regex = /\b(?:[A-Fa-f0-9]{1,4}:){7}[A-Fa-f0-9]{1,4}\b/g;
  while ((match = ipv6Regex.exec(text)) !== null) {
    addEntity(
      'IP_ADDRESS',
      match[0],
      match.index,
      match.index + match[0].length,
      0.95,
      'IPv6 address identifier'
    );
  }

  // 7. API Keys and Credentials
  // AWS Access Key ID (AKIA...)
  const awsKeyRegex = /\b(AKIA[0-9A-Z]{16})\b/g;
  while ((match = awsKeyRegex.exec(text)) !== null) {
    addEntity(
      'CREDENTIAL_SECRET',
      match[0],
      match.index,
      match.index + match[0].length,
      0.99,
      'High-risk AWS Access Key credential token'
    );
  }

  // GitHub Personal Access Token (ghp_...)
  const githubTokenRegex = /\b(ghp_[a-zA-Z0-9]{36})\b/g;
  while ((match = githubTokenRegex.exec(text)) !== null) {
    addEntity(
      'CREDENTIAL_SECRET',
      match[0],
      match.index,
      match.index + match[0].length,
      0.99,
      'Sensitive GitHub Personal Access Token'
    );
  }

  // Generic API Keys / Secrets assignments like api_key = "...", token: "..."
  const genericSecretRegex = /(?:api[_-]?key|secret|password|access[_-]?token|bearer)\s*[:=]\s*["']?([a-zA-Z0-9_\-.~+]{16,64})["']?/gi;
  while ((match = genericSecretRegex.exec(text)) !== null) {
    if (match[1]) {
      const secretVal = match[1];
      const startIdx = match.index + match[0].indexOf(secretVal);
      addEntity(
        'CREDENTIAL_SECRET',
        secretVal,
        startIdx,
        startIdx + secretVal.length,
        0.90,
        'High-risk credential or authentication token in variable assignment'
      );
    }
  }

  // Private key block headers
  const privateKeyRegex = /-----BEGIN[ A-Z0-9_-]+PRIVATE KEY-----[^-]+-----END[ A-Z0-9_-]+PRIVATE KEY-----/g;
  while ((match = privateKeyRegex.exec(text)) !== null) {
    addEntity(
      'CREDENTIAL_SECRET',
      match[0],
      match.index,
      match.index + match[0].length,
      0.99,
      'Critical cryptographic private key material'
    );
  }

  // 8. Dates of Birth with contextual lead-ins
  const dobRegex = /\b(?:DOB|Date of Birth|born on|birthdate)[:\s]+([0-9]{1,2}[/-][0-9]{1,2}[/-][0-9]{2,4}|(?:Jan(?:uary)?|Feb(?:ruary)?|Mar(?:ch)?|Apr(?:il)?|May|Jun(?:e)?|Jul(?:y)?|Aug(?:ust)?|Sep(?:tember)?|Oct(?:ober)?|Nov(?:ember)?|Dec(?:ember)?)\s+\d{1,2},?\s+\d{4})\b/gi;
  while ((match = dobRegex.exec(text)) !== null) {
    if (match[1]) {
      const dobVal = match[1];
      const startIdx = match.index + match[0].indexOf(dobVal);
      addEntity(
        'DATE_OF_BIRTH',
        dobVal,
        startIdx,
        startIdx + dobVal.length,
        0.93,
        'Contextual date of birth identifying personal demographic data'
      );
    }
  }

  // 9. Standard Postal / Physical Address patterns (Street/Avenue/Road/Drive/Boulevard/Terrace/Place with ZIP)
  const addressRegex = /\b\d{1,5}\s+[A-Za-z0-9.,\s]{1,35}\s+(?:Street|St\.?|Avenue|Ave\.?|Boulevard|Blvd\.?|Road|Rd\.?|Drive|Dr\.?|Lane|Ln\.?|Court|Ct\.?|Way|Terrace|Terr\.?|Place|Pl\.?|Parkway|Pkwy\.?|Highway|Hwy\.?|Suite|Ste\.?|Apt\.?)\b(?:,?\s+[A-Za-z\s]{2,20},?\s+[A-Z]{2}\s+\d{5}(?:-\d{4})?)?/gi;
  while ((match = addressRegex.exec(text)) !== null) {
    addEntity(
      'PHYSICAL_ADDRESS',
      match[0],
      match.index,
      match.index + match[0].length,
      0.88,
      'Physical residential or business location address'
    );
  }

  // Sort by start index
  return entities.sort((a, b) => a.start - b.start);
}
