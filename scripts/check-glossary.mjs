// Fail on words the shared glossary bans in Vietnamese pages (see AGENTS.md, "Từ vựng").
//   node scripts/check-glossary.mjs
// Skipped, because they are not our copy or not visible: fenced code, inline code (product messages
// are quoted verbatim there), generated /loi/ reason-meta blocks, link URLs and HTML tags.
import { readdirSync, readFileSync } from 'node:fs';
import { join, relative } from 'node:path';
import { fileURLToPath } from 'node:url';

const root = fileURLToPath(new URL('../src/content/docs', import.meta.url));

const banned = [
	[/diễn tập/giu, 'rehearsal (restore: restore thử)'],
	[/chạy thử/giu, 'rehearsal'],
	[/bản sao(?! lưu)|bản copy|bản clone/giu, 'snapshot / backup offsite / fork / export'],
	[/kh(oẻ|ỏe)/giu, 'Online / health check'],
	[/giao diện web/giu, 'Frontend (khi là loại service)'],
	[/lưu file \(/giu, 'Bucket'],
	[/quay về (bản|version) (trước|cũ)/giu, 'rollback'],
	[/khôi phục/giu, 'restore'],
	[/thất bại/giu, 'Failed (chip), fail hoặc "Không … được"'],
	[/(mức|lớp) [A-F](\/[A-F])?(?![\p{L}])/giu, 'loại A–F'],
	[/biến môi trường/giu, 'env var'],
	// "Chỉ xem" is also a plain verb phrase; only the role label is banned.
	[/(\*\*|")Chỉ xem(\*\*|")|Chỉ xem \(Viewer\)/gu, 'Viewer'],
];

const blank = (s) => s.replace(/[^\n]/g, ' ');
const strip = (text) =>
	text
		.replace(/<!-- reason-meta:[\s\S]*?<!-- \/reason-meta -->/g, blank)
		.replace(/^[ \t]*(`{3,}|~{3,})[\s\S]*?^[ \t]*\1[ \t]*$/gm, blank)
		.replace(/`[^`\n]+`/g, blank)
		.replace(/\]\([^)\s]*\)/g, blank)
		.replace(/<\/?[a-zA-Z][^>\n]*?(href|id)="[^"]*"[^>\n]*>/g, (tag) => tag.replace(/(href|id)="[^"]*"/g, blank));

const pages = readdirSync(root, { recursive: true })
	.filter((p) => /\.mdx?$/.test(p) && !p.startsWith('en/'))
	.sort();

let found = 0;
for (const page of pages) {
	const file = join(root, page);
	strip(readFileSync(file, 'utf8'))
		.split('\n')
		.forEach((line, i) => {
			for (const [pattern, use] of banned) {
				for (const m of line.matchAll(pattern)) {
					found++;
					console.error(`${relative(process.cwd(), file)}:${i + 1}: "${m[0]}" → ${use}`);
				}
			}
		});
}
if (found) {
	console.error(`${found} banned term(s)`);
	process.exit(1);
}
console.log(`${pages.length} Vietnamese pages, no banned terms`);
