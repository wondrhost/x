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
import * as fs from 'fs';
import { Readable } from 'stream';
import type { MediaPart } from 'genkit';

const GenerateVideoFromScriptInputSchema = z.object({
  script: z.string().describe('The script or scenario to generate a video from.'),
  duration: z.number().min(5).max(8).describe('The duration of the video in seconds.'),
});
export type GenerateVideoFromScriptInput = z.infer<typeof GenerateVideoFromScriptInputSchema>;

const GenerateVideoFromScriptOutputSchema = z.object({
  videoDataUri: z.string().describe('The generated video as a data URI.'),
});
export type GenerateVideoFromScriptOutput = z.infer<typeof GenerateVideoFromScriptOutputSchema>;

export async function generateVideoFromScript(input: GenerateVideoFromScriptInput): Promise<GenerateVideoFromScriptOutput> {
  return generateVideoFromScriptFlow(input);
}

async function toBase64(video: MediaPart): Promise<string> {
    const fetch = (await import('node-fetch')).default;
    // Add API key before fetching the video.
    const videoDownloadResponse = await fetch(
      `${video.media!.url}&key=${process.env.GEMINI_API_KEY}`
    );
    if (
      !videoDownloadResponse ||
      videoDownloadResponse.status !== 200 ||
      !videoDownloadResponse.body
    ) {
      throw new Error('Failed to fetch video');
    }
  
    const buffer = await videoDownloadResponse.arrayBuffer();
    return Buffer.from(buffer).toString('base64');
}

const generateVideoFromScriptFlow = ai.defineFlow(
  {
    name: 'generateVideoFromScriptFlow',
    inputSchema: GenerateVideoFromScriptInputSchema,
    outputSchema: GenerateVideoFromScriptOutputSchema,
  },
  async (input) => {
    let { operation } = await ai.generate({
        model: 'googleai/veo-2.0-generate-001',
        prompt: input.script,
        config: {
          durationSeconds: input.duration,
          aspectRatio: '16:9',
        },
    });

    if (!operation) {
        throw new Error('Expected the model to return an operation');
    }

    // Wait until the operation completes. Note that this may take some time.
    while (!operation.done) {
        operation = await ai.checkOperation(operation);
        // Sleep for 5 seconds before checking again.
        await new Promise((resolve) => setTimeout(resolve, 5000));
    }

    if (operation.error) {
        throw new Error('failed to generate video: ' + operation.error.message);
    }

    const video = operation.output?.message?.content.find((p) => !!p.media);
    if (!video) {
        throw new Error('Failed to find the generated video');
    }

    const videoBase64 = await toBase64(video);
    const contentType = video.media?.contentType || 'video/mp4';

    return { videoDataUri: `data:${contentType};base64,${videoBase64}` };
  }
);
