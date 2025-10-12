import { diffLines } from 'diff';

export function computeUnifiedDiff(oldText, newText) {
  const changes = diffLines(oldText || '', newText || '');
  let result = '';
  for (const part of changes) {
    const prefix = part.added ? '+' : part.removed ? '-' : ' ';
    const lines = part.value.split('\n');
    for (const line of lines) {
      if (line === '' && lines.length > 1) continue;
      result += prefix + line + '\n';
    }
  }
  return result;
}

export function createVersionEntry({ projectId, filePath, oldContent, newContent, createdBy }) {
  return {
    project_id: projectId,
    file_id: filePath,
    version_number: Date.now(),
    diff: computeUnifiedDiff(oldContent, newContent),
    snapshot: newContent,
    created_by: createdBy,
    created_at: new Date().toISOString(),
  };
}
