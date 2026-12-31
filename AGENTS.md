# AGENTS.md

Public docs for Embra, built with Astro Starlight. See `README.md` for commands and layout.

- Vietnamese is the root locale; English lives under `src/content/docs/en/`.
- The API reference is hidden for now. Don't publish `openapi.yaml` or endpoint lists without founder approval.
- Only document behaviour that exists on the product repo's `main`. Check the code before writing.
- `npm run build` must pass with no new warnings before reporting done.
- Agent outputs (`/llms.txt`, `/<slug>.md`, bundles, `/reasons.json`) are built from page Markdown by `src/lib/agent-docs.ts`. A new page needs a good `description` (it is the agent's index line) and, if outside `bat-dau`/`loi`/`cli`, an entry in `src/sidebar.mjs`; add it to a topic set in `agent-docs.ts` if it fits one.
- Dev server: `astro dev --background`; manage with `astro dev stop|status|logs`.
- Style follows the console (`embra-dashboard` BRAND_GUIDE.md, tokens.css): light by default plus a dark palette in `theme.css` (founder 25/12/2026), color only for status. Keep `src/styles/theme.css` in sync with the dashboard tokens.
- Two things come from the landing page (embra.cloud) instead: the blue accent `--acc` (last word of the home title, the open section in the table of contents, text selection) and the migration gate's class tiles `.gr`. Nothing else gets the accent.
- The home page (`index.mdx`, `en/index.mdx`) is built from `src/components/home/`. Its panel quotes the agent prompt from `huong-dan/ai-agent.md` and its error lookup reads the codes from `loi/index.md` (see `home/source.ts`), so renaming the heading "Prompt mẫu để giao việc" / "A prompt to hand over the work" or dropping its `text` block fails the build.
- `src/lib/markdown.mjs` changes how Markdown renders, never the source: tables get a frame, numbered lists become steps, `## 1. Title` gets a step number, and gate classes get their tile. Write classes as plain text: `loại C` / `class C` in prose, and a table headed `Loại | Nhóm` (EN `Class | Group`) with the letter in the first column. That table's tiles carry the anchors `#loai-a` … (`#class-a` …) the home page links to.

## How to write a page

- **Correct beats complete.** Every claim must match the product repo's `origin/main` (read with `git show origin/main:<path>`; the local checkout may be on another branch). If unsure, leave it out.
- **One page, one job, one type.** Pick the type, follow its skeleton, delete empty sections.
  - *Quickstart:* what you get + what you need → numbered steps, one action each, expected result after → "check it worked" → next steps. "If you see X…" goes at the step where it breaks, not at the end.
  - *How-to:* title is the task ("Gắn domain riêng") → when and who (role) → for operations that touch data, a **Giới hạn** table (≤6 rows: *Embra đảm bảo* / *Embra không đảm bảo*, each row checkable in code) → ≤10 steps (location → action → result) → common errors (link to `/loi/`) → see also. Only the recommended way; link the others.
  - *Error entry* (`/loi/`): heading is the bare `REASON_CODE` so the anchor is `#reason_code` (CLI and console link there; never rename) → generated metadata row (HTTP, retry, `next_action`, exit code, next step) from `node scripts/reasons.mjs`, never edited by hand; run it after any change to the product's `api/reasons.go`, `--check` must pass → what it means → common causes → fix per cause, with framework snippets → is data safe, should you retry → when to contact and what to send (`operation_id`, workspace, time).
  - *Concept / "what happens when":* definition, what is out of scope, one diagram, dated scenarios with real amounts computed from code. Policy and money only restate published terms.
  - *Reference:* tables taken from code or schema; every limit says what happens when you exceed it.
- **Use the customer's words.** Put the exact error text or the phrase customers ask with in the title or first paragraph.
- **Commands and exit codes.** Show the exit code a script should expect after a command that matters (`api/exit.go`). Terminal output only if copied from a real run; never write output by hand. "Next step" commands must exist on the product's `main`; `contact_operator` codes never get a command, and `embrad admin …` never appears in docs.
- **Written for people and agents.** Commands runnable as-is with ASCII placeholders (`<app-name>`); UI labels in bold, verbatim from the dashboard `src/lib/i18n/vi.ts`; defaults and limits as numbers; sample output; no content only in screenshots; say plainly what is not on yet, never promise future features.

### Length (founder 02/11: "nhiều text quá, đọc hơi đuối")

- No intro paragraph ("Trang này dành cho… Bạn biết…"). Start with the first task or one sentence that says what the page solves.
- One idea per bullet, one or two lines. If a sentence explains *why*, keep it only when it stops a support question.
- Rules and limits go in a table, not in prose.
- Edge cases (parsing rules, rare limits, override order) go in `<details><summary>…</summary>` under the main text. Move them, don't delete them: they answer real tickets.
- Say a thing once. Link to the page that owns it instead of repeating it (e.g. `TZ`, approval rules, CLI login status).
- Cutting text never changes a fact: numbers, `code`, links and `/loi/#` anchors that disappear must be deliberate.

### Voice (founder 06/12: dễ đọc, không bán hàng)

Two registers, chosen by page type:

- **Readable** for quickstart/tutorial steps, how-to prose, concept pages, the "what it means / common causes / fix" text of `/loi/` entries, and the `framework/`, `chuyen-nha/` pages. Each point says three things where they apply: **what happens**, **why** (one clause), **what you do next**. Prefer a concrete example over a formula. Full sentences, natural Vietnamese order, like a developer explaining to a colleague who is new to Embra. Roughly 1.5× the terse version, not more.
- **Terse** for reference: price/limit tables, CLI flag tables, generated `/loi/` metadata rows, config key tables. Table cells stay short.

**Connecting words (founder 23/12).** On `bat-dau/` and `chuyen-nha/` prose, keep the words that show how ideas relate: "thì", "nên", "vì", "còn", "nếu… thì", "lỡ". Clipped sentences placed side by side read like notes and make the reader join them up. Don't put "thì" in every sentence either: read it aloud and cut what drags. Click steps, commands, tables, limits, CLI and permission pages stay short.

| Clipped | Connected |
|---|---|
| Máy có `git`, để sửa repo ở bước 6 và 7. Embra tự build, bạn không cần cài Node. | Máy có sẵn `git`, vì tới bước 6 và 7 bạn sẽ sửa repo. Còn Node thì không cần cài, vì Embra tự build cho bạn. |

Examples (terse → readable):

| Terse | Readable |
|---|---|
| Filesystem read-only. Chỉ `/tmp` ghi được (tối đa 256 MB, mất khi app restart). | App không ghi file ra đĩa được, trừ thư mục `/tmp`. `/tmp` chứa tối đa 256 MB và mất sạch mỗi lần app restart, nên file người dùng upload thì lưu vào bucket. |
| Tăng pool: trả phần theo ngày từ hôm nay tới hết kỳ, làm tròn xuống 1.000đ. | Tăng pool giữa kỳ thì bạn chỉ trả cho số ngày còn lại, tính cả hôm nay. Kỳ 31 ngày, ngày 17 thêm 256 MiB RAM thì trả 19.000đ, không phải nguyên 40.000đ của cả tháng. |
| `HEALTHCHECK_FAILED`: health check fail. Kiểm port và `health_path`. | App đã start nhưng gọi vào `health_path` không thấy trả 200, nên Embra giữ bản cũ chạy tiếp. Hay gặp nhất là app nghe sai port hoặc chưa có route `/healthz`. |

Never, in either register (founder: Claude copy "đọc như quảng cáo"): selling words (dễ dàng, tối đa, mạnh mẽ, nhanh chóng, liền mạch, an toàn tuyệt đối, chỉ với vài bước), "không chỉ… mà còn", "khác ở chỗ…", bold-headline bullets that pitch a benefit, rhetorical questions, openers/closers ("Chúc mừng!", "Thật đơn giản"), emoji. Say plainly what is missing or untested ("Embra chưa có…", "chưa kiểm"), and when another tool fits better. The readable register never adds a fact that is not in code: the "why" must be the real reason.

### Vietnamese style

Write like a Vietnamese developer explains to a teammate: short, direct, technical terms in English.

- Address the reader as "bạn"; Embra calls itself "Embra" / "đội Embra", never "chúng tôi" or "operator".
- Most important first; condition before action ("App dùng Prisma thì chạy…"); each step starts with one verb (Bấm, Chọn, Chạy, Nhập), no "hãy"/"vui lòng" in steps.
- Errors as "Không … được" or "build fail", not "… thất bại". Active voice; drop "tiến hành", "thực hiện việc", "đối với", "nhằm", "được … bởi", needless "sẽ"/"việc". No English title case.
- **Keep technical terms in English** (this replaces the old "translate" list): deploy, redeploy, build, build fail, push, pull request/PR, preview, migration, secret, env var, environment, log, commit, repo, branch, root directory, monorepo, plan, approve, health check, bucket, workspace, rollback, restore, backup, database, token, webhook, domain, DNS, container, port, timezone, owner/admin/developer/viewer. Translate only plain business words: gói, dùng thử, hoá đơn, thanh toán, thành viên. When unsure, use the word a Vietnamese dev would say out loud.
- Console labels stay verbatim Vietnamese in bold (they must match `vi.ts`); explain with the English term after if needed: `**Thư mục gốc** (root directory)`. Don't rename a label in prose.
- Never translate commands, flags, env vars, error codes, file names.
- Numbers in prose Vietnamese-style (`232.935đ`); code and output exactly as the machine prints.
- Keep headings that other pages or the product link to (grep `/<slug>/#` before renaming one); `/loi/` headings never change.
- Every VI page has an EN page at the same slug, updated in the same commit. EN translates meaning, keeps code blocks identical, follows the same length rules, and quotes Vietnamese console labels with a translation in brackets.

## Từ vựng

Console, CLI, MCP, docs và landing dùng chung một bảng từ (bản đầy đủ nằm trong workspace riêng của founder). Một khái niệm, một từ; thuật ngữ kỹ thuật giữ tiếng Anh (rehearsal, snapshot, rollback, restore, fork, export, health check, release, bucket, env var); việc kinh doanh và hành động của người dùng viết tiếng Việt (gói, dùng thử, nạp tiền, duyệt). `npm run check:glossary` phải pass trước khi báo xong.

Chip trạng thái (bản VI và EN giống nhau): **Online**, **Deploying**, **Failed**, **Stopped**, **Unhealthy**, **Building**, **Creating**, **Paused** (chưa nạp tiền), **Suspended** (Embra khoá), **Unknown**, **Chờ duyệt**, **Live** (release đang nhận traffic), **Running** (cron đang chạy).

| Không dùng | Thay bằng |
|---|---|
| diễn tập, chạy thử (migration) | rehearsal |
| diễn tập (restore) | restore thử |
| bản sao dữ liệu, bản copy, bản clone | snapshot |
| bản sao (nghĩa khác) | backup offsite / fork / export |
| khoẻ, sức khoẻ | Online / health check |
| giao diện web (loại service) | Frontend |
| lưu file (loại service) | Bucket |
| quay về bản trước, bản cũ | rollback |
| khôi phục | restore (mốc restore, restore theo thời điểm) |
| thất bại | Failed (chip), fail hoặc "Không … được" (câu) |
| mức A–F, lớp A–F | loại A–F (loại rủi ro) |
| Chỉ xem (vai trò) | Viewer |
| plan (cho giá) | gói; kế hoạch deploy viết **plan deploy** |

Câu lỗi của sản phẩm trích trong `` `code` `` giữ nguyên văn (người đọc tìm đúng chữ đó); sửa ở source sản phẩm trước.
