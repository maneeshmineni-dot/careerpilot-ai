import { GoogleGenAI } from "@google/genai";
import * as dotenv from 'dotenv';

dotenv.config();

const apiKey = process.env.GEMINI_API_KEY || '';

if (!apiKey) {
  console.warn('Missing GEMINI_API_KEY');
}

export const ai = new GoogleGenAI({
  apiKey: apiKey,
});
