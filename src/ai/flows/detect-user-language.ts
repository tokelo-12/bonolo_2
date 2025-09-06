'use server';

/**
 * @fileOverview A flow to detect the language spoken by the user.
 *
 * - detectUserLanguage - A function that detects the language.
 * - DetectUserLanguageInput - The input type for the detectUserLanguage function.
 * - DetectUserLanguageOutput - The return type for the detectUserLanguage function.
 */

import {ai} from '@/ai/genkit';
import {z} from 'genkit';

const DetectUserLanguageInputSchema = z.object({
  audioDataUri: z
    .string()
    .describe(
      "The user's speech audio as a data URI that must include a MIME type and use Base64 encoding. Expected format: 'data:<mimetype>;base64,<encoded_data>'"
    ),
});
export type DetectUserLanguageInput = z.infer<typeof DetectUserLanguageInputSchema>;

const DetectUserLanguageOutputSchema = z.object({
  language: z.string().describe('The detected South African language.'),
});
export type DetectUserLanguageOutput = z.infer<typeof DetectUserLanguageOutputSchema>;

export async function detectUserLanguage(input: DetectUserLanguageInput): Promise<DetectUserLanguageOutput> {
  return detectUserLanguageFlow(input);
}

const prompt = ai.definePrompt({
  name: 'detectUserLanguagePrompt',
  input: {schema: DetectUserLanguageInputSchema},
  output: {schema: DetectUserLanguageOutputSchema},
  prompt: `You are an AI that detects the South African language spoken in the given audio.
  The audio is provided as a data URI.
  Respond with the detected language.
  Valid South African languages are: Afrikaans, English, isiNdebele, isiXhosa, isiZulu, Sesotho, Sesotho sa Leboa, Setswana, siSwati, Tshivenda, Xitsonga.
  If the language isn't a South African language, respond with "Unknown".
  Audio: {{media url=audioDataUri}}`,
});

const detectUserLanguageFlow = ai.defineFlow(
  {
    name: 'detectUserLanguageFlow',
    inputSchema: DetectUserLanguageInputSchema,
    outputSchema: DetectUserLanguageOutputSchema,
  },
  async input => {
    const {output} = await prompt(input);
    return output!;
  }
);
