
'use server';
/**
 * @fileOverview Translates text from a source language to a target language.
 *
 * - translateText - A function that handles the text translation.
 * - TranslateTextInput - The input type for the translateText function.
 * - TranslateTextOutput - The return type for the translateText function.
 */

import { ai } from '@/ai/genkit';
import { z } from 'zod';
import {translate as getLanguages} from 'google-translate-api-x';

const TranslateTextInputSchema = z.object({
  text: z.string().describe('The text to translate.'),
  sourceLanguage: z.string().describe('The source language of the text (e.g., "English").'),
  targetLanguage: z.string().describe('The target language for the translation (e.g., "Spanish").'),
});
export type TranslateTextInput = z.infer<typeof TranslateTextInputSchema>;

const TranslateTextOutputSchema = z.object({
  translatedText: z.string().describe('The translated text.'),
});
export type TranslateTextOutput = z.infer<typeof TranslateTextOutputSchema>;

export async function translateText(input: TranslateTextInput): Promise<TranslateTextOutput> {
  return translateTextFlow(input);
}

const translateTextFlow = ai.defineFlow(
  {
    name: 'translateTextFlow',
    inputSchema: TranslateTextInputSchema,
    outputSchema: TranslateTextOutputSchema,
  },
  async ({ text, sourceLanguage, targetLanguage }) => {
    const prompt = `Translate the following text from ${sourceLanguage} to ${targetLanguage}. Only provide the translated text, without any additional comments or explanations.\n\nText: "${text}"`;

    const { output } = await ai.generate({
      prompt: prompt,
      output: {
        schema: z.object({ translatedText: z.string() }),
      }
    });
    
    if (!output?.translatedText) {
        return { translatedText: "Sorry, I couldn't translate that. Please try again." };
    }

    return { translatedText: output.translatedText };
  }
);

export const getSupportedLanguages = ai.defineFlow(
    {
      name: 'getSupportedLanguages',
      outputSchema: z.record(z.string()),
    },
    async () => {
      return getLanguages.languages;
    }
);
