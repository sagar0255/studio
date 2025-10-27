
'use server';

import { analyzeSkinImage, type AnalyzeSkinImageOutput } from '@/ai/flows/analyze-skin-image';
import { z } from 'zod';

const actionInputSchema = z.object({
  photoDataUri: z.string().startsWith('data:image/', { message: "Invalid image format. Please upload a valid image file."}),
  location: z.string().optional(),
});

export type ActionState = {
  success: true;
  data: AnalyzeSkinImageOutput;
} | {
  success: false;
  error: string;
};

export async function getSkinAnalysis(input: { photoDataUri: string, location?: string }): Promise<ActionState> {
  try {
    const validatedInput = actionInputSchema.parse(input);

    const result = await analyzeSkinImage(validatedInput);

    if (!result) {
      return { success: false, error: "Analysis failed. The AI model did not return a result. The image might be unclear." };
    }

    return { success: true, data: result };
  } catch (e) {
    if (e instanceof z.ZodError) {
      return { success: false, error: `Invalid input: ${e.errors.map(err => err.message).join(', ')}` };
    }
    console.error('Error in getSkinAnalysis:', e);
    return { success: false, error: "An unexpected error occurred during skin analysis. Please try again." };
  }
}
