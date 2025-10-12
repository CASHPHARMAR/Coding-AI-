import { useEffect, useRef, useState } from 'react';
import { Light as SyntaxHighlighter } from 'react-syntax-highlighter';
import js from 'react-syntax-highlighter/dist/cjs/languages/hljs/javascript';
import json from 'react-syntax-highlighter/dist/cjs/languages/hljs/json';
import atomOneDark from 'react-syntax-highlighter/dist/cjs/styles/hljs/atom-one-dark';

SyntaxHighlighter.registerLanguage('javascript', js);
SyntaxHighlighter.registerLanguage('json', json);

export default function AIChat({ projectId, files, onApplyChanges }) {
  const [messages, setMessages] = useState([{ role: 'system', content: 'Ask me to add features, refactor, or fix.' }]);
  const [input, setInput] = useState('');
  const [loading, setLoading] = useState(false);
  const endRef = useRef(null);

  useEffect(() => {
    endRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages, loading]);

  const send = async () => {
    if (!input.trim()) return;
    const userMessage = { role: 'user', content: input };
    setMessages((m) => [...m, userMessage]);
    setInput('');
    setLoading(true);
    try {
      const res = await fetch('/api/ai-context', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ projectId, openFiles: files, command: 'generator', userMessages: [userMessage] })
      });
      const data = await res.json();
      const assistant = { role: 'assistant', content: data.message };
      setMessages((m) => [...m, assistant]);
      if (data.fileChanges?.length) {
        // Offer to apply
        if (confirm('AI suggested changes. Apply them?')) {
          const newFiles = applyChanges(files, data.fileChanges);
          onApplyChanges(newFiles);
        }
      }
    } catch (e) {
      setMessages((m) => [...m, { role: 'assistant', content: `Error: ${e.message}` }]);
    } finally {
      setLoading(false);
    }
  };

  const applyChanges = (files, changes) => {
    const map = new Map(files.map(f => [f.path, f.content]));
    for (const c of changes) map.set(c.path, c.content);
    return Array.from(map.entries()).map(([path, content]) => ({ path, content }));
  };

  return (
    <div className="h-full flex flex-col">
      <div className="p-2 border-b border-white/10">AI Assistant</div>
      <div className="flex-1 overflow-auto space-y-3 p-2">
        {messages.filter(m=>m.role!=='system').map((m, i) => (
          <div key={i} className={`p-2 rounded ${m.role==='user'?'bg-white/10':'bg-white/5'}`}>
            {renderContent(m.content)}
          </div>
        ))}
        {loading && <div className="opacity-70 text-sm animate-pulse">AI is typing…</div>}
        <div ref={endRef} />
      </div>
      <div className="p-2 flex gap-2">
        <input className="flex-1 glass rounded px-3 py-2" placeholder="Describe what to build…" value={input} onChange={(e) => setInput(e.target.value)} />
        <button className="btn" onClick={send} disabled={loading}>Send</button>
      </div>
    </div>
  );
}

function renderContent(content) {
  // Render fenced code blocks
  const codeBlock = content.match(/```([a-zA-Z]*)\n([\s\S]*?)```/);
  if (codeBlock) {
    const lang = codeBlock[1] || 'javascript';
    const code = codeBlock[2];
    return (
      <SyntaxHighlighter language={lang} style={atomOneDark} customStyle={{ background: 'transparent' }}>
        {code}
      </SyntaxHighlighter>
    );
  }
  return <div>{content}</div>;
}
