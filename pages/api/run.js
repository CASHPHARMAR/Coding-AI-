import { runInPiston } from '../../lib/piston';
import { enforceLimits, sanitizeFilesForRun, detectLanguageFromMain } from '../../utils/sandbox-utils';
import getPocketBase from '../../lib/pocketbase';

export default async function handler(req, res) {
  if (req.method !== 'POST') return res.status(405).json({ error: 'Method not allowed' });
  const { projectId = 'local', files = [], mainFile = 'main.js', language, stdin = '', timeout = 8000 } = req.body || {};

  try {
    const limits = enforceLimits({ timeout });
    const safeFiles = sanitizeFilesForRun(files);
    const lang = language || detectLanguageFromMain(mainFile);

    const result = await runInPiston({ language: lang, files: safeFiles, stdin, timeout: limits.timeout });

    // Save run logs (best-effort)
    try {
      if (projectId && projectId !== 'local') {
        const pb = getPocketBase();
        await pb.collection('history').create({ project_id: projectId, summary: 'Run', snapshot: JSON.stringify({ result }), created_by: 'system' });
      }
    } catch {}

    // Feedback loop: if error, attach hint
    const errorOutput = result?.run?.stderr || result?.compile?.stderr;
    res.status(200).json({ ok: true, result, error: errorOutput || null });
  } catch (e) {
    res.status(500).json({ error: e.message });
  }
}
