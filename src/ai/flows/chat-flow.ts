'use server';
/**
 * @fileOverview A simple chat flow that uses the Gemini API to respond to user questions.
 *
 * - chat - A function that handles the chat interaction.
 * - ChatInput - The input type for the chat function.
 * - ChatOutput - The return type for the chat function.
 */

import { ai } from '@/ai/genkit';
import { z } from 'zod';

const ChatInputSchema = z.object({
  question: z.string().describe('The question asked by the user.'),
});
export type ChatInput = z.infer<typeof ChatInputSchema>;

const ChatOutputSchema = z.object({
  answer: z.string().describe('The AI-generated answer to the question.'),
});
export type ChatOutput = z.infer<typeof ChatOutputSchema>;

export async function chat(input: ChatInput): Promise<ChatOutput> {
  return chatFlow(input);
}

const chatFlow = ai.defineFlow(
  {
    name: 'chatFlow',
    inputSchema: ChatInputSchema,
    outputSchema: ChatOutputSchema,
  },
  async ({ question }) => {
    const { output } = await ai.generate({
      prompt: `You are a helpful AI assistant. Answer the user's question: ${question}`,
      output: {
        schema: z.object({ answer: z.string() }),
      }
    });

    if (!output?.answer) {
        return { answer: "Sorry, I couldn't generate a response. Please try again." };
    }

    return { answer: output.answer };
  }
);
