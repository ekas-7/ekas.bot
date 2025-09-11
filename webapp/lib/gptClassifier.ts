export type GptClassifyResult = { result: boolean; reason?: string; raw?: string };

export async function gptIsCoding(message: string, apiKey: string): Promise<GptClassifyResult> {
  if (!apiKey) throw new Error('no-api-key');
  const sys = `You are a strict classifier. Given a single user message, answer only in JSON with fields: {"isCoding": true|false, "reason": "short explanation"}. Return isCoding=true if the user is asking about programming, code, tools, debugging, deployment, algorithms, or developer workflows. Otherwise return isCoding=false.`;

  const body = {
    model: 'gpt-4o-mini',
    messages: [
      { role: 'system', content: sys },
      { role: 'user', content: message }
    ],
    max_tokens: 60,
    temperature: 0.0,
  };

  const resp = await fetch('https://api.openai.com/v1/chat/completions', {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      Authorization: `Bearer ${apiKey}`,
    },
    body: JSON.stringify(body),
  });
  const j = await resp.json();
  const raw = j?.choices?.[0]?.message?.content ?? '';
  // Try to parse JSON out of raw response
  try {
    const parsed = JSON.parse(raw);
    return { result: !!parsed.isCoding, reason: parsed.reason || '', raw };
  } catch (e) {
    // fallback: simple text inspect
    const lowered = String(raw).toLowerCase();
    const guess = lowered.includes('true') || lowered.includes('coding') || lowered.includes('program');
    return { result: guess, reason: raw.slice(0, 200), raw };
  }
}

export default gptIsCoding;
