// Runs the conversation: listens to the user, asks the AI what kind of problem
// it is, then shows steps from the knowledge base.
import { ARTICLES, findArticle } from './articles.js';
import { findDanger, hideSecrets, search, nextStep, priorityOf, ticketText, IMPACT, URGENCY, STATUS } from './desk.js';
import { askAI, AI_NOTE } from './ai.js';

const $ = id => document.getElementById(id);
const MAX_QUESTIONS = 3;

// Everything a user or the AI writes goes in as plain text, never as HTML.
function el(tag, className, text) {
  const node = document.createElement(tag);
  if (className) node.className = className;
  if (text) node.textContent = text;
  return node;
}

const EXAMPLES = ['My Wi-Fi keeps dropping', 'My PC won’t turn on', 'The printer just sits there', 'Nobody can hear me on calls', 'I spilled coffee on my laptop'];

function newTicket() {
  const now = new Date();
  const two = n => String(n).padStart(2, '0');
  const random = Math.floor(Math.random() * 1296).toString(36).toUpperCase().padStart(2, '0');
  return {
    id: `GD-${two(now.getMonth() + 1)}${two(now.getDate())}-${two(now.getHours())}${two(now.getMinutes())}${random}`,
    opened: now.toLocaleString([], { dateStyle: 'medium', timeStyle: 'short' }),
    status: 'new', category: '', summary: '', impact: 3, urgency: 2,
    messages: [], tried: [], article: '', step: '', questions: 0, offered: false, mood: 'dead',
    choices: { kind: 'examples' },
  };
}

let ticket = newTicket();
let turn = 0; // goes up on every action, so a slow AI answer to an old message is ignored

// ---------- saving ----------

function save() {
  try { sessionStorage.setItem('gravedesk', JSON.stringify(ticket)); } catch { /* storage is off */ }
}
function load() {
  try {
    const old = JSON.parse(sessionStorage.getItem('gravedesk'));
    if (old?.id && Array.isArray(old.messages)) ticket = { ...ticket, ...old };
  } catch { /* nothing saved */ }
}

// ---------- drawing ----------

const allSteps = ARTICLES.flatMap(a => a.steps);

function stepCard(id, isCurrent) {
  const step = allSteps.find(s => s.id === id);
  const article = ARTICLES.find(a => a.steps.includes(step));
  const card = el('div', isCurrent ? 'step' : 'step old');
  card.append(el('p', 'small', `${article.title}, step ${article.steps.indexOf(step) + 1} of ${article.steps.length}`), el('h3', '', step.do));
  if (!isCurrent) return card;
  card.append(el('p', '', step.how));
  if (step.command) {
    const line = el('div', 'command');
    const copy = el('button', 'plain', 'Copy');
    copy.type = 'button';
    copy.addEventListener('click', () => copyText(step.command, copy, 'Copy'));
    line.append(el('code', '', step.command), copy);
    card.append(line);
  }
  return card;
}

function draw() {
  const lastStep = ticket.messages.findLastIndex(m => m.stepId);
  $('log').replaceChildren(...ticket.messages.map((m, i) =>
    m.stepId ? stepCard(m.stepId, i === lastStep && ticket.step === m.stepId) : el('p', `msg ${m.who}${m.danger ? ' danger' : ''}`, m.text)));
  if (!ticket.messages.length) $('log').append(el('p', 'msg desk', 'The desk is open. What died?'));

  const button = (text, run, plain = true) => {
    const b = el('button', plain ? 'plain' : '', text);
    b.type = 'button';
    b.addEventListener('click', run);
    return b;
  };
  const kinds = {
    none: () => [],
    examples: () => EXAMPLES.map(text => button(text, () => hear(text))),
    step: () => [
      button('That fixed it', () => stepResult('fixed it'), false),
      button('Didn’t help', () => stepResult('didn’t help')),
      button('I can’t do this one', () => stepResult('couldn’t do it')),
    ],
    pick: () => [
      ...ticket.choices.ids.map(id => button(findArticle(id).title, () => pick(id))),
      button('None of these', () => { say('user', 'None of these'); handOver('No problem. A person should look at this one.'); }),
    ],
  };
  $('choices').replaceChildren(...kinds[ticket.choices.kind]());
  $('scene').dataset.mood = ticket.mood;
  $('label').textContent = ticket.messages.length ? 'Add more detail' : 'What’s wrong?';

  const p = priorityOf(ticket.impact, ticket.urgency);
  $('t-id').textContent = ticket.id;
  $('t-priority').textContent = `P${p.level} ${p.name}`;
  $('t-status').textContent = STATUS[ticket.status];
  $('t-category').textContent = ticket.category || 'Not sorted yet';
  $('t-summary').textContent = ticket.summary || 'Not described yet';
  $('t-tried').replaceChildren(...ticket.tried.map(t => el('li', '', `${t.do}: ${t.result}`)));
  $('impact').value = ticket.impact;
  $('urgency').value = ticket.urgency;
  save();
}

