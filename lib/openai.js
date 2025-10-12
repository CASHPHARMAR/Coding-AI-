const OPENAI_API_KEY = process.env.OPENAI_API_KEY;
const OPENAI_BASE = process.env.OPENAI_BASE_URL || 'https://api.openai.com/v1';

if (!OPENAI_API_KEY) {
  console.warn('[openai] OPENAI_API_KEY is not set. AI endpoints will return errors.');
}

export async function createChatCompletion({ messages, model = 'gpt-4o-mini', temperature = 0.2, tools, tool_choice }) {
  const res = await fetch(`${OPENAI_BASE}/chat/completions`, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      'Authorization': `Bearer ${OPENAI_API_KEY}`,
    },
    body: JSON.stringify({ model, messages, temperature, tools, tool_choice })
  });
  if (!res.ok) {
    const text = await res.text();
    throw new Error(`OpenAI error: ${res.status} ${text}`);
  }
  return res.json();
}

export async function createEmbedding({ input, model = 'text-embedding-3-small' }) {
  const res = await fetch(`${OPENAI_BASE}/embeddings`, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      'Authorization': `Bearer ${OPENAI_API_KEY}`,
    },
    body: JSON.stringify({ model, input })
  });
  if (!res.ok) {
    const text = await res.text();
    throw new Error(`OpenAI embedding error: ${res.status} ${text}`);
  }
  const data = await res.json();
  return data.data?.[0]?.embedding || [];
}
