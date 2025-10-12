import { createChatCompletion } from '../../lib/openai';

const systemPrompt = `You are a senior reviewer. Review code for security, performance, style, and tests. Return a concise summary and a JSON file-diff block with complete file contents for suggested changes, plus a README.md if missing.`;

export default async function handler(req, res) {
  if (req.method !== 'POST') return res.status(405).json({ error: 'Method not allowed' });
  const { projectId, files = [] } = req.body || {};
  try {
    const messages = [
      { role: 'system', content: systemPrompt },
      { role: 'user', content: `Files: ${files.map(f=>f.path).join(', ')}` },
    ];
    const completion = await createChatCompletion({ model: 'gpt-4o-mini', messages });
    const content = completion.choices?.[0]?.message?.content || '';
    res.status(200).json({ content });
  } catch (e) {
    res.status(500).json({ error: e.message });
  }
}
