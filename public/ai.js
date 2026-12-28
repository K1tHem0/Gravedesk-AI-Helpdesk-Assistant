// Asks the site's own server for the AI's decision.
import { cleanReply } from './ai-shared.js';

export const AI_NOTE = 'Your messages go to an AI model on Cloudflare. Don’t include passwords or personal details.';

export async function askAI(request) {
  const response = await fetch('/api/triage', {
    method: 'POST',
    headers: { 'content-type': 'application/json' },
    body: JSON.stringify(request),
  });
  if (!response.ok) throw new Error('AI unavailable');
  return cleanReply(await response.json());
}
