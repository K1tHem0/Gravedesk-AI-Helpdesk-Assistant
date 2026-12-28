import test from 'node:test';
import assert from 'node:assert/strict';
import { ARTICLES } from '../public/articles.js';
import { findDanger, hideSecrets, search, nextStep, priorityOf, ticketText } from '../public/desk.js';
import { cleanReply, cleanRequest } from '../public/ai-shared.js';
import worker from '../src/worker.js';

test('articles are complete and every id is used once', () => {
  const ids = ARTICLES.flatMap(a => [a.id, ...a.steps.map(s => s.id)]);
  assert.equal(new Set(ids).size, ids.length);
  for (const a of ARTICLES) {
    assert.ok(a.title && a.category && a.words.length && a.steps.length >= 3, a.id);
    for (const s of a.steps) assert.ok(s.do && s.how, s.id);
  }
});

test('search finds the right article', () => {
  const cases = {
    'my wifi keeps dropping': 'internet', 'the printer just sits there': 'printer', 'PC won’t turn on': 'no-power',
    'got a blue screen': 'blue-screen', 'nobody can’t hear me on calls': 'camera-mic', 'everything is so slow': 'slow',
    'it says no signal on the monitor': 'no-display', 'i forgot my password': 'password',
  };
  for (const [text, id] of Object.entries(cases)) assert.equal(search(text)[0]?.article.id, id, text);
  assert.deepEqual(search('what is the capital of France'), []);
});

test('dangerous problems are caught, ordinary ones are not', () => {
  for (const [text, id] of [['there is a burning smell', 'fire'], ['my laptop battery is swollen', 'battery'], ['I spilled coffee on it', 'liquid'], ['all my files are encrypted', 'ransom'], ['I gave them access to my PC', 'remote']]) {
    assert.equal(findDanger(text)?.id, id, text);
  }
  for (const text of ['my battery runs out fast', 'the fan is loud', 'wifi is dead', 'I let it update']) assert.equal(findDanger(text), null, text);
});

test('secrets are hidden', () => {
  assert.equal(hideSecrets('my password is hunter2 ok'), 'my password is [hidden] ok');
  assert.equal(hideSecrets('card 4111 1111 1111 1111'), 'card [hidden number]');
  assert.equal(hideSecrets('my password is wrong'), 'my password is wrong');
  assert.equal(hideSecrets('stop code 0x0000007B'), 'stop code 0x0000007B');
});

test('steps come in order and run out', () => {
  const a = ARTICLES[0];
  assert.equal(nextStep(a, []).id, a.steps[0].id);
  assert.equal(nextStep(a, [a.steps[0]]).id, a.steps[1].id);
  assert.equal(nextStep(a, a.steps), null);
});

test('priority grid', () => {
  assert.deepEqual(priorityOf(1, 1), { level: 1, name: 'Critical' });
  assert.deepEqual(priorityOf(3, 2), { level: 4, name: 'Low' });
  assert.deepEqual(priorityOf(3, 3), { level: 5, name: 'Planned' });
});

test('ticket holds what a technician needs', () => {
  const text = ticketText({ id: 'GD-1', status: 'human', impact: 2, urgency: 1, category: 'Network', opened: 'today', summary: 'No Wi-Fi', tried: [{ do: 'Restart the router', result: 'didn’t help' }], messages: [{ who: 'user', text: 'wifi broke' }, { who: 'desk', text: 'x' }] });
  for (const part of ['GD-1', 'P2 High', 'No Wi-Fi', 'Restart the router: didn’t help', '- wifi broke']) assert.ok(text.includes(part), part);
});

test('bad AI replies are made safe', () => {
  const base = { last_step_failed: false, question: '', summary: 's' };
  assert.equal(cleanReply({ ...base, move: 'fix', article: 'delete-system32' }).move, 'human');
  assert.equal(cleanReply({ ...base, move: 'ask', article: 'internet' }).move, 'fix');
  assert.equal(cleanReply({ ...base, move: 'ask', article: 'password', question: 'What is your password?' }).move, 'fix');
  assert.equal(cleanReply({ ...base, move: 'ask', article: 'password', question: 'Is this a work account?' }).move, 'ask');
  assert.equal(cleanReply({ ...base, move: 'human', article: 'camera-mic' }).move, 'fix');
  assert.equal(cleanReply({ ...base, move: 'human', article: 'camera-mic', asked_for_person: true }).move, 'human');
  assert.throws(() => cleanReply({ move: 'format', article: 'slow' }));
  assert.throws(() => cleanReply('not json'));
});

test('bad requests are refused and long ones are cut', () => {
  assert.equal(cleanRequest({}), null);
  assert.equal(cleanRequest({ messages: [{ who: 'desk', text: 'hi' }] }), null);
  const out = cleanRequest({ messages: [{ who: 'user', text: 'a'.repeat(5000) }], article: 'nope', tried: ['x', 'slow-restart'] });
  assert.equal(out.messages[0].text.length, 1000);
  assert.equal(out.article, '');
  assert.deepEqual(out.tried, ['Restart it']);
});

test('worker answers, refuses and survives an AI failure', async () => {
  const send = (body, env, extra = {}) => worker.fetch(new Request('https://site.example/api/triage', { method: 'POST', headers: { origin: 'https://site.example', ...extra }, body: JSON.stringify(body) }), env);
  const good = { AI: { run: async () => ({ response: { move: 'fix', article: 'slow', last_step_failed: false, question: '', summary: 'Slow PC' } }) } };
  const bad = { AI: { run: async () => { throw new Error('limit'); } } };
  const body = { messages: [{ who: 'user', text: 'slow pc' }] };
  const ok = await send(body, good);
  assert.equal(ok.status, 200);
  assert.equal(cleanReply(await ok.json()).article, 'slow');
  assert.equal((await send({}, good)).status, 400);
  assert.equal((await send(body, good, { origin: 'https://other.example' })).status, 403);
  assert.equal((await send(body, bad)).status, 502);
  assert.equal((await worker.fetch(new Request('https://site.example/nope'), good)).status, 404);
});
