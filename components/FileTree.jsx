import { useMemo } from 'react';

export default function FileTree({ files, activePath, onSelect, onChange }) {
  const byDir = useMemo(() => {
    const map = {};
    for (const f of files) {
      const parts = f.path.split('/');
      const dir = parts.length > 1 ? parts.slice(0, -1).join('/') : '';
      if (!map[dir]) map[dir] = [];
      map[dir].push(f);
    }
    return map;
  }, [files]);

  const addFile = () => {
    const name = prompt('New file path (e.g., src/index.js)');
    if (!name) return;
    if (files.find(f => f.path === name)) return alert('File exists');
    onChange([...files, { path: name, content: '' }]);
    onSelect(name);
  };

  const deleteFile = (path) => {
    if (!confirm(`Delete ${path}?`)) return;
    onChange(files.filter(f => f.path !== path));
    if (activePath === path && files.length) onSelect(files[0].path);
  };

  return (
    <div className="h-full flex flex-col">
      <div className="flex items-center justify-between px-2 py-1">
        <div className="text-sm font-medium opacity-80">Files</div>
        <button className="btn btn-xs" onClick={addFile}>New</button>
      </div>
      <div className="overflow-auto text-sm">
        {Object.keys(byDir).sort().map((dir) => (
          <div key={dir} className="">
            {dir && <div className="px-2 pt-2 opacity-60">{dir}/</div>}
            <ul>
              {byDir[dir].map((f) => (
                <li key={f.path} className={`flex items-center justify-between px-2 py-1 cursor-pointer ${activePath===f.path?'bg-white/10 rounded':''}`} onClick={() => onSelect(f.path)}>
                  <span className="truncate">{f.path}</span>
                  <button className="text-red-300 hover:text-red-400" onClick={(e) => { e.stopPropagation(); deleteFile(f.path); }}>✕</button>
                </li>
              ))}
            </ul>
          </div>
        ))}
      </div>
    </div>
  );
}
