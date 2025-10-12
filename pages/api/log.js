import getPocketBase from '../../lib/pocketbase';

export default async function handler(req, res) {
  if (req.method !== 'POST') return res.status(405).json({ error: 'Method not allowed' });
  const { event, data } = req.body || {};
  try {
    const pb = getPocketBase();
    // Best-effort: create a generic logs collection if present
    try { await pb.collection('logs').create({ event, data: JSON.stringify(data || {}) }); } catch {}
    res.status(200).json({ ok: true });
  } catch (e) {
    res.status(500).json({ error: e.message });
  }
}
