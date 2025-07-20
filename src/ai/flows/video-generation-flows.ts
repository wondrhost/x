
'use server';
/**
 * @fileOverview Flows to handle asynchronous video generation.
 *
 * - startVideoGeneration: Initiates video generation and returns an operation ID.
 * - checkVideoGenerationStatus: Checks the status of a generation operation.
 */

import { ai } from '@/ai/genkit';
import { z } from 'zod';
import type { MediaPart } from 'genkit';

// Input for starting the generation
const StartVideoGenerationInputSchema = z.object({
  script: z.string().describe('The script or scenario for the video.'),
  duration: z.number().min(5).max(8).describe('The duration of the video in seconds.'),
});
export type StartVideoGenerationInput = z.infer<typeof StartVideoGenerationInputSchema>;

// Output after starting generation
const StartVideoGenerationOutputSchema = z.object({
  operationId: z.string().describe('The ID of the long-running video generation operation.'),
});
export type StartVideoGenerationOutput = z.infer<typeof StartVideoGenerationOutputSchema>;

export async function startVideoGeneration(input: StartVideoGenerationInput): Promise<StartVideoGenerationOutput> {
  let { operation } = await ai.generate({
      model: 'googleai/veo-2.0-generate-001',
      prompt: input.script,
      config: {
        durationSeconds: input.duration,
        aspectRatio: '16:9',
      },
  });

  if (!operation) {
      throw new Error('Failed to start video generation operation.');
  }

  return { operationId: operation.name };
}


// Input for checking status
const CheckVideoStatusInputSchema = z.string().describe('The operation ID to check.');
export type CheckVideoStatusInput = z.infer<typeof CheckVideoStatusInputSchema>;

// Output from checking status
const CheckVideoStatusOutputSchema = z.object({
    done: z.boolean(),
    videoDataUri: z.string().optional().describe('The generated video as a data URI if done.'),
    error: z.string().optional().describe('An error message if the operation failed.'),
});
export type CheckVideoStatusOutput = z.infer<typeof CheckVideoStatusOutputSchema>;


async function toBase64(video: MediaPart): Promise<string> {
    const fetch = (await import('node-fetch')).default;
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


export async function checkVideoGenerationStatus(operationId: CheckVideoStatusInput): Promise<CheckVideoStatusOutput> {
    let operation = await ai.checkOperation({name: operationId});

    if (!operation.done) {
        return { done: false };
    }

    if (operation.error) {
        return { done: true, error: operation.error.message };
    }

    const video = operation.output?.message?.content.find((p) => !!p.media);
    if (!video) {
        return { done: true, error: 'Failed to find the generated video in the operation output.' };
    }

    const videoBase64 = await toBase64(video);
    const contentType = video.media?.contentType || 'video/mp4';

    return { done: true, videoDataUri: `data:${contentType};base64,${videoBase64}` };
}
