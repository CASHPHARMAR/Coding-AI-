const PISTON_API_URL = process.env.PISTON_API_URL || 'http://localhost:2000';

export async function runCode({ language, version = '*', files, stdin = '', args = [], timeout = 8000, memory_limit = 128000, run }) {
  const payload = {
    language,
    version,
    files,
    stdin,
    args,
    compile_timeout: timeout,
    run_timeout: timeout,
    compile_memory_limit: memory_limit,
    run_memory_limit: memory_limit,
  };
  const res = await fetch(`${PISTON_API_URL}/api/v2/execute`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(payload),
  });
  if (!res.ok) {
    const text = await res.text();
    throw new Error(`Piston error: ${res.status} ${text}`);
  }
  const data = await res.json();
  return data;
}
