import { AnimatePresence, motion } from 'framer-motion';
import { useEffect, useState } from 'react';

export default function CommandPalette({ onCommand }) {
  const [open, setOpen] = useState(false);
  const [query, setQuery] = useState('');

  useEffect(() => {
    const onKey = (e) => {
      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'k') {
        e.preventDefault();
        setOpen((o) => !o);
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, []);

  const commands = [
    { id: 'run', label: 'Run code' },
    { id: 'format', label: 'Format document' },
    { id: 'deploy', label: 'Deploy project' },
  ];

  const filtered = commands.filter(c => c.label.toLowerCase().includes(query.toLowerCase()));

  return (
    <AnimatePresence>
      {open && (
        <motion.div className="fixed inset-0 z-50 bg-black/50" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} onClick={() => setOpen(false)}>
          <motion.div className="glass-2 rounded-lg w-full max-w-xl mx-auto mt-40 p-3" initial={{ y: 20, opacity: 0 }} animate={{ y: 0, opacity: 1 }} exit={{ y: 20, opacity: 0 }} onClick={(e)=>e.stopPropagation()}>
            <input className="w-full glass rounded px-3 py-2 mb-2" autoFocus placeholder="Type a command…" value={query} onChange={(e)=>setQuery(e.target.value)} />
            <div className="space-y-1">
              {filtered.map(c => (
                <div key={c.id} className="px-2 py-1 rounded hover:bg-white/10 cursor-pointer" onClick={() => { onCommand && onCommand(c.id); setOpen(false); }}>{c.label}</div>
              ))}
            </div>
            <div className="text-xs opacity-60 mt-2">Press Esc to close • Ctrl/Cmd + K</div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
