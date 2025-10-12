import { createEmbeddings } from '../../lib/openai';
import getPocketBase from '../../lib/pocketbase';

export default async function handler(req, res) {
  if (req.method !== 'POST') return res.status(405).json({ error: 'Method not allowed' });
  const { projectId, files = [] } = req.body || {};
  try {
    const inputs = files.map(f => `${f.path}\n${f.content}`);
    const out = await createEmbeddings({ input: inputs });
    const vectors = out.data.map((e, i) => ({ path: files[i].path, embedding: e.embedding }));
    // store in PocketBase
    try {
      const pb = getPocketBase();
      await pb.collection('embeddings').create({ project_id: projectId, vectors: JSON.stringify(vectors) });
    } catch {}
    res.status(200).json({ ok: true, count: vectors.length });
  } catch (e) {
    res.status(500).json({ error: e.message });
  }
}
