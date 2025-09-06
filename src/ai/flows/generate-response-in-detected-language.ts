'use server';
/**
 * @fileOverview This file defines a Genkit flow for generating a response in the detected South African language.
 *
 * - generateResponseInDetectedLanguage - A function that generates a response in the detected language.
 * - GenerateResponseInDetectedLanguageInput - The input type for the generateResponseInDetectedLanguage function.
 * - GenerateResponseInDetectedLanguageOutput - The return type for the generateResponseInDetectedLanguage function.
 */

import {ai} from '@/ai/genkit';
import {z} from 'genkit';

const GenerateResponseInDetectedLanguageInputSchema = z.object({
  query: z.string().describe('The user query.'),
  detectedLanguage: z.string().describe('The South African language detected in the query.'),
  solution: z.string().describe('The solution to the user query.'),
});
export type GenerateResponseInDetectedLanguageInput = z.infer<typeof GenerateResponseInDetectedLanguageInputSchema>;

const GenerateResponseInDetectedLanguageOutputSchema = z.object({
  response: z.string().describe('The response generated in the detected language.'),
});
export type GenerateResponseInDetectedLanguageOutput = z.infer<typeof GenerateResponseInDetectedLanguageOutputSchema>;

export async function generateResponseInDetectedLanguage(input: GenerateResponseInDetectedLanguageInput): Promise<GenerateResponseInDetectedLanguageOutput> {
  return generateResponseInDetectedLanguageFlow(input);
}

const prompt = ai.definePrompt({
  name: 'generateResponseInDetectedLanguagePrompt',
  input: {schema: GenerateResponseInDetectedLanguageInputSchema},
  output: {schema: GenerateResponseInDetectedLanguageOutputSchema},
  prompt: `You are a Telkom customer support assistant. Your goal is to provide helpful responses in the same language the user used. The user's language is: {{{detectedLanguage}}}. Respond to the user query using the solution provided and keep the response in the same detected language.

User Query: {{{query}}}

Solution: {{{solution}}}

Response:`, // Keep response in detected language
});

const generateResponseInDetectedLanguageFlow = ai.defineFlow(
  {
    name: 'generateResponseInDetectedLanguageFlow',
    inputSchema: GenerateResponseInDetectedLanguageInputSchema,
    outputSchema: GenerateResponseInDetectedLanguageOutputSchema,
  },
  async input => {
    const {output} = await prompt(input);
    return output!;
  }
);
