# 🛡️ AidSentry

**Check a crisis message or donation request before you share it or send money.**

AidSentry is a web app that gives a quick *risk check* for crisis-related messages, viral posts and donation requests. Paste a message and get a risk score, the red flags found, the likely scam type, a plain-language explanation and safe next steps.

Built solo for **ForgeHacks December 2026**.

- 🔗 **Live demo:** https://aidsentry.vercel.app/
- 🎥 **Demo video:** https://youtu.be/HTEFCeqNQIw

> ⏳ The backend runs on a free host that sleeps when idle. **The first check may take up to a minute** while it wakes up.

> ⚠️ **Disclaimer:** AidSentry is a risk check, not a verdict. It can be wrong. It is not legal, medical or financial advice. Always confirm with official sources before donating.

---

## The problem

Crises such as floods, earthquakes and conflicts attract two kinds of harm: **fake-charity scams** and **viral misinformation**. Both spread fastest through family chat groups and social feeds, where people forward an urgent "donate now" post before anyone checks it. Victims lose money, and real aid efforts lose trust and donations.

## Who it is for

Everyday people about to forward a crisis post or send money, for example a family-group member holding a "donate now, only 2 hours left!" message.

## How it works

Every check runs through a hybrid pipeline. It is **not** just an LLM wrapper.

```mermaid
flowchart LR
    A[User pastes message] --> B[React frontend]
    B -->|POST /api/check| C[Express API]
    C --> D[1. Rule checks]
    D --> E[2. Database lookup]
    D --> F[3. AI analysis]
    E --> G[4. Score combiner]
    F --> G
    G --> H[Risk level, red flags, explanation, next steps]
```

1. **Rule checks (Node.js, no network).** Extracts links and flags suspicious signs (see the list below).
2. **Database lookup (MongoDB).** Compares link domains against a collection of known scam and suspicious domains, including matches behind added subdomains.
3. **AI analysis (Google Gemini).** The message plus the rule findings go to the model, which must return JSON. The JSON is validated with **zod**, with one retry on invalid output. The prompt treats the message as untrusted data to reduce prompt-injection risk.
4. **Score combiner.** Rules and AI are blended into one 0 to 100 score, and the database can only *raise* risk, never lower it (see Scoring).

**If the AI is unavailable** (timeout, rate limit, outage), the app still returns a result from the rules and database, and the interface says so.

### What the rule checks look for

- Shortened links (bit.ly and similar)
- Unusual domain endings (such as `.top`, `.xyz`)
- Links that use raw IP addresses or disguised look-alike (punycode) characters
- Unusually long or cluttered web addresses
- Crisis-themed domains that look made up for the occasion
- Domains that imitate well-known charities
- Requests for OTPs, PINs, passwords, card or ID details
- Urgency and time-pressure wording
- Pressure to share or forward widely
- Hard-to-trace payment methods (gift cards, crypto, wire transfer, mobile wallets such as bKash, Nagad, Rocket and Upay)

## Scoring

```
rules score   = sum of triggered rule weights, capped at 100
AI score      = 50 + (base - 50) x confidence      (base: Low 10, Medium 50, High 90)
blend         = 0.4 x rules + 0.6 x AI             (rules only if the AI is unavailable)
database      = known scam domain 90, suspicious domain 60,
                previously reported message 50 + 10 per report (max 85)
final score   = max(blend, database)
risk level    = High if 65 or more, Medium if 30 to 64, Low below 30
```

A missing database match is **not** treated as evidence of safety, which is why the database can only raise the score. The weights are hand-tuned starting values, not trained or validated statistics.

## Tech stack

| Layer | Tools |
|---|---|
| Frontend | React (Vite), Tailwind CSS |
| Backend | Node.js, Express |
| Database | MongoDB Atlas (free tier), Mongoose |
| AI | Google Gemini API (structured JSON output) |
| Validation | zod |
| Protection | express-rate-limit (20 checks per minute per IP) |
| Tests | Node's built-in test runner |

## Features that work

- Paste-and-check interface with a privacy warning and a disclaimer
- Risk score ring, level, scam type, explanation, red flags and next steps
- Rule engine with unit tests
- Known-domain database lookup
- AI analysis with validated JSON output
- Graceful fallback to rules and database when the AI is unavailable
- Request validation (1 to 2000 characters) and rate limiting
- Loading state and clear error messages

## Privacy

