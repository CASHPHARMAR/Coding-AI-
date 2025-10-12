import useSWR from 'swr';

const fetcher = (url) => fetch(url).then(r => r.json());

export default function ProjectHistory({ projectId }) {
  const { data } = useSWR(projectId ? `/api/history?projectId=${encodeURIComponent(projectId)}` : null, fetcher);
  const entries = data?.entries || [];
  return (
    <div className="h-full flex flex-col">
      <div className="p-2 border-b border-white/10">History</div>
      <div className="flex-1 overflow-auto text-xs p-2 space-y-2">
        {entries.map(e => (
          <div key={e.id} className="glass rounded p-2">
            <div className="font-medium">{e.title || e.summary || 'Change'}</div>
            <div className="opacity-70">{new Date(e.created_at || e.created).toLocaleString()}</div>
          </div>
        ))}
        {!entries.length && <div className="opacity-60">No history yet.</div>}
      </div>
    </div>
  );
}
