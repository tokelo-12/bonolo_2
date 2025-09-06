'use server';

/**
 * @fileOverview Analyzes the user's query to categorize it into billing, technical support, or general enquiries.
 *
 * - analyzeUserIssue - A function that analyzes the user issue.
 * - AnalyzeUserIssueInput - The input type for the analyzeUserIssue function.
 * - AnalyzeUserIssueOutput - The return type for the analyzeUserIssue function.
 */

import {ai} from '@/ai/genkit';
import {z} from 'genkit';

const AnalyzeUserIssueInputSchema = z.object({
  query: z.string().describe('The user query to analyze.'),
});
export type AnalyzeUserIssueInput = z.infer<typeof AnalyzeUserIssueInputSchema>;

const AnalyzeUserIssueOutputSchema = z.object({
  category: z
    .enum(['billing', 'technical support', 'general enquiry', 'buy airtime', 'buy data'])
    .describe('The category of the user issue.'),
});
export type AnalyzeUserIssueOutput = z.infer<typeof AnalyzeUserIssueOutputSchema>;

export async function analyzeUserIssue(input: AnalyzeUserIssueInput): Promise<AnalyzeUserIssueOutput> {
  return analyzeUserIssueFlow(input);
}

const analyzeUserIssuePrompt = ai.definePrompt({
  name: 'analyzeUserIssuePrompt',
  input: {schema: AnalyzeUserIssueInputSchema},
  output: {schema: AnalyzeUserIssueOutputSchema},
  prompt: `You are an AI assistant tasked with categorizing user queries into one of the following categories: billing, technical support, general enquiry, buy airtime, or buy data.

  Analyze the following user query and determine the most appropriate category.

  User Query: {{{query}}}

  Category:`,
});

const analyzeUserIssueFlow = ai.defineFlow(
  {
    name: 'analyzeUserIssueFlow',
    inputSchema: AnalyzeUserIssueInputSchema,
    outputSchema: AnalyzeUserIssueOutputSchema,
  },
  async input => {
    const {output} = await analyzeUserIssuePrompt(input);
    return output!;
  }
);
