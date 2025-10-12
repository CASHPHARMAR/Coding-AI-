import { parse } from '@babel/parser';

export function getAstSummary(code) {
  try {
    const ast = parse(code, { sourceType: 'module', plugins: ['jsx', 'typescript'] });
    const summary = { imports: [], exports: [], functions: [] };
    // naive walk
    const stack = [ast];
    while (stack.length) {
      const node = stack.pop();
      if (!node || typeof node !== 'object') continue;
      if (Array.isArray(node)) { stack.push(...node); continue; }
      if (node.type === 'ImportDeclaration') {
        summary.imports.push(node.source?.value);
      }
      if (node.type === 'ExportNamedDeclaration' && node.declaration?.declarations) {
        for (const d of node.declaration.declarations) {
          if (d.id?.name) summary.exports.push(d.id.name);
        }
      }
      if (node.type === 'FunctionDeclaration' && node.id?.name) {
        summary.functions.push(node.id.name);
      }
      for (const key of Object.keys(node)) {
        const child = node[key];
        if (child && typeof child === 'object') stack.push(child);
      }
    }
    return summary;
  } catch {
    return { imports: [], exports: [], functions: [] };
  }
}
