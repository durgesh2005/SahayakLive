import { genkit } from 'genkit';
import { googleAI, gemini15Flash } from '@genkit-ai/googleai';
import { z } from 'zod';

// Initialize Genkit with Google AI
export const ai = genkit({
  plugins: [
    googleAI({
      apiKey: process.env.GOOGLE_AI_API_KEY || 'AIzaSyAmA-waqhpwlXLTXPqyAb9SSOdsrfcsi8o',
    }),
  ],
  model: gemini15Flash, // set default model
});

// Define schemas for AI responses
export const ChatMessageSchema = z.object({
  role: z.enum(['user', 'assistant', 'system']),
  content: z.string(),
  timestamp: z.date().optional(),
});

export const StudentProfileSchema = z.object({
  uid: z.string(),
  email: z.string().email(),
  firstName: z.string(),
  lastName: z.string(),
  locale: z.string(),
  academicLevel: z.string().optional(),
  major: z.string().optional(),
  interests: z.array(z.string()).optional(),
});

export const AIResponseSchema = z.object({
  message: z.string(),
  intent: z.enum(['academic', 'administrative', 'support', 'general']),
  confidence: z.number().min(0).max(1),
  suggestedActions: z.array(z.string()).optional(),
  requiresHumanEscalation: z.boolean().optional(),
  language: z.string().optional(),
});

export type ChatMessage = z.infer<typeof ChatMessageSchema>;
export type StudentProfile = z.infer<typeof StudentProfileSchema>;
export type AIResponse = z.infer<typeof AIResponseSchema>;

// AI Model configurations
export const AI_MODELS = {
  // Primary model for general conversations
  PRIMARY: gemini15Flash,
  // Fast model for simple queries
  FAST: gemini15Flash,
  // Advanced model for complex reasoning
  ADVANCED: gemini15Flash,
} as const;

// Language configurations
export const SUPPORTED_LANGUAGES = {
  en: 'English',
  hi: 'Hindi',
  es: 'Spanish',
  fr: 'French',
  ar: 'Arabic',
  zh: 'Chinese',
} as const;

export type SupportedLanguage = keyof typeof SUPPORTED_LANGUAGES;
