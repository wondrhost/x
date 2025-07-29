'use server';
/**
 * @fileOverview A flow for generating various types of marketing and creative content.
 *
 * - generateContent - A function that handles the content generation.
 * - AiWriterInput - The input type for the generateContent function.
 * - AiWriterOutput - The return type for the generateContent function.
 */

import { ai } from '@/ai/genkit';
import { z } from 'zod';

const AiWriterInputSchema = z.object({
  topic: z.string().describe("The main topic, product, or idea for the content."),
  contentType: z.string().describe("The type of content to generate (e.g., 'Ad Copy', 'Blog Post Intro', 'Marketing Slogan')."),
  tone: z.string().describe("The desired tone for the content (e.g., 'Professional', 'Witty', 'Casual')."),
  wordCount: z.number().optional().describe("The desired word count for the generated content."),
});
export type AiWriterInput = z.infer<typeof AiWriterInputSchema>;

const AiWriterOutputSchema = z.object({
  content: z.string().describe('The generated content.'),
});
export type AiWriterOutput = z.infer<typeof AiWriterOutputSchema>;

export async function generateContent(input: AiWriterInput): Promise<AiWriterOutput> {
  return generateContentFlow(input);
}

const generateContentFlow = ai.defineFlow(
  {
    name: 'generateContentFlow',
    inputSchema: AiWriterInputSchema,
    outputSchema: AiWriterOutputSchema,
  },
  async ({ topic, contentType, tone, wordCount }) => {
    let wordCountInstruction = '';
    if (wordCount && wordCount > 0) {
      wordCountInstruction = `The content should be approximately ${wordCount} words long.`;
    }

    const systemPrompt = `You are an expert copywriter and marketing specialist. Your task is to generate high-quality, engaging content based on the user's request. The content should be tailored to the specified type and tone.

Generate a ${contentType} with a ${tone} tone about the following topic: "${topic}".

${wordCountInstruction}

IMPORTANT:
- Only provide the generated content.
- Do NOT include any explanations, headers, or markdown formatting unless it's part of the requested content type itself (like a blog post).
- The output should be just the text content.`;
    
    const { output } = await ai.generate({
      system: systemPrompt,
      prompt: `Topic: ${topic}\nContent Type: ${contentType}\nTone: ${tone}\nWord Count: ${wordCount || 'Not specified'}`,
      output: {
        schema: AiWriterOutputSchema,
      }
    });
    
    if (!output?.content) {
      return { content: `// Sorry, I couldn't generate the content for "${topic}". Please try again.` };
    }

    return { content: output.content };
  }
);
