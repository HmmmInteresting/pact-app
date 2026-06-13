// OPTIONAL serverless proxy for the AI loophole referee (Vercel-style route).
//
// Why this exists: the browser cannot call the Anthropic API directly, and you
// must never put an API key in a public repo. This route runs server-side,
// reads ANTHROPIC_API_KEY from the host's environment variables (NOT the repo),
// and returns just the loophole list to the client.
//
// To enable live AI:
//   1. Deploy this repo to Vercel (or any platform with serverless functions).
//   2. In the project settings, add an env var:  ANTHROPIC_API_KEY = sk-ant-...
//   3. Add another env var:  VITE_REVIEW_ENDPOINT = /api/review
//   4. Redeploy. The app will now call Claude live; otherwise it falls back to
//      the built-in deterministic checks and still works with zero config.

export default async function handler(req, res) {
  if (req.method !== "POST") return res.status(405).json({ error: "POST only" });

  const key = process.env.ANTHROPIC_API_KEY;
  if (!key) return res.status(500).json({ error: "ANTHROPIC_API_KEY not set" });

  const { type, duration, cadence, terms, friend } = req.body || {};

  const prompt = `You are the loophole referee for "pact", an app where two friends each stake money on a shared commitment and post proof; whoever misses their proof pays the other. Read these pact terms and find concrete ways the PROOF could be faked, gamed, or end up in a dispute. Only flag material, realistic loopholes. If the terms are already tight and unambiguous, set "solid" true and return an empty "risks" array — do not invent nitpicks.

Pact: type=${type}, duration=${duration}, proof cadence=${cadence}, partner=${friend || "a friend"}.
Terms (verbatim): """${terms || "(none written)"}"""

For each loophole: "title" (<=5 words), "scenario" (one concrete sentence, <=22 words), "fix" (one short line that could be appended to the terms to close it). Max 4.

Respond with ONLY this JSON. No markdown, no code fences, no commentary:
{"solid": boolean, "risks": [{"title": string, "scenario": string, "fix": string}]}`;

  try {
    const r = await fetch("https://api.anthropic.com/v1/messages", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        "x-api-key": key,
        "anthropic-version": "2023-06-01",
      },
      body: JSON.stringify({
        model: "claude-sonnet-4-6",
        max_tokens: 1000,
        messages: [{ role: "user", content: prompt }],
      }),
    });
    const data = await r.json();
    const text = (data.content || []).map((b) => b.text || "").join("\n");
    const parsed = JSON.parse(text.replace(/```json|```/g, "").trim());
    return res.status(200).json({
      solid: !!parsed.solid && (parsed.risks || []).length === 0,
      risks: (parsed.risks || []).slice(0, 4),
    });
  } catch (e) {
    // On any failure the client falls back to deterministic checks.
    return res.status(200).json({ solid: false, risks: [] });
  }
}
