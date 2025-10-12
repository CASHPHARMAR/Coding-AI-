import { runInPiston } from '../../lib/piston';
import { sanitizeFilesForRun, enforceLimits } from '../../utils/sandbox-utils';

export default async function handler(req, res) {
  if (req.method !== 'POST') return res.status(405).json({ error: 'Method not allowed' });
  const { files = [], language = 'javascript', timeout = 10000, testCommand } = req.body || {};
  try {
    const limits = enforceLimits({ timeout });
    const safeFiles = sanitizeFilesForRun(files);
    // For JS, run a simple test runner script if provided
    const main = testCommand ? { path: 'run_tests.sh', content: testCommand } : null;
    const result = await runInPiston({ language, files: safeFiles, stdin: '', timeout: limits.timeout });
    res.status(200).json({ ok: true, result });
  } catch (e) {
    res.status(500).json({ error: e.message });
  }
}