const say = (who, text, extra) => ticket.messages.push({ who, text, ...extra });
const busy = on => { $('send').disabled = on; $('send').textContent = on ? 'Thinking…' : 'Send'; };

// ---------- what the desk can do ----------

function handOver(text) {
  Object.assign(ticket, { status: 'human', step: '', mood: 'dead', choices: { kind: 'none' } });
  say('desk', `${text} The ticket is ready: check who it affects and how urgent it is, then copy it for your IT team.`);
  draw();
}

function close() {
  Object.assign(ticket, { status: 'fixed', step: '', mood: 'happy', choices: { kind: 'none' } });
  say('desk', 'It lives. I’ve marked the ticket as fixed, and you can copy it if you want a record.');
  draw();
}

function showNextStep() {
  const step = nextStep(findArticle(ticket.article), ticket.tried);
  if (!step) return handOver('That’s everything I know for this one.');
  Object.assign(ticket, { status: 'open', step: step.id, mood: 'awake', choices: { kind: 'step' } });
  say('desk', step.do, { stepId: step.id });
  draw();
}

function useArticle(id) {
  ticket.article = id;
  ticket.category = findArticle(id).category;
}

function markStep(result) {
  const step = allSteps.find(s => s.id === ticket.step);
  if (step) ticket.tried.push({ id: step.id, do: step.do, result });
  ticket.step = '';
}

function stepResult(result) {
  turn++;
  busy(false);
  say('user', { 'fixed it': 'That fixed it', 'didn’t help': 'Didn’t help', 'couldn’t do it': 'I can’t do this one' }[result]);
  markStep(result);
  if (result === 'fixed it') close(); else showNextStep();
}

function pick(id) {
  turn++;
  say('user', findArticle(id).title);
  useArticle(id);
  showNextStep();
}

// Used if the AI is down or over its daily limit.
function withoutAI(text) {
  const found = search(text);
  if (ticket.article && !found.length) return ticket.step ? repeatStep() : handOver('I’m not sure what to try next.');
  if (found.length && (found.length === 1 || found[0].score > found[1].score)) {
    if (ticket.article === found[0].article.id && ticket.step) return repeatStep();
    useArticle(found[0].article.id);
    return showNextStep();
  }
  offerArticles(text);
}

// Lets the user choose: the likeliest articles if any words match, or all of them.
function offerArticles(text) {
  const found = search(text).slice(0, 4);
  const options = found.length ? found.map(f => f.article) : ARTICLES;
  say('desk', 'I’m not sure I know this one. Is it any of these?');
  ticket.mood = 'awake';
  ticket.choices = { kind: 'pick', ids: options.map(a => a.id) };
  draw();
}

function repeatStep() {
  const step = allSteps.find(s => s.id === ticket.step);
  Object.assign(ticket, { mood: 'awake', choices: { kind: 'step' } });
  say('desk', 'Got it, I’ve added that to the ticket. Give this one a try:');
  say('desk', step.do, { stepId: step.id });
  draw();
}

// ---------- hearing from the user ----------

