# Gravedesk

A gothic IT helpdesk. Describe what's wrong with your PC, try checked fixes one at a time, and get a support ticket you can copy.

Made by k1them0.

## What it does

- Works out which of 15 common Windows problems you have
- Asks a short question if it isn't sure
- Shows one fix at a time and remembers what you've tried
- Fills in a support ticket as you go, with a priority
- Spots dangerous problems, like a burning smell or a swollen battery, and tells you to stop

## Design choices

**The AI can't make up fixes.** It only picks an article from a fixed list. Every step comes from `public/articles.js`, so it can't suggest a harmful command.

**Safety checks run before the AI.** Smoke, spilled drinks and ransomware are caught by plain code, so the warning is instant and works when the AI is down.

**The user sets the priority.** It comes from impact and urgency, like a real helpdesk. The AI has no say in it.

**It works without AI.** If the AI is down or over its daily limit, a simple word search picks the article.

**Passwords are hidden.** Common ways of typing a password, and long card numbers, are removed before a message is saved or sent.

## Run it

You need [Node.js](https://nodejs.org) and a free Cloudflare account.

```
npm test          # run the tests
npm run dev       # run it on your computer (asks you to log in to Cloudflare for the AI)
npm run deploy    # put it online
```

The AI runs on Cloudflare Workers AI, so there's no API key. The free daily limit is shared by every project on the same Cloudflare account.

## Limits

- It only knows Windows PCs, and the steps are written for Windows 11.
- It doesn't send tickets anywhere. You copy them.
- The AI can pick the wrong article.
- Password hiding catches common wording, not every way someone could type one.
- 
