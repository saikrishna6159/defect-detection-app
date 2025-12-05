'use server';

import { explainDetectedDefect, type ExplainDetectedDefectInput } from '@/ai/flows/explain-detected-defect';

export async function getDefectExplanation(input: ExplainDetectedDefectInput) {
  try {
    const result = await explainDetectedDefect(input);
    return { explanation: result.explanation };
  } catch (error) {
    console.error('Error getting defect explanation:', error);
    return { error: 'Failed to get explanation from AI. Please check your configuration.' };
  }
}
