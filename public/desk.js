// The helpdesk's rules. No AI in this file, so it always gives the same answer.
import { ARTICLES } from './articles.js';

// ---------- things that must never wait for an AI ----------

const DANGERS = [
  {
    id: 'fire', category: 'Safety',
    test: /\b(?:burning|burnt|burned|smoke|smoking|sparks?|sparking|on fire|melt(?:ed|ing)|electric shock)\b/i,
    advice: 'Stop using it now. If you can do it safely, switch it off at the wall and unplug it. Don’t turn it back on. If there are flames or smoke, get out and call 999, or 911 in the US.',
  },
  {
    id: 'battery', category: 'Safety',
    test: /\b(?:swollen|bulging|puffed|leaking)\b[^.!?\n]{0,30}\bbatter(?:y|ies)\b|\bbatter(?:y|ies)\b[^.!?\n]{0,30}\b(?:swollen|swelling|bulging|puffed|leaking)\b/i,
    advice: 'Stop using it and don’t charge it. A swollen battery can catch fire. Don’t press on it or puncture it. Move it away from anything that burns if you can do that safely.',
  },
  {
    id: 'liquid', category: 'Safety',
    test: /\b(?:spilled|spilt|spill|dropped (?:it )?in|water damage|got wet|soaked)\b/i,
    advice: 'If you can do it with dry hands, switch it off at the wall and unplug it. Leave it off, even if it seems fine. Turning it on while it’s wet can kill it.',
  },
  {
    id: 'ransom', category: 'Security',
    test: /\b(?:ransom(?:ware)?|files (?:are|were|have been|got) (?:encrypted|locked)|pay (?:in )?bitcoin)\b/i,
    advice: 'Disconnect it from Wi-Fi and unplug the network cable now, so it can’t spread. Leave it switched on. Don’t pay, and don’t plug in a backup drive.',
  },
  {
    id: 'remote', category: 'Security',
    test: /\b(?:gave (?:him|her|them|someone) (?:access|control|remote)|let (?:him|her|them|someone) (?:in|connect|control|take over)|(?:moving|moves) (?:by itself|on its own))\b/i,
    advice: 'Disconnect it from the internet now. If you gave anyone card or bank details, call your bank on the number on your card. Change your important passwords from a different device.',
  },
];

export const findDanger = text => DANGERS.find(d => d.test.test(text)) || null;

// ---------- keeping secrets out ----------

// Runs before a message is saved, shown in the ticket or sent to the AI.
export function hideSecrets(text) {
  return text
    .replace(/\b(pass(?:word|code)|pin)(\s*(?:is|was|=|:)\s*)(?!(?:not|wrong|incorrect|expired|correct|right|being|gone)\b)\S+/gi, '$1$2[hidden]')
    .replace(/\b\d(?:[ -]?\d){12,18}\b/g, '[hidden number]');
}

// ---------- search, for when the AI isn't available ----------

export function search(text) {
  const message = ' ' + text.toLowerCase().replace(/[^a-z0-9’'-]+/g, ' ') + ' ';
  return ARTICLES
    .map(article => {
      // Longer phrases say more than single words, so they score more.
      const score = article.words.filter(w => message.includes(' ' + w + ' ')).reduce((sum, w) => sum + w.split(' ').length, 0);
      return { article, score };
    })
    .filter(r => r.score > 0)
    .sort((a, b) => b.score - a.score);
}

export const nextStep = (article, tried) => article?.steps.find(s => !tried.some(t => t.id === s.id)) || null;

// ---------- priority ----------

export const IMPACT = { 1: 'Everyone', 2: 'A few people', 3: 'Just me' };
export const URGENCY = { 1: 'I can’t work at all', 2: 'I can work, but slowly', 3: 'It can wait' };
const PRIORITY = { 1: 'Critical', 2: 'High', 3: 'Medium', 4: 'Low', 5: 'Planned' };

// The impact and urgency grid that real helpdesks use. The user picks both, so
// the AI has no say in how urgent a ticket is.
export function priorityOf(impact, urgency) {
  const level = Number(impact) + Number(urgency) - 1;
  return { level, name: PRIORITY[level] };
}

// ---------- the ticket ----------

export const STATUS = { new: 'New', open: 'Working on it', human: 'Needs a person', fixed: 'Fixed' };

export function ticketText(t) {
  const p = priorityOf(t.impact, t.urgency);
  const tried = t.tried.length
    ? t.tried.map((s, i) => `${i + 1}. ${s.do}: ${s.result}`).join('\n')
    : 'Nothing yet';
  return [
    `Ticket: ${t.id}`,
    `Status: ${STATUS[t.status]}`,
    `Priority: P${p.level} ${p.name}`,
    `Affects: ${IMPACT[t.impact]}`,
    `Urgency: ${URGENCY[t.urgency]}`,
    `Category: ${t.category || 'Not sorted yet'}`,
    `Opened: ${t.opened}`,
    '',
    'Problem',
    t.summary || 'Not described yet',
    '',
    'Already tried',
    tried,
    '',
    'What the user said',
    ...t.messages.filter(m => m.who === 'user').map(m => `- ${m.text}`),
  ].join('\n');
}
