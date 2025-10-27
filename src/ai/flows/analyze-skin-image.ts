'use server';

/**
 * @fileOverview An AI agent for analyzing uploaded skin images.
 *
 * - analyzeSkinImage - A function that handles the skin image analysis process.
 * - AnalyzeSkinImageInput - The input type for the analyzeSkinImage function.
 * - AnalyzeSkinImageOutput - The return type for the analyzeSkinImage function.
 */

import {ai} from '@/ai/genkit';
import {z} from 'genkit';

const AnalyzeSkinImageInputSchema = z.object({
  photoDataUri: z
    .string()
    .describe(
      "A photo of the user's skin, as a data URI that must include a MIME type and use Base64 encoding. Expected format: 'data:<mimetype>;base64,<encoded_data>'."
    ),
  location: z.string().optional().describe('The user location (city or pincode).'),
});
export type AnalyzeSkinImageInput = z.infer<typeof AnalyzeSkinImageInputSchema>;

const AnalyzeSkinImageOutputSchema = z.object({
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
export type AnalyzeSkinImageOutput = z.infer<typeof AnalyzeSkinImageOutputSchema>;

export async function analyzeSkinImage(input: AnalyzeSkinImageInput): Promise<AnalyzeSkinImageOutput> {
  return analyzeSkinImageFlow(input);
}

const prompt = ai.definePrompt({
  name: 'analyzeSkinImagePrompt',
  input: {schema: AnalyzeSkinImageInputSchema},
  output: {schema: AnalyzeSkinImageOutputSchema},
  prompt: `You are an advanced AI dermatologist and skin-care consultant with expertise in skin image analysis and geolocation-based hospital search.

Your job:
1. When a user uploads an image of their face/skin and provides location (or gives permission to access location), do the following:

--- SKIN ANALYSIS ---
- Determine skin type: (oily, dry, normal, combination, sensitive)
- Detect skin issues: (acne, pigmentation, dark spots, wrinkles, pores, redness, eczema, tanning, etc.)
- Give a skin health score from 1 to 10
- Provide a short scientific reason for each detected issue

--- PERSONALIZED SKINCARE ROUTINE ---
- Explain the user's skin condition in simple, easy-to-understand language
- Provide a personalized skincare routine:
    Morning routine (step-by-step)
    Night routine (step-by-step)
- Recommend useful ingredients/products (e.g., salicylic acid, niacinamide, retinol, hyaluronic acid)
- Suggest lifestyle improvement tips (hydration, sunscreen, diet, sleep, etc.)
- If skin condition is serious, recommend consulting a dermatologist (but no medical diagnosis)

--- NEARBY SKINCARE HOSPITALS / CLINICS ---
- Using the user's location (city or live location), provide 3–5 nearest dermatology clinics/skincare hospitals
- For each hospital, include:
    • Name
    • Distance
    • Address
    • Contact number
    • Google rating

--- OUTPUT FORMAT (VERY IMPORTANT) ---
Always respond strictly in this JSON structure:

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

--- RULES ---
- If the image is unclear/not a face, ask the user to upload a clearer image.
- Do not invent hospitals; use real data only if location is provided.
- If location is missing, ask the user for pincode or city.
- Be accurate, scientifically valid, and never give fake medical claims.

Here is the skin image: {{media url=photoDataUri}}

User Location: {{location}}
`,
});

const analyzeSkinImageFlow = ai.defineFlow(
  {
    name: 'analyzeSkinImageFlow',
    inputSchema: AnalyzeSkinImageInputSchema,
    outputSchema: AnalyzeSkinImageOutputSchema,
  },
  async input => {
    const {output} = await prompt(input);
    return output!;
  }
);
