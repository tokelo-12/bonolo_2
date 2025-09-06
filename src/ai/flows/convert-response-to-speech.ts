'use server';
/**
 * @fileOverview Converts the generated response into speech using a TTS model.
 *
 * - convertResponseToSpeech - A function that converts text to speech.
 * - ConvertResponseToSpeechInput - The input type for the convertResponseToSpeech function.
 * - ConvertResponseToSpeechOutput - The return type for the convertResponseToSpeech function.
 */

import {ai} from '@/ai/genkit';
import {z} from 'genkit';
import wav from 'wav';

const ConvertResponseToSpeechInputSchema = z.string().describe('The text response to convert to speech.');
export type ConvertResponseToSpeechInput = z.infer<typeof ConvertResponseToSpeechInputSchema>;

const ConvertResponseToSpeechOutputSchema = z.object({
  media: z.string().describe('The audio data URI of the converted speech in WAV format.'),
});
export type ConvertResponseToSpeechOutput = z.infer<typeof ConvertResponseToSpeechOutputSchema>;

export async function convertResponseToSpeech(input: ConvertResponseToSpeechInput): Promise<ConvertResponseToSpeechOutput> {
  return convertResponseToSpeechFlow(input);
}

const convertResponseToSpeechFlow = ai.defineFlow(
  {
    name: 'convertResponseToSpeechFlow',
    inputSchema: ConvertResponseToSpeechInputSchema,
    outputSchema: ConvertResponseToSpeechOutputSchema,
  },
  async (query) => {
    const { media } = await ai.generate({
      model: 'googleai/gemini-2.5-flash-preview-tts',
      config: {
        responseModalities: ['AUDIO'],
        speechConfig: {
          voiceConfig: {
            prebuiltVoiceConfig: { voiceName: 'Algenib' },
          },
        },
      },
      prompt: query,
    });
    if (!media) {
      throw new Error('no media returned');
    }
    const audioBuffer = Buffer.from(
      media.url.substring(media.url.indexOf(',') + 1),
      'base64'
    );
    return {
      media: 'data:audio/wav;base64,' + (await toWav(audioBuffer)),
    };
  }
);

async function toWav(
  pcmData: Buffer,
  channels = 1,
  rate = 24000,
  sampleWidth = 2
): Promise<string> {
  return new Promise((resolve, reject) => {
    const writer = new wav.Writer({
      channels,
      sampleRate: rate,
      bitDepth: sampleWidth * 8,
    });

    let bufs = [] as any[];
    writer.on('error', reject);
    writer.on('data', function (d) {
      bufs.push(d);
    });
    writer.on('end', function () {
      resolve(Buffer.concat(bufs).toString('base64'));
    });

    writer.write(pcmData);
    writer.end();
  });
}
