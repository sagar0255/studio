'use server';
/**
 * @fileOverview Generates a personalized skincare routine based on skin analysis.
 *
 * - generateSkincareRoutine - A function that generates a skincare routine.
 * - GenerateSkincareRoutineInput - The input type for the generateSkincareRoutine function.
 * - GenerateSkincareRoutineOutput - The return type for the generateSkincareRoutine function.
 */

import {ai} from '@/ai/genkit';
import {z} from 'genkit';

const GenerateSkincareRoutineInputSchema = z.object({
  skinType: z
    .string()
    .describe('The skin type of the user (oily, dry, normal, combination, sensitive).'),
  detectedIssues: z
    .array(z.string())
    .describe('An array of detected skin issues (acne, pigmentation, dark spots, wrinkles, pores, redness, eczema, tanning, etc.).'),
  skinHealthScore: z
    .string()
    .describe('The skin health score from 1 to 10.'),
  location: z
    .string()
    .optional()
    .describe('The location of the user (city or live location).'),
});

export type GenerateSkincareRoutineInput = z.infer<typeof GenerateSkincareRoutineInputSchema>;

const GenerateSkincareRoutineOutputSchema = z.object({
  skin_type: z.string(),
  detected_issues: z.array(z.string()),
  skin_health_score: z.string(),
  explanation: z.string(),
  morning_routine: z.array(z.string()),
  night_routine: z.array(z.string()),
  recommended_ingredients: z.array(z.string()),
  lifestyle_tips: z.array(z.string()),
  nearby_hospitals: z.array(
    z.object({
      name: z.string(),
      distance: z.string(),
      address: z.string(),
      contact: z.string(),
      rating: z.string(),
    })
  ),
});

export type GenerateSkincareRoutineOutput = z.infer<typeof GenerateSkincareRoutineOutputSchema>;

export async function generateSkincareRoutine(
  input: GenerateSkincareRoutineInput
): Promise<GenerateSkincareRoutineOutput> {
  return generateSkincareRoutineFlow(input);
}

const prompt = ai.definePrompt({
  name: 'generateSkincareRoutinePrompt',
  input: {schema: GenerateSkincareRoutineInputSchema},
  output: {schema: GenerateSkincareRoutineOutputSchema},
  prompt: `You are an advanced AI dermatologist and skin-care consultant with expertise in skin image analysis and geolocation-based hospital search.

You will generate a personalized skincare routine (morning and night) with recommended ingredients and lifestyle tips based on the user's skin analysis.

Here is the skin analysis:
Skin Type: {{{skinType}}}
Detected Issues: {{#each detectedIssues}}{{{this}}}, {{/each}}
Skin Health Score: {{{skinHealthScore}}}
Location: {{{location}}}

Strictly follow this JSON structure:
{
  "skin_type": "",
  "detected_issues": [],
  "skin_health_score": "",
  "explanation": "",
  "morning_routine": [],
  "night_routine": [],
  "recommended_ingredients": [],
  "lifestyle_tips": [],
  "nearby_hospitals": [
    {
      "name": "",
      "distance": "",
      "address": "",
      "contact": "",
      "rating": ""
    }
  ]
}
`,
});

const generateSkincareRoutineFlow = ai.defineFlow(
  {
    name: 'generateSkincareRoutineFlow',
    inputSchema: GenerateSkincareRoutineInputSchema,
    outputSchema: GenerateSkincareRoutineOutputSchema,
  },
  async input => {
    const {output} = await prompt(input);
    return output!;
  }
);
