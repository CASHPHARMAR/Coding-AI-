import getPocketBase from '../../lib/pocketbase';

export default async function handler(req, res) {
  const pb = getPocketBase();
  if (req.method === 'GET') {
    try {
      const list = await pb.collection('projects').getFullList({ filter: 'is_public=true', sort: '-updated', perPage: 30 });
      const projects = list.map(p => ({ id: p.id, name: p.name, tags: p.tags || [], preview_url: p.preview_url }));
      return res.status(200).json({ projects });
    } catch (e) {
      return res.status(200).json({ projects: [] });
    }
  }
  if (req.method === 'POST') {
    const { action, projectId } = req.body || {};
    if (action === 'fork' && projectId) {
      try {
        const proj = await pb.collection('projects').getOne(projectId);
        const copy = await pb.collection('projects').create({ name: proj.name + ' (fork)', files: proj.files, is_public: false, tags: proj.tags });
        return res.status(200).json({ ok: true, id: copy.id });
      } catch (e) {
        return res.status(400).json({ error: 'Fork failed' });
      }
    }
    return res.status(400).json({ error: 'Bad request' });
  }
  return res.status(405).json({ error: 'Method not allowed' });
}
