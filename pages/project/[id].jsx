import dynamic from 'next/dynamic';
import { useRouter } from 'next/router';
import { useMemo, useState, useEffect } from 'react';
import { getYDoc } from '../../lib/yjs-provider';
import FileTree from '../../components/FileTree';
import AIChat from '../../components/AIChat';
import Terminal from '../../components/Terminal';
import CommandPalette from '../../components/CommandPalette';
import CollaboratorsBar from '../../components/CollaboratorsBar';
import ProjectHistory from '../../components/ProjectHistory';

const Editor = dynamic(() => import('../../components/Editor'), { ssr: false });

export default function Project() {
  const router = useRouter();
  const { id } = router.query;
  const projectId = id || 'local';
  const { doc, provider, awareness } = useMemo(() => getYDoc(projectId), [projectId]);
  const [files, setFiles] = useState([]);
  const [activePath, setActivePath] = useState(null);
  const activeFile = files.find(f => f.path === activePath);

  useEffect(() => {
    provider.connect();
    return () => provider.disconnect();
  }, [provider]);

  return (
    <div className="h-screen w-screen grid grid-rows-[48px_1fr]">
      <header className="glass flex items-center justify-between px-4">
        <div className="font-semibold">Project {projectId}</div>
      </header>
      <div className="grid grid-cols-[260px_1fr_360px] grid-rows-[1fr_240px] gap-3 p-3">
        <div className="glass rounded-lg p-2 overflow-hidden row-span-2">
          <FileTree files={files} activePath={activePath} onSelect={setActivePath} onChange={setFiles} />
        </div>
        <div className="glass rounded-lg overflow-hidden">
          {activeFile && (
            <Editor roomId={projectId} path={activeFile.path} initialValue={activeFile.content} onChange={() => {}} />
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
        <CommandPalette onCommand={(cmd) => {}} />
      </div>
    </div>
  );
}
