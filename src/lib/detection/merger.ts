import { DetectedEntity, PIICategory } from '../../types/detection';
import { getDefaultReplacementToken } from './deterministic';

/**
 * Merges deterministic detection entities with contextual AI detections,
 * resolving overlapping ranges and deduplicating findings.
 */
export function mergeDetections(
  deterministicEntities: DetectedEntity[],
  aiEntities: Array<{
    category: PIICategory;
    value: string;
    start?: number;
    end?: number;
    explanation?: string;
    confidence?: number;
  }>,
  fullText: string
): DetectedEntity[] {
  const merged: DetectedEntity[] = [...deterministicEntities];
  let idCounter = deterministicEntities.length + 1;

  for (const aiItem of aiEntities) {
    // If AI did not provide exact start and end, locate value in fullText
    let start = aiItem.start;
    let end = aiItem.end;

    if (start === undefined || end === undefined || start < 0 || end > fullText.length) {
      if (!aiItem.value) continue;
      const idx = fullText.indexOf(aiItem.value);
      if (idx === -1) continue;
      start = idx;
      end = idx + aiItem.value.length;
    }

    // Check if an existing deterministic entity already covers or overlaps this range
    const existingIndex = merged.findIndex((existing) => {
      // Overlap condition: start < existing.end && end > existing.start
      return start! < existing.end && end! > existing.start;
    });

    if (existingIndex !== -1) {
      const existing = merged[existingIndex];
      // If AI detected a more specific category or high confidence, refine the existing entity
      if (existing.source === 'deterministic' && existing.category === 'OTHER_SENSITIVE' && aiItem.category !== 'OTHER_SENSITIVE') {
        merged[existingIndex] = {
          ...existing,
          category: aiItem.category,
          source: 'hybrid',
          explanation: aiItem.explanation || existing.explanation,
          replacementToken: getDefaultReplacementToken(aiItem.category),
        };
      } else {
        // Tag as confirmed by both engines
        merged[existingIndex] = {
          ...existing,
          source: 'hybrid',
          explanation: `${existing.explanation}. AI context confirmed: ${aiItem.explanation || 'Matches sensitive context.'}`,
        };
      }
    } else {
      // New entity discovered by AI
      merged.push({
        id: `ai-${idCounter++}`,
        category: aiItem.category,
        value: aiItem.value || fullText.substring(start, end),
        start,
        end,
        confidence: aiItem.confidence || 0.88,
        source: 'gemini_ai',
        explanation: aiItem.explanation || 'Contextually identified as sensitive information by Gemini AI',
        selectedForMasking: true,
        replacementToken: getDefaultReplacementToken(aiItem.category),
        riskContribution:
          aiItem.category === 'CREDENTIAL_SECRET' ||
          aiItem.category === 'FINANCIAL_IDENTIFIER' ||
          aiItem.category === 'GOVERNMENT_ID'
            ? 'HIGH'
            : aiItem.category === 'PHONE_NUMBER' ||
              aiItem.category === 'PHYSICAL_ADDRESS' ||
              aiItem.category === 'DATE_OF_BIRTH' ||
              aiItem.category === 'MEDICAL_HEALTH'
            ? 'MEDIUM'
            : 'LOW',
      });
    }
  }

  // Sort by start index
  return merged.sort((a, b) => a.start - b.start);
}
