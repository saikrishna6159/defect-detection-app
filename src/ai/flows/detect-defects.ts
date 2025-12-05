'use server';

/**
 * @fileOverview A flow for detecting manufacturing defects in an image.
 * 
 * - detectDefects - A function that detects defects in an image.
 * - DetectDefectsInput - The input type for the detectDefects function.
 * - DetectDefectsOutput - The return type for the detectDefects function.
 */

import { ai } from '@/ai/genkit';
import { z } from 'genkit';
import { DefectSchema } from '@/lib/types';
import { googleAI } from '@genkit-ai/google-genai';

const DetectDefectsInputSchema = z.object({
    imageDataUri: z.string().describe(
        "A photo of the manufactured product, as a data URI that must include a MIME type and use Base64 encoding. Expected format: 'data:<mimetype>;base64,<encoded_data>'."
    ),
});
export type DetectDefectsInput = z.infer<typeof DetectDefectsInputSchema>;

const DetectDefectsOutputSchema = z.object({
    defects: z.array(DefectSchema),
});
export type DetectDefectsOutput = z.infer<typeof DetectDefectsOutputSchema>;

export async function detectDefects(input: DetectDefectsInput): Promise<DetectDefectsOutput> {
    return detectDefectsFlow(input);
}

const objectDetectionPrompt = ai.definePrompt({
    name: 'objectDetectionPrompt',
    input: { schema: DetectDefectsInputSchema },
    output: { schema: DetectDefectsOutputSchema },
    prompt: `You are an expert in manufacturing quality control. Analyze the provided image for any defects like scratches, dents, corrosion, or inconsistencies. 
    For each defect you find, provide a bounding box (as percentages of image dimensions), a short description, and a confidence score.
    If no defects are found, return an empty array of defects.
    
    Image: {{media url=imageDataUri}}`
});

const detectDefectsFlow = ai.defineFlow(
    {
        name: 'detectDefectsFlow',
        inputSchema: DetectDefectsInputSchema,
        outputSchema: DetectDefectsOutputSchema,
    },
    async (input) => {
        const { output } = await objectDetectionPrompt(input, { model: googleAI.model('gemini-2.5-flash-od') });
        // The OD model may not return IDs, so let's add them.
        const defectsWithIds = output!.defects.map((defect, index) => ({
            ...defect,
            id: index + 1,
        }));
        return { defects: defectsWithIds };
    }
);
