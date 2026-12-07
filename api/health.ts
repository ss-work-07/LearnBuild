import { json } from './_lib/guard.js';

/** Lets the app decide up front whether to offer speaking (AI on) or typing only (AI off). */
export function GET() {
  return json({ ai: !!process.env.GEMINI_API_KEY, model: process.env.GEMINI_MODEL || 'gemini-2.5-flash' });
}