- AidSentry does **not** store the messages you check, and message text is not written to server logs.
- Your message **is sent to the Google Gemini API** for analysis. Depending on the API tier and the provider's terms, content sent to the API may be used to improve the provider's products, so **do not paste private information** such as passwords, OTPs, card numbers or ID numbers. The app shows this warning above the input.

## Limitations (please read)

- The rules are **heuristics**. They can miss real scams and can flag harmless messages, for example a legitimate charity that uses an unusual domain.
- The known-domain database contains a **small set of fictional demo entries** used for testing and the demo video. It is not a real threat feed.
- The list of official charity domains used by the look-alike check is a short starter list.
- The AI can be wrong or overconfident. A "Low" result does not mean a message is safe.
- AidSentry cannot verify whether a specific charity, event or claim is real.
- Detection works best on English text. Other languages have not been tested.
- It was not evaluated on a large dataset, so no accuracy figures are claimed.
- Free hosting tiers can be slow on the first request after a period of inactivity, and AI free-tier limits can cause the rules-only fallback.

## API

### `GET /api/health`
```json
{ "ok": true, "db": true }
```

### `POST /api/check`
Request:
```json
{ "message": "text to check (1 to 2000 characters)" }
```
Response (example values):
```json
{
  "score": 94,
  "riskLevel": "High",
  "scamType": "Phishing and financial fraud",
  "explanation": "...",
  "redFlags": ["..."],
  "nextSteps": ["..."],
  "aiUsed": true,
  "breakdown": { "rules": 100, "database": 90, "ai": 90 }
}
```
Errors: `400` for an invalid message, `429` when rate limited.

## Run it locally

**Requirements:** Node.js 18 or newer, a free MongoDB Atlas cluster, and a Google Gemini API key.

```bash
git clone https://github.com/mahedihshayek/AidSentry.git
cd AidSentry
```

**Backend**
```bash
cd Backend
npm install
cp .env.example .env     # on Windows PowerShell: copy .env.example .env
# fill in the values in .env (see below)
node seed.js             # loads the demo scam domains
npm run dev              # starts on http://localhost:5001
```

**Frontend** (in a second terminal)
```bash
cd Frontend
npm install
cp .env.example .env     # on Windows PowerShell: copy .env.example .env
npm run dev              # opens on http://localhost:5173
```

### Environment variables

`Backend/.env`

| Variable | Purpose |
|---|---|
| `PORT` | Server port (default 5001) |
| `MONGODB_URI` | MongoDB Atlas connection string |
| `CLIENT_ORIGIN` | Allowed frontend URL(s), comma-separated |
| `GEMINI_API_KEY` | Google Gemini API key |
| `GEMINI_MODEL` | Gemini model ID to use |

`Frontend/.env`

| Variable | Purpose |
|---|---|
| `VITE_API_URL` | Backend URL, for example `http://localhost:5001` |

Never commit `.env` files. They are listed in `.gitignore`.

### Run the tests
```bash
cd Backend
npm test
```
The tests cover the rule engine and the scoring logic.

## Project structure

```
AidSentry/
├── Frontend/             React (Vite) + Tailwind
│   └── src/
│       ├── components/   Header, MessageInput, ResultCard, RiskBadge, ...
│       ├── api.js        calls the backend
│       └── levels.js     risk colors
└── Backend/              Node + Express + MongoDB
    ├── server.js
    ├── routes/           POST /api/check
    ├── controllers/
    ├── services/
    │   ├── rules.js      rule-based checks
    │   ├── dbLookup.js   known-domain lookup
    │   ├── llm.js        Gemini call + zod validation
    │   ├── scoring.js    score combiner
    │   └── pipeline.js   rules -> DB + AI -> score
    ├── models/           KnownDomain, Report
    ├── tests/
    └── seed.js           demo data
```

## Built during the hackathon

ForgeHacks requires projects to be mainly built during the event. Disclosure: the **UI shell with mock data was started on December 16, 2026**, before the event began. Everything else, including the backend, rule engine, database layer, AI integration, scoring, the connection between frontend and backend, tests and deployment, was built between December 20 and 27, 2026.

## Roadmap (not built yet)

- Community "report this scam" button feeding the database
- Bangla (and other language) explanations
- Screenshot text extraction (OCR)
- Similar-scam search with embeddings
- A real, sourced threat-domain feed

## Acknowledgements

Built with React, Vite, Tailwind CSS, Express, MongoDB Atlas, zod and the Google Gemini API. Thanks to the ForgeHacks organizers.