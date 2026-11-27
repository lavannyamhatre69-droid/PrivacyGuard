import { DetectedEntity, MaskingStyle, PIICategory } from '../../types/detection';

/**
 * Returns synthetic anonymous placeholder for a category.
 */
function getSyntheticPlaceholder(category: PIICategory, index: number): string {
  switch (category) {
    case 'PERSON_NAME':
      return `[Person_${index}]`;
    case 'EMAIL_ADDRESS':
      return `user${index}@redacted.internal`;
    case 'PHONE_NUMBER':
      return `+1-555-010${index % 10}`;
    case 'PHYSICAL_ADDRESS':
      return `[Address_${index}, Suite ${index}]`;
    case 'GOVERNMENT_ID':
      return `[ID_REDACTED_${index}]`;
    case 'FINANCIAL_IDENTIFIER':
      return `[CARD_ACCT_${index}]`;
    case 'DATE_OF_BIRTH':
      return `1990-01-0${(index % 9) + 1}`;
    case 'IP_ADDRESS':
      return `10.0.0.${(index % 250) + 1}`;
    case 'CREDENTIAL_SECRET':
      return `[SECRET_REDACTED]`;
    case 'MEDICAL_HEALTH':
      return `[HEALTH_INFO_${index}]`;
    default:
      return `[CONFIDENTIAL_${index}]`;
  }
}

/**
 * Generates masked text from the original text and entity list.
 * Respects `selectedForMasking` boolean on each entity.
 * Uses backward replacement to keep string indices intact.
 */
export function applyMasking(
  originalText: string,
  entities: DetectedEntity[],
  style: MaskingStyle = 'token',
  customTokens?: Record<string, string>
): string {
  if (!originalText || entities.length === 0) {
    return originalText;
  }

  // Filter only active entities selected for masking
  const activeEntities = entities
    .filter((e) => e.selectedForMasking)
    .sort((a, b) => b.start - a.start); // Sort descending to replace from end to beginning

  let result = originalText;
  let counter = 1;

  for (const entity of activeEntities) {
    // Validate bounds
    if (entity.start < 0 || entity.end > result.length || entity.start >= entity.end) {
      continue;
    }

    let replacement: string;

    if (customTokens && customTokens[entity.id]) {
      replacement = customTokens[entity.id];
    } else {
      switch (style) {
        case 'token':
          replacement = entity.replacementToken || `[${entity.category}]`;
          break;
        case 'redacted':
          replacement = '█'.repeat(Math.min(Math.max(entity.value.length, 4), 16));
          break;
        case 'asterisk':
          replacement = '***';
          break;
        case 'synthetic':
          replacement = getSyntheticPlaceholder(entity.category, counter++);
          break;
        default:
          replacement = entity.replacementToken;
      }
    }

    result = result.slice(0, entity.start) + replacement + result.slice(entity.end);
  }

  return result;
}
