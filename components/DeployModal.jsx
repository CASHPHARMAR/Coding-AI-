import { useState } from 'react';

export default function DeployModal({ projectId, files }) {
  const [open, setOpen] = useState(false);
  const [provider, setProvider] = useState('vercel');
  const [envVars, setEnvVars] = useState('');
  const [result, setResult] = useState(null);

  const deploy = async () => {
    setResult(null);
    const parsedEnv = Object.fromEntries(envVars.split('\n').filter(Boolean).map(l => l.split('=')));
    const res = await fetch('/api/deploy', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ projectId, provider, envVars: parsedEnv, files })
    });
    setResult(await res.json());
  };

  return (
    <div>
      <button className="btn" onClick={() => setOpen(true)}>Deploy</button>
      {open && (
        <div className="fixed inset-0 bg-black/60 z-50 flex items-center justify-center" onClick={()=>setOpen(false)}>
          <div className="glass-2 rounded p-4 w-full max-w-lg" onClick={(e)=>e.stopPropagation()}>
            <h3 className="text-lg font-semibold mb-2">Deploy project</h3>
            <select className="glass rounded px-2 py-1 mb-2" value={provider} onChange={(e)=>setProvider(e.target.value)}>
              <option value="vercel">Vercel</option>
              <option value="netlify">Netlify</option>
            </select>
            <textarea className="glass w-full rounded p-2 text-xs" rows={6} placeholder="ENV_KEY=value" value={envVars} onChange={(e)=>setEnvVars(e.target.value)} />
            <div className="mt-3 flex gap-2">
              <button className="btn" onClick={deploy}>Start deploy</button>
              <button className="btn btn-ghost" onClick={()=>setOpen(false)}>Close</button>
            </div>
            {result && <pre className="text-xs mt-3">{JSON.stringify(result, null, 2)}</pre>}
          </div>
        </div>
      )}
    </div>
  );
}
