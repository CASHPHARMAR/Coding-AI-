import { useEffect, useState } from 'react';

export default function CollaboratorsBar({ awareness }) {
  const [users, setUsers] = useState([]);

  useEffect(() => {
    if (!awareness) return;
    const update = () => {
      const states = Array.from(awareness.getStates().entries()).map(([id, state]) => ({ id, name: state?.user?.name || `User ${id}` }));
      setUsers(states);
    };
    awareness.on('change', update);
    update();
    return () => awareness.off('change', update);
  }, [awareness]);

  return (
    <div className="fixed bottom-3 left-3 glass rounded px-2 py-1 text-xs flex gap-2">
      {users.length ? users.map(u => <span key={u.id} className="opacity-80">{u.name}</span>) : <span className="opacity-60">No collaborators</span>}
    </div>
  );
}
