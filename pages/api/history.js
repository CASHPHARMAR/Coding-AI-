import getPocketBase from '../../lib/pocketbase';

export default async function handler(req, res) {
  const pb = getPocketBase();
  const { projectId } = req.query;
  if (req.method === 'GET') {
    try {
      if (!projectId || projectId === 'local') return res.status(200).json({ entries: [] });
      const list = await pb.collection('history').getFullList({ filter: `project_id="${projectId}"`, sort: '-created' });
      return res.status(200).json({ entries: list });
    } catch (e) {
      return res.status(200).json({ entries: [] });
    }
  }
  if (req.method === 'POST') {
    try {
      const { project_id, file_id, version_number, diff, snapshot, summary, created_by } = req.body || {};
      if (!project_id) return res.status(400).json({ error: 'project_id required' });
      const entry = await pb.collection('history').create({ project_id, file_id, version_number, diff, snapshot, summary, created_by });
      return res.status(200).json({ ok: true, entry });
    } catch (e) {
      return res.status(400).json({ error: e.message });
    }
  }
  return res.status(405).json({ error: 'Method not allowed' });
}
