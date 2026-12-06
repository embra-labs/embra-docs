---
title: Astro trên Embra
description: Deploy Astro (React) lên Embra - build ra file tĩnh, phục vụ bằng một process Node nghe PORT có /healthz, biến PUBLIC_ lúc build.
sidebar:
  order: 3
---

Embra health check bằng một port đang listen, nên file tĩnh `astro build` tạo ra phải có một process phục vụ. Có hai cách:

| Cách | Khi nào |
|---|---|
| Nest phục vụ `web/dist` bằng `@nestjs/serve-static` | Repo có cả API: [Monorepo](/huong-dan/monorepo/). Đã thử deploy |
| Server Node nhỏ phục vụ `dist/` | Chỉ có frontend. Mẫu lấy từ template `vite-static` (Vite + React) |

Cách thứ hai với Astro thuần chưa được deploy thử, vì template đã thử là Vite + React. Astro dùng adapter SSR cũng chưa được kiểm trên Embra.

## Frontend tĩnh với server Node

`embra.toml` (template `vite-static`, không có database):

```toml
[build]
builder = "railpack"

[deploy]
port = 3000
health_path = "/healthz"
start = ["node", "server.js"]
```

Trong `package.json`, đặt `"build": "astro build"` và `"start": "node server.js"`, và giữ output ở `dist/` cạnh `server.js`.

<details>
<summary><code>server.js</code> (không cần package ngoài)</summary>

```js
import { createServer } from 'node:http';
import { readFile } from 'node:fs/promises';
import { extname, join, normalize, sep } from 'node:path';
import { fileURLToPath } from 'node:url';

const TYPES = {
  '.html': 'text/html; charset=utf-8',
  '.js': 'text/javascript; charset=utf-8',
  '.css': 'text/css; charset=utf-8',
  '.svg': 'image/svg+xml',
  '.png': 'image/png',
  '.ico': 'image/x-icon',
  '.json': 'application/json',
  '.map': 'application/json',
};

export function createHandler(root) {
  return async (req, res) => {
    const path = new URL(req.url, 'http://x').pathname;
    if (path === '/healthz') {
      res.writeHead(200, { 'content-type': 'application/json' });
      return res.end('{"ok":true}');
    }
    let rel;
    try {
      rel = normalize(decodeURIComponent(path));
    } catch {
      res.writeHead(400);
      return res.end();
    }
    const file = join(root, rel === sep || rel === '.' ? 'index.html' : rel);
    // Chặn thoát khỏi thư mục dist (../ hoặc %2e%2e).
    if (file !== root && !file.startsWith(root + sep)) {
      res.writeHead(403);
      return res.end();
    }
    try {
      const body = await readFile(file);
      res.writeHead(200, { 'content-type': TYPES[extname(file)] ?? 'application/octet-stream' });
      return res.end(body);
    } catch {
      // SPA: đường dẫn không phải file rơi về index.html; file có đuôi mà không tồn tại thì 404.
      if (extname(path) !== '') {
        res.writeHead(404);
        return res.end();
      }
      try {
        const body = await readFile(join(root, 'index.html'));
        res.writeHead(200, { 'content-type': TYPES['.html'] });
        return res.end(body);
      } catch {
        res.writeHead(503);
        return res.end();
      }
    }
  };
}

if (process.argv[1] === fileURLToPath(import.meta.url)) {
  const root = join(fileURLToPath(new URL('.', import.meta.url)), 'dist');
  const port = Number(process.env.PORT || 3000);
  createServer(createHandler(root)).listen(port, '0.0.0.0', () => console.log(`listening on ${port}`));
}
```

Với SPA, đường dẫn không có đuôi file rơi về `index.html`. Site Astro nhiều trang tĩnh có thể cần map `/about` sang `about/index.html`, và mẫu chưa làm việc này.

</details>

## Biến lúc build

Đặt biến trong `[build] env` và đừng đặt secret ở đó ([Biến môi trường](/huong-dan/bien-moi-truong/#biến-lúc-build)):

```toml
[build]
env = { PUBLIC_API_URL = "https://api.cuahang.vn" }
```

Astro chỉ đưa ra code phía client những biến có tiền tố `PUBLIC_` (đó là quy ước của Astro).

## Lỗi hay gặp

| Lỗi | Thường do |
|---|---|
| [`HEALTHCHECK_FAILED`](/loi/#healthcheck_failed) | Không có process nào listen (chỉ build ra `dist/`), hoặc server không có `/healthz` |
| [`BUILD_FAILED`](/loi/#build_failed) | `astro build` lỗi. Repo có cả Nest: frontend phải là package riêng, xem [Monorepo](/huong-dan/monorepo/) |
