'use server';

import { explainDetectedDefect, type ExplainDetectedDefectInput } from '@/ai/flows/explain-detected-defect';
import { detectDefects, type DetectDefectsInput } from '@/ai/flows/detect-defects';

export async function getDefectExplanation(input: ExplainDetectedDefectInput) {
  try {
    const result = await explainDetectedDefect(input);
    return { explanation: result.explanation };
  } catch (error) {
    console.error('Error getting defect explanation:', error);
    return { error: 'Failed to get explanation from AI. Please check your configuration.' };
  }
}

export async function findDefects(input: DetectDefectsInput) {
    try {
        const result = await detectDefects(input);
        return { defects: result.defects };
    } catch (error) {
        console.error('Error detecting defects:', error);
        return { error: 'Failed to detect defects from AI. Please check your configuration.' };
    }
}
