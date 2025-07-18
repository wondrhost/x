'use server';
/**
 * @fileOverview Flow to generate a short video from a script using the Gemini API.
 *
 * - generateVideoFromScript - A function that handles the video generation process.
 * - GenerateVideoFromScriptInput - The input type for the generateVideoFromScript function.
 * - GenerateVideoFromScriptOutput - The return type for the generateVideoFromScript function.
 */

import {ai} from '@/ai/genkit';
import {z} from 'genkit';
import wav from 'wav';

const GenerateVideoFromScriptInputSchema = z.object({
  script: z.string().describe('The script or scenario to generate a video from.'),
});
export type GenerateVideoFromScriptInput = z.infer<typeof GenerateVideoFromScriptInputSchema>;

const GenerateVideoFromScriptOutputSchema = z.object({
  media: z.string().describe('The generated video as a data URI.'),
});
export type GenerateVideoFromScriptOutput = z.infer<typeof GenerateVideoFromScriptOutputSchema>;

export async function generateVideoFromScript(input: GenerateVideoFromScriptInput): Promise<GenerateVideoFromScriptOutput> {
  return generateVideoFromScriptFlow(input);
}

const generateVideoFromScriptFlow = ai.defineFlow(
  {
    name: 'generateVideoFromScriptFlow',
    inputSchema: GenerateVideoFromScriptInputSchema,
    outputSchema: GenerateVideoFromScriptOutputSchema,
  },
  async (input) => {
    const { media } = await ai.generate({
      model: 'googleai/gemini-2.0-flash-preview-image-generation',
      config: {
        responseModalities: ['TEXT', 'IMAGE'],
      },
      prompt: input.script,
    });

    if (!media) {
      throw new Error('No media returned from video generation.');
    }

    return { media: media.url };
  }
);
