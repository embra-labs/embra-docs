---
title: Astro on Embra
description: Deploy Astro (React) on Embra - build to static files, serve them with a Node process that listens on PORT and has /healthz, PUBLIC_ variables at build time.
sidebar:
  order: 3
---

Embra health-checks a listening port, so the static files that `astro build` produces need a process to serve them. There are two ways:

| Way | When |
|---|---|
| Nest serves `web/dist` with `@nestjs/serve-static` | The repo also has an API: [Monorepo](/en/huong-dan/monorepo/). Deployed and tested |
| A small Node server serving `dist/` | Frontend only. The sample comes from the `vite-static` template (Vite + React) |

The second way with plain Astro has not been deployed as a test, because the tested template is Vite + React. Astro with an SSR adapter has not been checked on Embra either.

## Static frontend with a Node server

`embra.toml` (template `vite-static`, no database):

```toml
[build]
builder = "railpack"

[deploy]
port = 3000
health_path = "/healthz"
start = ["node", "server.js"]
```

In `package.json`, set `"build": "astro build"` and `"start": "node server.js"`, and keep the output in `dist/` next to `server.js`.

<details>
<summary><code>server.js</code> (no external packages)</summary>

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

For an SPA, a path without a file extension falls back to `index.html`. A multi-page static Astro site may need `/about` mapped to `about/index.html`, and the sample does not do that.

</details>

## Build-time variables

Put the variables in `[build] env` and don't put secrets there ([Environment variables](/en/huong-dan/bien-moi-truong/#build-time-variables)):

```toml
[build]
env = { PUBLIC_API_URL = "https://api.cuahang.vn" }
```

Astro only exposes variables prefixed `PUBLIC_` to client code (that is an Astro convention).

## Common errors

| Error | Usual cause |
|---|---|
| [`HEALTHCHECK_FAILED`](/en/loi/#healthcheck_failed) | No process is listening (only `dist/` was built), or the server has no `/healthz` |
| [`BUILD_FAILED`](/en/loi/#build_failed) | `astro build` fails. If the repo also has Nest, the frontend must be a separate package, see [Monorepo](/en/huong-dan/monorepo/) |
