'use server';
/**
 * @fileOverview A flow for generating code snippets based on a user prompt.
 *
 * - generateCode - A function that handles code generation.
 * - GenerateCodeInput - The input type for the generateCode function.
 * - GenerateCodeOutput - The return type for the generateCode function.
 */

import { ai } from '@/ai/genkit';
import { z } from 'zod';

const GenerateCodeInputSchema = z.object({
  prompt: z.string().describe('The user\'s request for a code snippet.'),
  language: z.string().describe('The programming language for the code snippet.'),
});
export type GenerateCodeInput = z.infer<typeof GenerateCodeInputSchema>;

const GenerateCodeOutputSchema = z.object({
  code: z.string().describe('The generated code snippet.'),
});
export type GenerateCodeOutput = z.infer<typeof GenerateCodeOutputSchema>;

export async function generateCode(input: GenerateCodeInput): Promise<GenerateCodeOutput> {
  return generateCodeFlow(input);
}

const generateCodeFlow = ai.defineFlow(
  {
    name: 'generateCodeFlow',
    inputSchema: GenerateCodeInputSchema,
    outputSchema: GenerateCodeOutputSchema,
  },
  async ({ prompt, language }) => {
    const systemPrompt = `You are an expert programmer specializing in ${language}. Your task is to generate a high-quality, production-ready code snippet based on the user's request.

IMPORTANT:
- ONLY provide the raw code for the requested language.
- Do NOT include any explanations, comments, or markdown formatting (like \`\`\`${language}\`).
- The output should be just the code itself.`;
    
    const { output } = await ai.generate({
      system: systemPrompt,
      prompt: prompt,
      output: {
        schema: z.object({ code: z.string() }),
      }
    });
    
    if (!output?.code) {
      return { code: `// Sorry, I couldn't generate the code for "${prompt}". Please try again.` };
    }

    return { code: output.code };
  }
);
