// What the home page quotes from the docs, read from the pages themselves so the two cannot drift apart.
// A page that loses the heading or the block named here fails the build instead of shipping an empty panel.
import aiAgentVi from '../../content/docs/huong-dan/ai-agent.md?raw';
import aiAgentEn from '../../content/docs/en/huong-dan/ai-agent.md?raw';
import errors from '../../content/docs/loi/index.md?raw';

/** The first ```text block under `heading`. */
function block(page: string, heading: string): string {
	const at = page.indexOf(`\n${heading}\n`);
	const m = at < 0 ? null : /\n```text\n([\s\S]*?)\n```/.exec(page.slice(at));
	if (!m) throw new Error(`home page: no \`\`\`text block under "${heading}"`);
	return m[1];
}

/** The prompt that hands a repo to an AI agent (huong-dan/ai-agent). */
export const agentPrompt = {
	vi: block(aiAgentVi, '## Prompt mẫu để giao việc'),
	en: block(aiAgentEn, '## A prompt to hand over the work'),
};

/** Every reason code that has an entry on /loi/; its anchor is the code in lower case. */
export const errorCodes = [...errors.matchAll(/^### `([A-Z][A-Z0-9_]+)`$/gm)].map((m) => m[1]);
if (errorCodes.length === 0) throw new Error('home page: no error codes found in loi/index.md');
