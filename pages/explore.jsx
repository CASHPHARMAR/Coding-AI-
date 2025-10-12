import useSWR from 'swr';

const fetcher = (url) => fetch(url).then(r => r.json());

export default function Explore() {
  const { data, error } = useSWR('/api/public-projects', fetcher);
  if (error) return <div className="p-6">Failed to load</div>;
  const projects = data?.projects || [];
  return (
    <div className="p-6 space-y-6">
      <h1 className="text-2xl font-semibold">Explore Public Projects</h1>
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        {projects.map((p) => (
          <div key={p.id} className="glass rounded-lg p-4">
            <div className="font-medium">{p.name}</div>
            <div className="text-sm text-base-300">{p.tags?.join(', ')}</div>
            <div className="mt-3 flex gap-2">
              <a className="btn" href={`/project/${p.id}`}>Open</a>
              <button className="btn" onClick={() => fetch('/api/public-projects', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ action: 'fork', projectId: p.id }) }).then(() => alert('Forked'))}>Fork</button>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
