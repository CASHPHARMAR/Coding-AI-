import getPocketBase from '../../lib/pocketbase';

export default async function handler(req, res) {
  const pb = getPocketBase();
  if (req.method === 'POST') {
    const { action, email, password, username } = req.body || {};
    try {
      if (action === 'signup') {
        const user = await pb.collection('users').create({ email, username, password, passwordConfirm: password });
        await pb.collection('users').authWithPassword(email, password);
        return res.status(200).json({ ok: true });
      }
      if (action === 'login') {
        await pb.collection('users').authWithPassword(email, password);
        return res.status(200).json({ ok: true });
      }
      if (action === 'logout') {
        pb.authStore.clear();
        return res.status(200).json({ ok: true });
      }
    } catch (e) {
      return res.status(400).json({ error: e.message });
    }
    return res.status(400).json({ error: 'Unknown action' });
  }
  return res.status(405).json({ error: 'Method not allowed' });
}
