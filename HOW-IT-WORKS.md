# How it works

Read this with the code open. The aim is that you could explain every part in an interview.

## The files

| File | Job |
| --- | --- |
| `public/articles.js` | The problems and their fixes |
| `public/desk.js` | Safety checks, search, priority and the ticket text |
| `public/ai-shared.js` | Instructions for the AI, and checks on its answers |
| `public/ai.js` | Asks the server for the AI's decision |
| `public/app.js` | Runs the conversation and draws the page |
| `public/scene.js` | Moves the haunted PC, the candles and the blood |
| `public/ascii.js` | Draws grids of characters, quickly |
| `public/art.js` | The pictures, already turned into characters |
| `src/worker.js` | Runs on Cloudflare and talks to the AI |
| `test/desk.test.js` | Checks that it all still works |

## What happens when you send a message

1. `hideSecrets()` removes passwords and card numbers.
2. `findDanger()` looks for fire, liquid, bad batteries, ransomware or someone else in control. If it finds one, the desk gives safety advice and stops there.
3. The conversation goes to `src/worker.js`, which passes it to the AI.
4. The AI picks a move: **ask** a question, show a **fix**, mark it **fixed**, or pass it to a **human**. It also writes a short summary for the ticket.
5. `cleanReply()` checks the answer. An article that doesn't exist becomes "human". If the AI gives up even though an article fits, the code shows the fix anyway.
6. `app.js` shows the next step you haven't tried.

"Didn't help" doesn't use the AI at all. The code just moves to the next step, which is faster and saves the daily limit.

## Priority

Two questions, each scored 1 to 3:

- **Impact:** how many people does it affect?
- **Urgency:** how badly does it stop work?

Priority = impact + urgency - 1. So 1 and 1 gives **P1 Critical**, and 3 and 3 gives **P5 Planned**. Many real helpdesks use a grid like this.

## Questions you might get asked

**Why not let the AI write the fixes?**
AI can sound sure and still be wrong. A bad command could break someone's PC. Here, the worst it can do is pick the wrong article.

**What do you call that?**
Grounding: the AI's answers are tied to information you've checked.

**What happens if the AI is down?**
`search()` counts matching words and picks the best article. If it's a tie, the user chooses.

**Why check for danger with code and not AI?**
It has to be instant and work every time. AI can be slow, down or wrong.

**How do you stop someone tricking the AI?**
The AI is told to treat messages as descriptions, not instructions. More importantly, it has nothing dangerous to give away: it can only pick from the list, ask a question or write a summary.

**Did anything go wrong while you were building it?**
Yes. In the first live test, someone said their friends couldn't hear them on Discord. The AI described the problem perfectly, then passed it to a person when it should have shown the microphone fixes. It had been choosing what to do before describing the problem. Now it has to describe the problem and pick an article first, and the code overrules it if it gives up when an article fits.

**What would you add next?**
Sending tickets to a real system, articles for Mac and phones, and a count of which fixes work most often.
