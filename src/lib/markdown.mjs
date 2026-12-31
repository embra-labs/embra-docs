// Rendering-only transforms on page Markdown (a Sätteri hast plugin). The Markdown source stays plain text,
// so /<slug>.md and llms.txt, which are built from the source, give agents the same words without markup.
//
// - A table headed "Loại | Nhóm | …" (EN "Class | Group | …") is the migration gate's class table: the
//   letters in its first column become the landing page's tiles and carry the anchors #loai-a … (#class-a …)
//   the home page links to. Renaming those two headers or the letters breaks the links.
// - "loại C" / "class C" in prose gets the same tile.
// - "## 1. Title" gets its number set apart as a step marker. The heading's text is unchanged, so its id is too.
// - Every table is wrapped in a frame that scrolls sideways on a narrow screen.
// - A list that restarts at a number other than 1 hands that number to the step counter in theme.css.

const el = (tagName, properties, children = []) => ({ type: 'element', tagName, properties, children });
const text = (value) => ({ type: 'text', value });
const tile = (c, id) => el('span', id ? { class: `gr ${c}`, id } : { class: `gr ${c}` }, [text(c)]);

// First two headers of the class table, and the anchor prefix its tiles get. Two headers, because a DNS
// table is also headed "Loại" and has a record type called A.
const CLASS_HEADERS = { 'Loại|Nhóm': 'loai', 'Class|Group': 'class' };
const CLASS_CELL = /^[A-FP](, [A-FP])*$/;
const CLASS_IN_PROSE = /(?<![\p{L}\p{N}])((?:[Ll]oại|[Cc]lass) )([A-FP](?:\/[A-FP])*)(?![\p{L}\p{N}_–-])/u;
// Code is quoted product output; headings feed ids and the table of contents.
const LEAVE = new Set(['code', 'pre', 'kbd', 'h1', 'h2', 'h3', 'h4', 'h5', 'h6', 'script', 'style']);

const elements = (node) => node.children.filter((c) => c.type === 'element');

/** `loai` or `class` when `td` sits in the first column of the gate's class table. */
function classColumn(td, ctx, seen) {
	const tr = ctx.parent(td);
	const at = ctx.indexOf(td) ?? 0;
	if (tr.children.slice(0, at).some((c) => c.type === 'element')) return;
	const table = ctx.parent(ctx.parent(tr));
	if (!table || table.tagName !== 'table') return;
	if (!seen.has(table)) {
		const head = elements(table).find((c) => c.tagName === 'thead');
		const ths = head ? elements(elements(head)[0] ?? { children: [] }) : [];
		const key = ths.slice(0, 2).map((th) => ctx.textContent(th).trim()).join('|');
		seen.set(table, CLASS_HEADERS[key]);
	}
	return seen.get(table);
}

export function embraMarkdown() {
	const seen = new WeakMap();
	return {
		name: 'embra-markdown',
		element: [
			{
				filter: ['table'],
				visit(node, ctx) {
					ctx.wrapNode(node, el('div', { class: 'tbl' }));
				},
			},
			{
				filter: ['ol'],
				visit(node, ctx) {
					const start = Number(node.properties?.start);
					if (start > 1) ctx.setProperty(node, 'style', `--start:${start - 1}`);
				},
			},
			{
				filter: ['h2'],
				visit(node) {
					const [first, ...rest] = node.children;
					const m = first?.type === 'text' && /^(\d+)\. /.exec(first.value);
					if (!m) return;
					return el('h2', node.properties, [
						el('span', { class: 'step-n' }, [text(m[1]), el('span', {}, [text('.')])]),
						text(first.value.slice(m[1].length + 1)),
						...rest,
					]);
				},
			},
		],
		text(node, ctx) {
			if (!/[A-FP]/.test(node.value)) return;
			const parent = ctx.parent(node);
			for (let p = parent; p?.type === 'element'; p = ctx.parent(p)) if (LEAVE.has(p.tagName)) return;

			if (parent?.tagName === 'td' && CLASS_CELL.test(node.value.trim())) {
				const prefix = classColumn(parent, ctx, seen);
				if (prefix) {
					const out = node.value
						.trim()
						.split(', ')
						.flatMap((c, i) => (i ? [text(' '), tile(c, `${prefix}-${c.toLowerCase()}`)] : [tile(c, `${prefix}-${c.toLowerCase()}`)]));
					ctx.replaceNode(node, out);
					return;
				}
			}

			let rest = node.value;
			const out = [];
			for (let m; (m = CLASS_IN_PROSE.exec(rest)); rest = rest.slice(m.index + m[0].length)) {
				out.push(text(rest.slice(0, m.index) + m[1]));
				m[2].split('/').forEach((c, i) => out.push(...(i ? [text('/'), tile(c)] : [tile(c)])));
			}
			if (!out.length) return;
			if (rest) out.push(text(rest));
			ctx.replaceNode(node, out);
		},
	};
}
