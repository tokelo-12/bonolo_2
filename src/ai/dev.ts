import { config } from 'dotenv';
config();

import '@/ai/flows/analyze-user-issue.ts';
import '@/ai/flows/convert-response-to-speech.ts';
import '@/ai/flows/transcribe-user-speech.ts';
import '@/ai/flows/generate-response-in-detected-language.ts';
import '@/ai/flows/detect-user-language.ts';