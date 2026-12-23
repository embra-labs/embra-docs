---
title: File storage (S3 bucket)
description: Every environment gets one S3 bucket. How to create it, the env vars your app receives, backend code samples.
sidebar:
  order: 6
---

Apps on Embra can't write files to disk, except in `/tmp`, and `/tmp` is wiped on every app restart. So files your users upload, such as images, videos and documents, belong in an **Embra S3 bucket**. The bucket lives on the same servers in Vietnam and speaks S3, so any S3 library works.

## Bucket size

Each environment has **1 bucket**. Usage plan: buckets are billed 3.500đ per GB used, see [Plans, limits and invoices](/en/huong-dan/goi-gioi-han-va-hoa-don/#prices). Old pool plan: each bucket takes **512 MiB** from the pool's disk (trial: 1 GiB) and if the pool has no free disk the bucket can't be created, see [Plans, limits and invoices](/en/huong-dan/goi-gioi-han-va-hoa-don/#how-the-pool-is-split).

Writes beyond the size are refused. Bucket files have no backup yet, and a serious server failure can lose them. Keep your own copy of any file that matters.

## Create a bucket

1. Open the environment → **"＋ Tạo mới"** (create) → **"Bucket"** → **"Xác nhận tạo bucket"** (confirm).
2. Click **"Deploy"** on the overview page or push code. The app only receives the `S3_*` variables **from the next deploy**, so you need to deploy once after creating the bucket. Production waits for approval as usual.

- Each bucket has its own key, and that key can only access its own bucket.
- When you delete the environment, the bucket and every file in it are deleted too.

## Env vars your app receives

| Variable | Value | Use it to |
|---|---|---|
| `S3_ENDPOINT` | internal address, e.g. `http://10.200.x.1:3900` | **read and write files from the app** (fast, never leaves the host) |
| `S3_PUBLIC_ENDPOINT` | `https://s3.embra.cloud` | **sign links for browsers** (presigned URLs) |
| `S3_BUCKET` | bucket name | |
| `S3_REGION` | `garage` | |
| `S3_ACCESS_KEY_ID`, `S3_SECRET_ACCESS_KEY` | the bucket's own key | |
| `S3_FORCE_PATH_STYLE` | `true` | path-style addressing is required |

Embra sets these itself, so a secret with the same name is overridden. The dashboard never shows the key values.

:::caution[Two endpoints, two jobs]
Browsers **cannot** reach `S3_ENDPOINT`. Any link you send to a browser (images, downloads) must be signed with a client that uses `S3_PUBLIC_ENDPOINT`.
:::

## Code sample: Node.js (AWS SDK v3)

```js
import { S3Client, PutObjectCommand, GetObjectCommand } from '@aws-sdk/client-s3';
import { getSignedUrl } from '@aws-sdk/s3-request-presigner';

const base = {
  region: process.env.S3_REGION,
  forcePathStyle: true,
  credentials: {
    accessKeyId: process.env.S3_ACCESS_KEY_ID,
    secretAccessKey: process.env.S3_SECRET_ACCESS_KEY,
  },
};
// The app reads and writes over the internal network.
const s3 = new S3Client({ ...base, endpoint: process.env.S3_ENDPOINT });
// Only used to sign links for browsers.
const s3Public = new S3Client({ ...base, endpoint: process.env.S3_PUBLIC_ENDPOINT });
const Bucket = process.env.S3_BUCKET;

// Store a file the user sent to your server (e.g. from multer/busboy).
export async function saveUpload(key, body, contentType) {
  await s3.send(new PutObjectCommand({ Bucket, Key: key, Body: body, ContentType: contentType }));
}

// A link to view/download the file, valid for 1 hour. Works in <img src>, <video src>.
export function fileUrl(key) {
  return getSignedUrl(s3Public, new GetObjectCommand({ Bucket, Key: key }), { expiresIn: 3600 });
}
```

## Code sample: Python (boto3)

```python
import os, boto3
from botocore.config import Config

cfg = Config(s3={"addressing_style": "path"}, signature_version="s3v4")
common = dict(
    region_name=os.environ["S3_REGION"],
    aws_access_key_id=os.environ["S3_ACCESS_KEY_ID"],
    aws_secret_access_key=os.environ["S3_SECRET_ACCESS_KEY"],
    config=cfg,
)
s3 = boto3.client("s3", endpoint_url=os.environ["S3_ENDPOINT"], **common)
s3_public = boto3.client("s3", endpoint_url=os.environ["S3_PUBLIC_ENDPOINT"], **common)
bucket = os.environ["S3_BUCKET"]

s3.upload_fileobj(file_obj, bucket, "avatars/u123.webp", ExtraArgs={"ContentType": "image/webp"})
url = s3_public.generate_presigned_url("get_object", Params={"Bucket": bucket, "Key": "avatars/u123.webp"}, ExpiresIn=3600)
```

## Current limits

| Not supported yet | Do this instead |
|---|---|
| **Direct uploads from the browser.** Buckets have no CORS, so a browser can't PUT straight to `s3.embra.cloud` | Upload through your backend: the browser sends the file to your app, the app writes it to the bucket as `saveUpload` does above |
| **Unsigned public files.** Every link is a time-limited presigned URL | Your backend creates links while rendering, as `fileUrl` does above |
| **A custom CDN in front of the bucket** | — |

If you already use external S3 (Cloudflare R2, AWS S3…) and need those features, keep using it:

- Set that provider's `S3_*` values as [secrets](/en/huong-dan/secret/).
- Do **not** create an Embra bucket for that environment, because an Embra bucket overrides these `S3_*` variables.
- Allow your app's origins (`*.onembra.com`, your custom domain) in that bucket's CORS.
