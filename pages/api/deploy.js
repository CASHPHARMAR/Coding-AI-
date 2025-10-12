import JSZip from 'jszip';

async function deployToVercel({ files, envVars }) {
  const token = process.env.VERCEL_TOKEN;
  if (!token) throw new Error('Missing VERCEL_TOKEN');
  const zip = new JSZip();
  for (const f of files) zip.file(f.path, f.content);
  const archive = await zip.generateAsync({ type: 'uint8array' });
  const res = await fetch('https://api.vercel.com/v13/deployments', {
    method: 'POST',
    headers: { Authorization: `Bearer ${token}` },
    body: archive
  });
  const data = await res.json();
  return data;
}

async function deployToNetlify({ files, envVars }) {
  const token = process.env.NETLIFY_TOKEN;
  if (!token) throw new Error('Missing NETLIFY_TOKEN');
  // Simplified: using sites deploy endpoint requires a siteId; here we stub
  return { message: 'Netlify deploy stub. Provide NETLIFY_TOKEN and site configuration.' };
}

export default async function handler(req, res) {
  if (req.method !== 'POST') return res.status(405).json({ error: 'Method not allowed' });
  const { projectId, provider = 'vercel', envVars = {}, files = [] } = req.body || {};
  try {
    const out = provider === 'vercel' ? await deployToVercel({ files, envVars }) : await deployToNetlify({ files, envVars });
    res.status(200).json(out);
  } catch (e) {
    res.status(500).json({ error: e.message });
  }
}
