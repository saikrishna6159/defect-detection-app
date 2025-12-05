import { z } from 'zod';

export const DefectSchema = z.object({
  id: z.number().describe('A unique identifier for the defect.'),
  location: z.object({
    x: z
      .number()
      .describe(
        'The x-coordinate of the top-left corner of the bounding box as a percentage of the image width.'
      ),
    y: z
      .number()
      .describe(
        'The y-coordinate of the top-left corner of the bounding box as a percentage of the image height.'
      ),
    width: z
      .number()
      .describe(
        'The width of the bounding box as a percentage of the image width.'
      ),
    height: z
      .number()
      .describe(
        'The height of the bounding box as a percentage of the image height.'
      ),
  }),
  description: z.string().describe('A brief description of the defect.'),
  confidence: z
    .number()
    .min(0)
    .max(1)
    .describe('The confidence score of the detection, from 0 to 1.'),
  explanation: z.string().optional(),
});

export type Defect = z.infer<typeof DefectSchema>;
