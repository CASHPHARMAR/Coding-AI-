import dynamic from 'next/dynamic';
import { useEffect, useMemo, useState } from 'react';
import { useRouter } from 'next/router';
import { getYDoc } from '../lib/yjs-provider';
import FileTree from '../components/FileTree';
import AIChat from '../components/AIChat';
import Terminal from '../components/Terminal';
import CommandPalette from '../components/CommandPalette';
import CollaboratorsBar from '../components/CollaboratorsBar';
import ProjectHistory from '../components/ProjectHistory';

const Editor = dynamic(() => import('../components/Editor'), { ssr: false });

export default function IDE() {
  const router = useRouter();
  const projectId = 'local';
  const { doc, provider, awareness } = useMemo(() => getYDoc(projectId), [projectId]);
  const [files, setFiles] = useState([
    { path: 'main.js', content: 'console.log("Hello CodeVerse AI — Master")' },
  ]);
  const [activePath, setActivePath] = useState('main.js');
  const activeFile = files.find(f => f.path === activePath);

  useEffect(() => {
    provider.connect();
    return () => provider.disconnect();
  }, [provider]);

  const updateFile = (path, content) => {
    setFiles(prev => prev.map(f => (f.path === path ? { ...f, content } : f)));
  };

  return (
    <div className="h-screen w-screen grid grid-rows-[48px_1fr]">
      <header className="glass flex items-center justify-between px-4">
        <div className="font-semibold">CodeVerse AI — Master</div>
        <div className="flex gap-2">
          <button className="btn" onClick={() => router.push('/explore')}>Explore</button>
          <button className="btn" onClick={() => router.push('/dashboard')}>Dashboard</button>
        </div>
      </header>
      <div className="grid grid-cols-[260px_1fr_360px] grid-rows-[1fr_240px] gap-3 p-3">
        <div className="glass rounded-lg p-2 overflow-hidden row-span-2">
          <FileTree files={files} activePath={activePath} onSelect={setActivePath} onChange={setFiles} />
        </div>
        <div className="glass rounded-lg overflow-hidden">
          {activeFile && (
            <Editor roomId={projectId} path={activeFile.path} initialValue={activeFile.content} onChange={(value) => updateFile(activeFile.path, value)} />
          )}
        </div>
        <div className="glass rounded-lg overflow-hidden">
          <AIChat projectId={projectId} files={files} onApplyChanges={setFiles} />
        </div>
        <div className="glass rounded-lg overflow-hidden col-span-1">
          <ProjectHistory projectId={projectId} />
        </div>
        <div className="glass rounded-lg overflow-hidden col-span-1">
          <Terminal projectId={projectId} files={files} />
        </div>
        <CollaboratorsBar awareness={awareness} />
        <CommandPalette onCommand={(cmd) => { /* handle commands */ }} />
      </div>
    </div>
  );
}
