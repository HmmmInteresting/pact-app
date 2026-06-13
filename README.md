# pact.

**Stake money with a friend on a shared commitment. Post daily proof, your partner verifies it, miss it and you pay them.**

pact. turns a promise between two friends into a real contract with money on the line. You both commit to a goal — gym six days a week, a book a week, 20 minutes of meditation a day — and you each stake an amount. Every day you post photo proof. Your partner verifies it. Miss your proof, and the stake moves to them.

This is a working front-end prototype.

---

## The idea in one minute

Most habit and accountability apps fail at the same point: **nothing actually happens when you don't do the thing.** pact. fixes that with two mechanisms.

**1. Money makes it real.** Each pact has a stake and a per-miss penalty. Missing isn't a guilt notification — it's a transfer to your friend. The app shows it as exactly that: a money-movement card, *Name → £5 → Name*.

**2. Verification is local, not social.** Your *partner* verifies your proof — not the crowd, not the public. This is deliberate. Public voting needs constant engagement from third parties and creates perverse incentives. Partner verification works because **the friendship is the collateral**: a friend who votes dishonestly risks the relationship, so the incentive to judge fairly is built in. A separate, heavier **dispute** flow exists for the rare bad-faith case.

**3. An AI referee hardens the terms up front.** When you create a pact, an AI loophole checker red-teams your terms before they go live — *"a photo with no clock could be an old one resent on a missed day"* — and offers one-tap fixes. It only interrupts when the terms are genuinely weak; tight terms just sail through. This is what makes verification fair: unambiguous terms mean unambiguous proof.

Together: **clear terms → unambiguous proof → a partner who can verify honestly → fair money → rare, well-grounded disputes.**

---

## Run it locally

Requires Node 18+.

```bash
npm install
npm run dev
```

Then open the local URL Vite prints (usually `http://localhost:5173`). The app renders as a phone mockup centered in the page.

To build for production:

```bash
npm run build      # outputs to dist/
npm run preview    # serve the production build locally
```

---

## Demo walkthrough

1. **Home** opens on a due-banner with a live countdown — *"30-day gym streak due in 2h 50m — or you pay Marcus £5."*
2. Tap **Post proof** (the centre tab) → pick a pact → its terms appear as a reminder → add a photo → caption → choose who sees it → post. It lands in your feed *and* in your partner's thread, awaiting their verification.
3. **Contracts → Marcus**: his proof sits in the chat with **Approve / Dispute**. Approving is one tap; Dispute is a deliberately heavier sheet that names the stakes.
4. **Contracts → "+"**: create a pact, type deliberately vague terms like *"go to the gym"*, and watch the loophole referee surface the holes with one-tap fixes.

---

## The AI loophole referee — how it's wired

The referee has two modes, and the repo is set up so it **runs with zero config and zero secrets** by default:

- **Default (no setup):** the app uses a built-in deterministic checker (`deterministicReview` in `src/App.jsx`) — heuristics for vague terms, no measurable target, reusable photos, undefined exceptions. Works offline, commits no key, runs the moment you clone.
- **Live AI (optional):** deploy with a serverless function that holds your Anthropic key server-side. See `api/review.js` for the exact steps. In short: deploy to Vercel, set `ANTHROPIC_API_KEY` and `VITE_REVIEW_ENDPOINT=/api/review` as environment variables, redeploy.

**Never commit an API key to this (public) repo.** The key lives only in the host's environment variables.

---

## Tech

- **React 18** + **Vite**
- **lucide-react** for icons
- A single self-contained component in `src/App.jsx` (inline styles, no CSS framework)
- Optional serverless route in `api/review.js`

---

## Prototype scope (honest list)

This is a front-end demo, not a production app. In particular:

- **State resets on refresh** — there's no backend or persistence; it's in-memory by design for a clean demo.
- **No real payments** — the wallet, stakes, and transfers are illustrative.
- **The "Kept %" and weekly stats are placeholder figures**, not yet computed from pact history.
- **Verification, disputes, and the feed are local state** — there's no real second user; the partner's actions are seeded so the flows are demonstrable from one device.

The point of the prototype is the *product and trust model*, which is fully interactive.
