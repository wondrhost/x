
'use server';
/**
 * @fileOverview A simple chat flow that uses the Gemini API to respond to user questions, now with image support.
 *
 * - chat - A function that handles the chat interaction.
 * - ChatInput - The input type for the chat function.
 * - ChatOutput - The return type for the chat function.
 */

import { ai } from '@/ai/genkit';
import { z } from 'zod';

const ChatInputSchema = z.object({
  question: z.string().describe('The question asked by the user.'),
  photoDataUri: z
    .string()
    .optional()
    .describe(
      "An optional photo to accompany the question, as a data URI that must include a MIME type and use Base64 encoding. Expected format: 'data:<mimetype>;base64,<encoded_data>'."
    ),
  model: z.string().optional().describe('The AI model to use for the response.'),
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
  async ({ question, photoDataUri, model }) => {

    const promptText = `You are a helpful AI assistant named Wondr AI. Answer the user's question. If your answer includes a code snippet, you MUST wrap it in markdown-style triple backticks (\`\`\`). For example: \`\`\`html\n<div>Hello</div>\n\`\`\`\n\nUser Question: ${question}`;

    const prompt = photoDataUri
        ? [{ text: promptText }, { media: { url: photoDataUri } }]
        : promptText;

    const { output } = await ai.generate({
      ...(model && { model: `googleai/${model}` }),
      prompt: prompt,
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