async function hear(typed) {
  const text = hideSecrets(typed.trim());
  if (!text) return;
  const mine = ++turn;
  say('user', text);
  if (!ticket.summary) ticket.summary = text;

  // Safety first. This never waits for an AI.
  const danger = findDanger(text);
  if (danger) {
    ticket.category = danger.category;
    ticket.urgency = 1;
    ticket.article = '';
    say('desk', danger.advice, { danger: true });
    busy(false);
    return handOver('This one needs a person, not a how-to.');
  }

  ticket.mood = 'thinking';
  ticket.choices = { kind: 'none' };
  busy(true);
  draw();

  let answer = null;
  try {
    answer = await askAI({
      messages: ticket.messages.map(m => ({ who: m.who, text: m.text })),
      article: ticket.article, step: ticket.step, tried: ticket.tried.map(t => t.id),
    });
  } catch { /* use the plain search below */ }
  if (mine !== turn) return;
  busy(false);
  if (!answer) return withoutAI(text);

  if (answer.summary) ticket.summary = hideSecrets(answer.summary);
  if (answer.move === 'fixed') { if (ticket.step) markStep('fixed it'); return close(); }
  if (answer.move === 'human') {
    if (answer.askedForPerson || ticket.offered) return handOver('This one needs a person.');
    ticket.offered = true; // only check once, then stop asking
    return offerArticles(`${text} ${ticket.summary}`);
  }
  if (answer.move === 'ask' && ticket.questions < MAX_QUESTIONS) {
    ticket.questions++;
    Object.assign(ticket, { status: 'open', mood: 'awake', choices: { kind: ticket.step ? 'step' : 'none' } });
    say('desk', answer.question);
    return draw();
  }
  if (answer.article === 'none') return withoutAI(text);
  if (answer.article === ticket.article && ticket.step && !answer.lastStepFailed) return repeatStep();
  if (ticket.step && answer.lastStepFailed) markStep('didn’t help');
  useArticle(answer.article);
  showNextStep();
}

// ---------- wiring up the page ----------

async function copyText(text, button, label) {
  try { await navigator.clipboard.writeText(text); button.textContent = 'Copied'; } catch { button.textContent = 'Couldn’t copy'; }
  setTimeout(() => { button.textContent = label; }, 1800);
}

$('form').addEventListener('submit', event => {
  event.preventDefault();
  const text = $('text').value;
  if (!text.trim() || $('send').disabled) return $('text').focus();
  $('text').value = '';
  hear(text);
});
$('text').addEventListener('keydown', event => {
  if (event.key === 'Enter' && !event.shiftKey && !event.isComposing) { event.preventDefault(); $('form').requestSubmit(); }
});
$('reset').addEventListener('click', () => {
  turn++;
  busy(false);
  ticket = newTicket();
  draw();
  $('text').focus();
});
$('copy').addEventListener('click', () => copyText(ticketText(ticket), $('copy'), 'Copy ticket'));

for (const [id, options] of [['impact', IMPACT], ['urgency', URGENCY]]) {
  $(id).append(...Object.entries(options).map(([value, text]) => { const o = el('option', '', text); o.value = value; return o; }));
  $(id).addEventListener('change', () => { ticket[id] = Number($(id).value); draw(); });
}

$('drips').append(...[[3, 13, 54], [9, 7, 22], [17, 10, 38], [29, 6, 15], [38, 9, 30], [52, 6, 18], [63, 8, 26], [74, 12, 48], [82, 6, 16], [90, 9, 34], [96, 13, 60]].map(([x, w, h], i) => {
  const drip = el('i');
  drip.style.cssText = `--x:${x}%;--w:${w}px;--h:${h}px;animation-delay:${(i * 7 % 11) / 10}s`;
  return drip;
}));

$('note').textContent = AI_NOTE;
load();
if (ticket.mood === 'thinking') { ticket.mood = 'awake'; ticket.choices = { kind: ticket.step ? 'step' : 'none' }; } // the page was reloaded mid-answer
draw();
