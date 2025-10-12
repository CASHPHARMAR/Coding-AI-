import { useEffect, useMemo, useRef, useState } from 'react';
import dynamic from '@monaco-editor/react';
import * as Y from 'yjs';
import { getYDoc } from '../lib/yjs-provider';

const Monaco = dynamic(() => import('@monaco-editor/react'), { ssr: false });

export default function Editor({ roomId, path, initialValue = '', onChange }) {
  const { doc } = useMemo(() => getYDoc(roomId), [roomId]);
  const text = useMemo(() => doc.getText(`file:${path}`), [doc, path]);
  const [value, setValue] = useState(initialValue);
  const applyingRemote = useRef(false);

  useEffect(() => {
    const observer = (event) => {
      applyingRemote.current = true;
      setValue(text.toString());
      applyingRemote.current = false;
    };
    text.observe(observer);
    if (text.length === 0 && initialValue) {
      text.insert(0, initialValue);
    } else {
      setValue(text.toString());
    }
    return () => text.unobserve(observer);
  }, [text, initialValue]);

  const handleChange = (v) => {
    setValue(v ?? '');
    if (!applyingRemote.current) {
      const current = text.toString();
      // Simple replace strategy; for production, use y-monaco bindings
      text.delete(0, current.length);
      text.insert(0, v ?? '');
    }
    onChange && onChange(v ?? '');
  };

  return (
    <div className="h-full">
      <Monaco
        height="100%"
        theme="vs-dark"
        defaultLanguage={path.endsWith('.py') ? 'python' : 'javascript'}
        value={value}
        onChange={handleChange}
        options={{ fontSize: 14, minimap: { enabled: false } }}
      />
    </div>
  );
}
