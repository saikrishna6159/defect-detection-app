// src/ai/flows/explain-detected-defect.ts
'use server';

/**
 * @fileOverview Explains why a potential defect has been flagged using an LLM.
 *
 * - explainDetectedDefect - A function that explains the potential defect.
 * - ExplainDetectedDefectInput - The input type for the explainDetectedDefect function.
 * - ExplainDetectedDefectOutput - The return type for the explainDetectedDefect function.
 */

import {ai} from '@/ai/genkit';
import {z} from 'genkit';

const ExplainDetectedDefectInputSchema = z.object({
  imageDataUri: z
    .string()
    .describe(
      "A photo of the manufactured product, as a data URI that must include a MIME type and use Base64 encoding. Expected format: 'data:<mimetype>;base64,<encoded_data>'."
    ),
  defectLocation: z.string().describe('The location of the defect in the image.'),
  defectDescription: z.string().describe('A description of the detected defect.'),
});
export type ExplainDetectedDefectInput = z.infer<typeof ExplainDetectedDefectInputSchema>;

const ExplainDetectedDefectOutputSchema = z.object({
  explanation: z.string().describe('An explanation of why the area is a potential defect.'),
});
export type ExplainDetectedDefectOutput = z.infer<typeof ExplainDetectedDefectOutputSchema>;

export async function explainDetectedDefect(
  input: ExplainDetectedDefectInput
): Promise<ExplainDetectedDefectOutput> {
  return explainDetectedDefectFlow(input);
}

const prompt = ai.definePrompt({
  name: 'explainDetectedDefectPrompt',
  input: {schema: ExplainDetectedDefectInputSchema},
  output: {schema: ExplainDetectedDefectOutputSchema},
  prompt: `You are an AI expert in manufacturing defect detection. You are reviewing an image of a manufactured product. A potential defect has been detected at location {{{defectLocation}}}. The defect is described as: {{{defectDescription}}}.  Using your expert knowledge, explain why this area might be a defect.  Be concise, in one or two sentences.

Here is the image of the manufactured product: {{media url=imageDataUri}}`,
});

const explainDetectedDefectFlow = ai.defineFlow(
  {
    name: 'explainDetectedDefectFlow',
    inputSchema: ExplainDetectedDefectInputSchema,
    outputSchema: ExplainDetectedDefectOutputSchema,
  },
  async input => {
    const {output} = await prompt(input);
    return output!;
  }
);
