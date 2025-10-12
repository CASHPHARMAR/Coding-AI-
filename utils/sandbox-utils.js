export function sanitizeFiles(files) {
  // Very naive sanitation to reduce dangerous patterns
  const forbidden = [
    'child_process', 'fs/promises', 'require("fs")', 'require(\'fs\')', 'process.env', 'http', 'https', 'net', 'dns'
  ];
  return files.map(f => {
    let content = f.content || f.code || '';
    for (const token of forbidden) {
      if (content.includes(token)) {
        content = content.replaceAll(token, '/* forbidden */');
      }
    }
    return { name: f.name || f.path, content };
  });
}

export function detectLanguageFromMain(mainFile) {
  if (mainFile.endsWith('.py')) return 'python';
  if (mainFile.endsWith('.js') || mainFile.endsWith('.cjs') || mainFile.endsWith('.mjs')) return 'javascript';
  if (mainFile.endsWith('.ts')) return 'typescript';
  if (mainFile.endsWith('.java')) return 'java';
  if (mainFile.endsWith('.rs')) return 'rust';
  if (mainFile.endsWith('.go')) return 'go';
  return 'javascript';
}
