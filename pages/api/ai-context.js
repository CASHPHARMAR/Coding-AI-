import { createChatCompletion, createEmbeddings } from '../../lib/openai';
import getPocketBase from '../../lib/pocketbase';
import { manifestFromFiles, summarizeJavaScript } from '../../utils/parser';

const systemPrompt = `You are CodeVerse AI — a senior full-stack engineer and code assistant. You will be given a project manifest (file paths) and the contents of relevant files. Tasks: create, modify, refactor, debug, or explain code. Always return complete file contents when modifying files. Use best practices, include tests where appropriate, and return final output wrapped in Markdown with code blocks. If returning file modifications, reply with a JSON block under a fenced code block labeled \`\`\`json containing { files: [{path,content}] }.`;

export default async function handler(req, res) {
  if (req.method !== 'POST') return res.status(405).json({ error: 'Method not allowed' });
  const { projectId, openFiles = [], command = 'generator', userMessages = [] } = req.body || {};

  try {
    const pb = getPocketBase();
    let project = null;
    try {
      if (projectId && projectId !== 'local') project = await pb.collection('projects').getOne(projectId);
    } catch {}

    const files = project?.files || openFiles || [];
    const manifest = manifestFromFiles(files);

    let relevantFiles = files;
    const totalSize = files.reduce((s, f) => s + (f.content?.length || 0), 0);
    if (totalSize > 48 * 1024) {
      // Semantic selection using embeddings
      const inputs = files.map(f => `${f.path}\n${f.content}`);
      const embeddings = await createEmbeddings({ input: inputs });
      const vectors = embeddings.data.map((e, i) => ({ i, v: e.embedding }));
      // naive top-K by length as placeholder (no vector DB here)
      relevantFiles = files
        .map((f, i) => ({ f, score: f.content.length }))
        .sort((a, b) => b.score - a.score)
        .slice(0, 8)
        .map(x => x.f);
    }

    const summaries = relevantFiles.map(f => ({ path: f.path, summary: summarizeJavaScript(f.content) }));

    const messages = [
      { role: 'system', content: systemPrompt },
      { role: 'system', content: `Project manifest (files):\n${manifest.join('\n')}` },
      { role: 'system', content: `Relevant file summaries (imports, functions):\n${JSON.stringify(summaries, null, 2)}` },
      ...userMessages
    ];

    const toolSchema = {
      type: 'function',
      function: {
        name: 'propose_file_changes',
        description: 'Return complete file contents for files to create or modify',
        parameters: {
          type: 'object',
          properties: {
            files: {
              type: 'array',
              items: {
                type: 'object',
                properties: {
                  path: { type: 'string' },
                  content: { type: 'string' }
                },
                required: ['path', 'content']
              }
            },
            instructions: { type: 'string' }
          },
          required: ['files']
        }
      }
    };

    const completion = await createChatCompletion({
      model: 'gpt-4o-mini',
      messages,
      tools: [toolSchema],
      tool_choice: 'auto',
      temperature: 0.2
    });

    const choice = completion.choices?.[0];
    let fileChanges = [];
    let content = choice?.message?.content || '';
    if (choice?.message?.tool_calls?.length) {
      const toolCall = choice.message.tool_calls.find(tc => tc.function?.name === 'propose_file_changes');
      if (toolCall) {
        try {
          const args = JSON.parse(toolCall.function.arguments || '{}');
          fileChanges = Array.isArray(args.files) ? args.files : [];
        } catch {}
      }
    }

    res.status(200).json({ message: content, fileChanges });
  } catch (e) {
    res.status(500).json({ error: e.message });
  }
}
