import { useState } from 'react';

export default function Terminal({ projectId, files }) {
  const [mainFile, setMainFile] = useState(files[0]?.path || 'main.js');
  const [language, setLanguage] = useState('javascript');
  const [stdin, setStdin] = useState('');
  const [result, setResult] = useState(null);
  const [running, setRunning] = useState(false);

  const run = async () => {
    setRunning(true);
    setResult(null);
    try {
      const res = await fetch('/api/run', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ projectId, files, mainFile, language, stdin })
      });
      const data = await res.json();
      setResult(data);
    } catch (e) {
      setResult({ error: e.message });
    } finally {
      setRunning(false);
    }
  };

  return (
    <div className="h-full flex flex-col">
      <div className="p-2 border-b border-white/10 flex gap-2 items-center">
        <select className="glass px-2 py-1 rounded" value={mainFile} onChange={(e)=>setMainFile(e.target.value)}>
          {files.map(f => <option key={f.path} value={f.path}>{f.path}</option>)}
        </select>
        <select className="glass px-2 py-1 rounded" value={language} onChange={(e)=>setLanguage(e.target.value)}>
          <option value="javascript">JavaScript</option>
          <option value="python">Python</option>
          <option value="go">Go</option>
          <option value="rust">Rust</option>
        </select>
        <button className="btn" onClick={run} disabled={running}>Run</button>
      </div>
      <textarea className="glass m-2 rounded p-2 text-xs" rows={3} placeholder="stdin (optional)" value={stdin} onChange={(e)=>setStdin(e.target.value)} />
      <div className="flex-1 m-2 glass rounded p-2 text-xs overflow-auto">
        {running ? 'Running…' : <pre>{JSON.stringify(result, null, 2)}</pre>}
      </div>
    </div>
  );
}
