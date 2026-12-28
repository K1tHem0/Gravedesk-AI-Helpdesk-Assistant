// Runs on Cloudflare. The files in /public are served automatically, so this
// only has to handle POST /api/triage.
import { INSTRUCTIONS, SCHEMA, cleanReply, cleanRequest, packConversation } from '../public/ai-shared.js';

const MODEL = '@cf/meta/llama-3.3-70b-instruct-fp8-fast';
const reply = (body, status = 200) => Response.json(body, { status, headers: { 'cache-control': 'no-store' } });

export default {
  async fetch(request, env) {
    const url = new URL(request.url);
    if (url.pathname !== '/api/triage') return new Response('Not found', { status: 404 });
    if (request.method !== 'POST') return reply({ error: 'Use POST.' }, 405);

    // Only accept calls from this site's own page.
    const origin = request.headers.get('origin');
    if (origin && origin !== url.origin) return reply({ error: 'Not allowed.' }, 403);

    const raw = await request.text();
    if (raw.length > 40000) return reply({ error: 'Too long.' }, 413);
    let conversation = null;
    try { conversation = cleanRequest(JSON.parse(raw)); } catch { /* handled below */ }
    if (!conversation) return reply({ error: 'Describe the problem first.' }, 400);

    try {
      const result = await env.AI.run(MODEL, {
        messages: [
          { role: 'system', content: INSTRUCTIONS },
          { role: 'user', content: packConversation(conversation) },
        ],
        response_format: { type: 'json_schema', json_schema: SCHEMA },
        max_tokens: 300,
        temperature: 0.1,
      });
      const { move, article, askedForPerson, lastStepFailed, question, summary } = cleanReply(result.response);
      return reply({ move, article, asked_for_person: askedForPerson, last_step_failed: lastStepFailed, question, summary });
    } catch (error) {
      // Log the reason, never the conversation: it may hold private details.
      console.error('Triage failed:', error?.message);
      return reply({ error: 'The AI isn’t available.' }, 502);
    }
  },
};
